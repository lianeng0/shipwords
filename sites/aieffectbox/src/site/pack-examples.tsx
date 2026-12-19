import { Fragment } from 'react';
import type site from '../../site.config';
import { effects } from './effect-draft';
import { perClipEstimate } from './seo';

export function PackExamples({ product }: { product: (typeof site.products)[number] }) {
  const tiers = [
    ...new Set(
      effects
        .filter((effect) => effect.launched)
        .map((effect) => effect.tiers[0]?.credits)
        .filter((credits): credits is number => typeof credits === 'number' && credits > 0),
    ),
  ].sort((a, b) => a - b);

  if (tiers.length === 0) return null;

  return (
    <p className="plan-meta">
      {tiers.map((credits, index) => {
        const count = Math.floor(product.credits / credits);
        const label = count === 1 ? 'video' : 'videos';
        return (
          <Fragment key={credits}>
            {index > 0 && <br />}
            {index > 0 ? 'or ' : ''}
            {count} {label} at {credits} credits ({perClipEstimate(credits, product)})
          </Fragment>
        );
      })}
    </p>
  );
}
