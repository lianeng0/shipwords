import { llmsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { bindings } from '~/core.server';
import { activeCatalog } from '~/site/cast.server';
import { buildLlmsPayload } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { summary, pages } = buildLlmsPayload(await activeCatalog(bindings));
        return llmsTxt(site, summary, pages);
      },
    },
  },
});
