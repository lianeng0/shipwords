import { createFileRoute } from '@tanstack/react-router';
import { authenticated, bindings } from '~/core.server';
import { removeTaskMedia } from '~/site/media.server';

export const Route = createFileRoute('/api/jobs/$id')({
  server: {
    handlers: {
      DELETE: ({ request, params }) =>
        authenticated(request, (userId) => removeTaskMedia(bindings, userId, params.id)),
    },
  },
});
