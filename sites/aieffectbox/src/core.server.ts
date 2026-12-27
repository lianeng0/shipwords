import { env } from 'cloudflare:workers';
import { errorResponse } from '@shipwords/core/http';
import { createCore } from '@shipwords/core/server';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import site from '../site.config';
import { effects } from './site/effect-draft';
import { catalogPricingReady, localTest } from './site/submissions.server';

export const core = createCore(site);
export const bindings = env as unknown as Env & JobsEnv & { STRIPE_SECRET_KEY?: string };

export function checkoutEnabled() {
  return (
    (effects.some((effect) => effect.launched) && catalogPricingReady(bindings)) ||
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
  const user = await core.getUser(request);
  return user ? action(user.id) : errorResponse(401, 'login_required', 'Sign in to continue.');
}
