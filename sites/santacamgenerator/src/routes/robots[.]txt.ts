import { robotsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { SITE_LAUNCHED } from '~/site/santa-config';
import site from '../../site.config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async () => {
        if (!SITE_LAUNCHED)
          return new Response('User-agent: *\nDisallow: /\n', {
            headers: { 'content-type': 'text/plain; charset=utf-8' },
          });
        const rules = robotsTxt(site, ['/api/', '/dashboard', '/files/', '/vendor/', '/billing/', '/login']);
        return new Response(`${await rules.text()}Sitemap: ${site.url}/video-sitemap.xml\n`, {
          headers: rules.headers,
        });
      },
    },
  },
});
