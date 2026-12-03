import { sitemapXml } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { effects } from '~/site/effect-draft';
import site from '../../site.config';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const published = effects.filter((effect) => effect.launched);
        const paths = published.length ? ['/', '/pricing', '/about', '/guides/photo-privacy'] : [];
        for (const effect of published) {
          paths.push(`/effects/${effect.slug}`);
          if (effect.samples?.length) paths.push(`/effects/${effect.slug}/sample`);
          if (effect.guide) paths.push(`/guides/${effect.guide.slug}`);
        }
        return sitemapXml(
          site,
          paths.map((path) => ({ path })),
        );
      },
    },
  },
});
