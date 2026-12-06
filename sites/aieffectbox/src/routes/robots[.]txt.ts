import { robotsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { effects } from '~/site/effect-draft';
import site from '../../site.config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        effects.some((effect) => effect.launched)
          ? robotsTxt(site, ['/api/', '/dashboard', '/files/', '/vendor/', '/billing/', '/login'])
          : new Response('User-agent: *\nDisallow: /\n', {
              headers: { 'content-type': 'text/plain; charset=utf-8' },
            }),
    },
  },
});
