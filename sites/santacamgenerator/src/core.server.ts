import { env } from 'cloudflare:workers';
import { createAuth } from '@shipwords/core/auth/server';
import { activeSubscription, recentOrders } from '@shipwords/core/billing/handlers';
import { getBalance } from '@shipwords/core/credits/ledger';
import { createDb } from '@shipwords/core/db/client';
import type { CoreEnv } from '@shipwords/core/env';
import { errorResponse, json } from '@shipwords/core/http';
import { createCore } from '@shipwords/core/server';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import site from '../site.config';
import { SITE_LAUNCHED } from './site/santa-config';
import { localTest, pricingReady } from './site/submissions.server';

export const core = createCore(site);
export const bindings = env as unknown as Env &
  CoreEnv &
  JobsEnv & { STRIPE_SECRET_KEY?: string; STRIPE_WEBHOOK_SECRET?: string };

let authInstance: ReturnType<typeof createAuth> | null = null;

function getAuth() {
  if (authInstance) return authInstance;
  const db = createDb(bindings.DB);
  const baseURL = (bindings.APP_URL ?? site.url).replace(/\/$/, '');
  authInstance = createAuth({
    db,
    env: bindings,
    site,
    baseURL,
    log: (message, details) => console.log(JSON.stringify({ level: 'info', message, ...details })),
  });
  return authInstance;
}

export function handleAuth(request: Request) {
  return getAuth().handler(request);
}

export async function getSessionUser(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  return session ? { id: session.user.id, email: session.user.email, name: session.user.name } : null;
}

export async function billingMe(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return errorResponse(401, 'unauthorized');
  const db = createDb(bindings.DB);
  const [balance, subscription, orders] = await Promise.all([
    getBalance(db, user.id),
    activeSubscription(db, user.id),
    recentOrders(db, user.id),
  ]);
  return json({ user, balance, subscription, orders });
}

export function checkoutEnabled() {
  const hasStripe = Boolean(bindings.STRIPE_SECRET_KEY && bindings.STRIPE_WEBHOOK_SECRET);
  return (
    (SITE_LAUNCHED && hasStripe && pricingReady(bindings)) ||
    (localTest(bindings) && /^(sk|rk)_test_[A-Za-z0-9]{16,}$/.test(bindings.STRIPE_SECRET_KEY ?? ''))
  );
}

export async function authenticated(request: Request, action: (userId: string) => Promise<Response>) {
  if (
    request.method !== 'GET' &&
    request.method !== 'HEAD' &&
    request.headers.get('origin') !== new URL(bindings.APP_URL ?? site.url).origin
  ) {
    return errorResponse(403, 'invalid_origin');
  }
  const user = await getSessionUser(request);
  return user ? action(user.id) : errorResponse(401, 'login_required', 'Sign in to continue.');
}
