import { errorResponse } from '@shipwords/core/http';
import { createFileRoute } from '@tanstack/react-router';
import { authenticated, bindings } from '~/core.server';
import { download } from '~/site/media.server';

function file(request: Request, path: string) {
  const match = /^(job_[a-f0-9]{32})\/(\d{1,2})$/.exec(path);
  return match
    ? authenticated(request, (userId) => download(bindings, userId, request, match[1]!, match[2]!))
    : errorResponse(404, 'not_found');
}

export const Route = createFileRoute('/files/$')({
  server: {
    handlers: {
      GET: ({ request, params }) => file(request, params._splat ?? ''),
      HEAD: ({ request, params }) => file(request, params._splat ?? ''),
    },
  },
});
