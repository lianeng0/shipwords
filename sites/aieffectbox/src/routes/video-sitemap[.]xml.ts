import { createFileRoute } from '@tanstack/react-router';
import { bindings } from '~/core.server';
import { activeCatalog } from '~/site/cast.server';
import { videoMap } from '~/site/video-map.server';
export const Route = createFileRoute('/video-sitemap.xml')({
  server: {
    handlers: {
      GET: async () =>
        new Response(videoMap(await activeCatalog(bindings)), {
          headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'no-store' },
        }),
    },
  },
});
