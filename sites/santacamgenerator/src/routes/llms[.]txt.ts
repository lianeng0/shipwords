import { llmsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { buildLlmsPayload } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { checkoutEnabled } = await import('~/core.server');
        const { summary, pages } = buildLlmsPayload(undefined, checkoutEnabled());
        return llmsTxt(site, summary, pages);
      },
    },
  },
});
