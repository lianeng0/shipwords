import { env } from 'cloudflare:test';
import { type BillingDeps, handleCheckout, handleWebhook } from '@shipwords/core/billing/handlers';
import type { CheckoutRequest, PaymentFact } from '@shipwords/core/billing/provider';
import { StripeProvider } from '@shipwords/core/billing/stripe';
import { getBalance } from '@shipwords/core/credits/ledger';
import { createDb } from '@shipwords/core/db/client';
import { expect, it, vi } from 'vitest';
import site from '../site.config';

it.each([
  ['credits_30', 499, 30],
  ['credits_60', 899, 60],
  ['credits_120', 1499, 120],
] as const)('checks out %s and grants credits exactly once', async (id, amount, credits) => {
  const db = createDb(env.DB);
  const user = { id: crypto.randomUUID(), email: 'parent@example.com', name: 'Parent' };
  let fact: PaymentFact | null = null;
  const createCheckout = vi.fn(async (request: CheckoutRequest) => ({
    url: 'https://checkout.example.com/santacamgenerator',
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
      createCustomer: async () => `cus_santa_fixture_${id}`,
      createCheckout,
      parseWebhook: async () => ({
        eventId: `santacam-fixture_${id}`,
        type: 'payment_intent.succeeded',
        target: { kind: 'payment', ref: `pi_santa_fixture_${id}` },
      }),
      fetchPayment: async () => fact,
      fetchCheckout: async () => ({ orderId: null, payment: null, subscription: null }),
      fetchPaymentByCharge: async () => null,
      fetchSubscription: async () => null,
      portalUrl: async () => 'https://checkout.example.com/portal',
    },
  };
  const product = site.products.find((pack) => pack.id === id)!;
  expect(product).toMatchObject({ price: { amount, currency: 'usd' }, credits });
  const checkout = await handleCheckout(
    deps,
    new Request(`${site.url}/api/billing/checkout`, {
      method: 'POST',
      body: JSON.stringify({ productId: product.id, amount: 1, credits: 9999, returnPath: '/dashboard' }),
    }),
  );
  expect(checkout.status).toBe(200);
  const { orderId } = await checkout.json<{ orderId: string }>();
  expect(createCheckout).toHaveBeenCalledWith(
    expect.objectContaining({
      orderId,
      siteId: 'santacamgen',
      product,
      successUrl: `${site.url}/billing/return?order=${orderId}&next=%2Fdashboard`,
    }),
  );
  expect((await getBalance(db, user.id)).available).toBe(0);

  const create = vi.fn(async () => ({ id: 'cs_fixture', url: 'https://checkout.example.com' }));
  const stripe = new StripeProvider({ secretKey: 'fixture', webhookSecret: 'fixture', automaticTax: false }, {
    checkout: { sessions: { create } },
  } as never);
  await stripe.createCheckout(createCheckout.mock.calls[0]![0]);
  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      line_items: [
        {
          quantity: 1,
          price_data: { currency: 'usd', unit_amount: amount, product_data: { name: product.name } },
        },
      ],
    }),
    expect.anything(),
  );

  fact = {
    provider: 'stripe',
    paymentRef: `pi_santa_fixture_${id}`,
    chargeRef: `ch_santa_fixture_${id}`,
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
  expect((await getBalance(db, user.id)).available).toBe(credits);
});
