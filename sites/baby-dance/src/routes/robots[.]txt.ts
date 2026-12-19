import { robotsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import site from '../../site.config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: async () => {
        const base = robotsTxt(site, ['/api/', '/billing/']);
        return new Response(`${await base.text()}Sitemap: ${site.url}/video-sitemap.xml\n`, {
          headers: base.headers,
        });
      },
    },
  },
});
