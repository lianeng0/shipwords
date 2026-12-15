import type site from '../../site.config';
import { jtDodEffect, launchEffect } from './effect-draft';
import { perClipEstimate } from './seo';

export function PackExamples({ product }: { product: (typeof site.products)[number] }) {
  const dance = jtDodEffect.tiers[0].credits;
  const standard = launchEffect.tiers[0]!.credits;
  const count = Math.floor(product.credits / standard);
  return (
    <p className="plan-meta">
      {Math.floor(product.credits / dance)} JT DOD dances · {perClipEstimate(dance, product)}
      <br />
      or {count} {count === 1 ? 'clip' : 'clips'} at {standard} credits each
    </p>
  );
}
