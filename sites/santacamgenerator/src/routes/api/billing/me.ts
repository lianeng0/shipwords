import { createFileRoute } from '@tanstack/react-router';
import { billingMe } from '~/core.server';

export const Route = createFileRoute('/api/billing/me')({
  server: { handlers: { GET: ({ request }) => billingMe(request) } },
});
