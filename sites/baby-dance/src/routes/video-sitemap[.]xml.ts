import { createFileRoute } from '@tanstack/react-router';
import { videoSitemap } from '~/site/video';

export const Route = createFileRoute('/video-sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(videoSitemap(), {
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': 'public, max-age=3600',
          },
        }),
    },
  },
});
