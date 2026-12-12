import { createFileRoute } from '@tanstack/react-router';
import { buildVideoSitemap } from '~/site/seo';

export const Route = createFileRoute('/video-sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(buildVideoSitemap(), {
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': 'public, max-age=3600',
          },
        }),
    },
  },
});
