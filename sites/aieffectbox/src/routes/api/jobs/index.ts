import { createFileRoute } from '@tanstack/react-router';
import { authenticated, bindings } from '~/core.server';
import { listTasks, submit } from '~/site/submissions.server';

export const Route = createFileRoute('/api/jobs/')({
  server: {
    handlers: {
      GET: ({ request }) => authenticated(request, (userId) => listTasks(bindings, userId)),
      POST: ({ request }) => authenticated(request, (userId) => submit(bindings, userId, request)),
    },
  },
});
