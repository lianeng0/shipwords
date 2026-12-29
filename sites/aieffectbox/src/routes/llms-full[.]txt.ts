import { createFileRoute } from '@tanstack/react-router';
import { bindings } from '~/core.server';
import { activeCatalog } from '~/site/cast.server';
import { buildLlmsFullTxt } from '~/site/seo';

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () =>
        new Response(buildLlmsFullTxt(await activeCatalog(bindings)), {
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'public, max-age=0, must-revalidate',
          },
        }),
    },
  },
});
