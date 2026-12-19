import { Fragment } from 'react';
import type site from '../../site.config';
import { type Effect, effectCardTitle, effects } from './effect-draft';
import { perClipEstimate } from './seo';

export function PackExamples({
  product,
  catalog,
}: {
  product: (typeof site.products)[number];
  catalog?: readonly Effect[];
}) {
  const live = catalog ?? effects.filter((effect) => effect.launched);
  const byCredits = new Map<number, string[]>();
  for (const effect of live) {
    const credits = effect.tiers[0]?.credits;
    if (typeof credits !== 'number' || credits <= 0) continue;
    const list = byCredits.get(credits) ?? [];
    list.push(effectCardTitle(effect));
    byCredits.set(credits, list);
  }
  const tiers = [...byCredits.entries()].sort(([a], [b]) => a - b);
  if (tiers.length === 0) return null;

  return (
    <p className="plan-meta">
      {tiers.map(([credits, names], index) => {
        const count = Math.floor(product.credits / credits);
        const label = count === 1 ? 'video' : 'videos';
        const preview = names.length <= 3 ? names.join(', ') : `${names.slice(0, 2).join(', ')} + more`;
        return (
          <Fragment key={credits}>
            {index > 0 && <br />}
            {index > 0 ? 'or ' : ''}
            {count} {label} at {credits} credits ({perClipEstimate(credits, product)}) — {preview}
          </Fragment>
        );
      })}
    </p>
  );
}
