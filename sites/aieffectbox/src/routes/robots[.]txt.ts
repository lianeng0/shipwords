import { robotsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { effects } from '~/site/effect-draft';
import site from '../../site.config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async () =>
        effects.some((effect) => effect.launched)
          ? new Response(
              (await robotsTxt(site, [
                '/api/',
                '/dashboard',
                '/files/',
                '/vendor/',
                '/billing/',
                '/login',
              ]).text()) + `Sitemap: ${site.url}/video-sitemap.xml\n`,
              { headers: { 'content-type': 'text/plain; charset=utf-8' } },
            )
          : new Response('User-agent: *\nDisallow: /\n', {
              headers: { 'content-type': 'text/plain; charset=utf-8' },
            }),
    },
  },
});
