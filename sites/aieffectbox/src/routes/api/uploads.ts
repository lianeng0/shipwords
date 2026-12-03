import { createFileRoute } from '@tanstack/react-router';
import { authenticated, bindings } from '~/core.server';
import { uploadPhoto } from '~/site/media.server';

export const Route = createFileRoute('/api/uploads')({
  server: {
    handlers: {
      POST: ({ request }) => authenticated(request, (userId) => uploadPhoto(bindings, userId, request)),
    },
  },
});
