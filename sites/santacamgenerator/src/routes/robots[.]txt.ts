import { createFileRoute } from '@tanstack/react-router';
import { crawlRules } from '~/site/crawl.server';
import { SITE_LAUNCHED } from '~/site/santa-config';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => crawlRules(SITE_LAUNCHED),
    },
  },
});
