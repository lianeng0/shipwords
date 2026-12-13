import { sitemapXml } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { bindings } from '~/core.server';
import { activeCatalog } from '~/site/cast.server';
import { buildSitemapEntries } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => sitemapXml(site, buildSitemapEntries(await activeCatalog(bindings))),
    },
  },
});
