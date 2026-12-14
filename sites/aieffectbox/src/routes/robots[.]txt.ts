import { createFileRoute } from '@tanstack/react-router';
import { crawlRules } from '~/site/crawl.server';
import { siteIsLive } from '~/site/seo';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => crawlRules(siteIsLive),
    },
  },
});
