import { errorResponse } from '@shipwords/core/http';
import { createFileRoute } from '@tanstack/react-router';
import { authenticated, checkoutEnabled, core } from '~/core.server';

export const Route = createFileRoute('/api/billing/checkout')({
  server: {
    handlers: {
      POST: ({ request }) =>
        checkoutEnabled()
          ? authenticated(request, () => core.billing.checkout(request))
          : errorResponse(404, 'purchases_unavailable'),
    },
  },
});
