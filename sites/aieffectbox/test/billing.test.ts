import { env } from 'cloudflare:test';
import { type BillingDeps, handleCheckout, handleWebhook } from '@shipwords/core/billing/handlers';
import type { CheckoutRequest, PaymentFact } from '@shipwords/core/billing/provider';
import { getBalance } from '@shipwords/core/credits/ledger';
import { createDb } from '@shipwords/core/db/client';
import { expect, it, vi } from 'vitest';
import site from '../site.config';

it('uses the AIEffectBox pack price and adds its credits once when the provider confirms payment', async () => {
  const db = createDb(env.DB);
  const user = { id: crypto.randomUUID(), email: 'fixture@example.com', name: 'Fixture' };
  let fact: PaymentFact | null = null;
  const createCheckout = vi.fn(async (request: CheckoutRequest) => ({
    url: 'https://checkout.example.com/aieffectbox',
    checkoutRef: `cs_${request.orderId}`,
  }));
  const deps: BillingDeps = {
    db,
    site,
    baseURL: site.url,
    getUser: async () => user,
    log: () => {},
    provider: {
      name: 'stripe',
      createCustomer: async () => 'cus_fixture',
      createCheckout,
      parseWebhook: async () => ({
        eventId: 'aieffectbox-fixture',
        type: 'payment_intent.succeeded',
        target: { kind: 'payment', ref: 'pi_fixture' },
      }),
      fetchPayment: async () => fact,
      fetchCheckout: async () => ({ orderId: null, payment: null, subscription: null }),
      fetchPaymentByCharge: async () => null,
      fetchSubscription: async () => null,
      portalUrl: async () => 'https://checkout.example.com/portal',
    },
  };
  const product = site.products.find((pack) => pack.id === 'credits_90')!;
  const checkout = await handleCheckout(
    deps,
    new Request(`${site.url}/api/billing/checkout`, {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, amount: 1, credits: 10_000, returnPath: '/dashboard' }),
    }),
  );
  expect(checkout.status).toBe(200);
  const { orderId } = await checkout.json<{ orderId: string }>();
  expect(createCheckout).toHaveBeenCalledWith(
    expect.objectContaining({
      orderId,
      siteId: 'aieffectbox',
      product,
      successUrl: `${site.url}/billing/return?order=${orderId}&next=%2Fdashboard`,
    }),
  );
  expect((await getBalance(db, user.id)).available).toBe(0);

  fact = {
    provider: 'stripe',
    paymentRef: 'pi_fixture',
    chargeRef: 'ch_fixture',
    paid: true,
    amount: product.price.amount,
    currency: product.price.currency,
    amountRefunded: 0,
    dispute: null,
    metadataTrusted: true,
    userId: user.id,
    productId: product.id,
    orderId,
    subscriptionRef: null,
    periodStart: null,
    periodEnd: null,
    paidAt: Date.now(),
    fetchedAt: Date.now(),
  };
  const webhook = () =>
    handleWebhook(deps, new Request(`${site.url}/api/webhooks/stripe`, { method: 'POST' }));
  expect((await webhook()).status).toBe(200);
  expect(await (await webhook()).json()).toMatchObject({ duplicate: true });
  expect((await getBalance(db, user.id)).available).toBe(product.credits);
});
