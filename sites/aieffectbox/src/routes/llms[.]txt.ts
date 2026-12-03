import { llmsTxt } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { effects } from '~/site/effect-draft';
import site from '../../site.config';

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: () => {
        const published = effects.filter((effect) => effect.launched);
        return llmsTxt(site, 'AIEffectBox makes short videos from photos.', [
          ...published.map((effect) => ({
            title: effect.name,
            path: `/effects/${effect.slug}`,
            description: [
              effect.description,
              ...effect.tiers.map((tier) => `${tier.name}, ${tier.seconds}s, ${tier.credits} credits.`),
            ].join(' '),
          })),
          ...published.flatMap((effect) =>
            effect.guide
              ? [
                  {
                    title: effect.guide.title,
                    path: `/guides/${effect.guide.slug}`,
                    description: effect.guide.paragraphs[0] ?? effect.guide.title,
                  },
                ]
              : [],
          ),
          ...(published.length
            ? [
                {
                  title: 'Pricing',
                  path: '/pricing',
                  description: site.products
                    .map((product) => `${product.name} USD ${(product.price.amount / 100).toFixed(2)}`)
                    .join(', '),
                },
                {
                  title: 'Photo privacy guide',
                  path: '/guides/photo-privacy',
                  description: 'Photo handling and deletion.',
                },
              ]
            : []),
        ]);
      },
    },
  },
});
