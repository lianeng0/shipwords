import { sitemapXml } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { buildSitemapEntries } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => sitemapXml(site, buildSitemapEntries()),
    },
  },
});
