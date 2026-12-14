import { expect, it } from 'vitest';
import models from '../src/models.server';
import { validateEffectCatalog } from '../src/site/catalog.server';
import { DELIVERY_FORMAT, effectDraft, effects, launchEffect } from '../src/site/effect-draft';

it('accepts the draft and detects conflicting routes or public durations', () => {
  expect(() => validateEffectCatalog(effects, models)).not.toThrow();
  expect(() => validateEffectCatalog([{ ...launchEffect, launched: true, tiers: [] }], models)).toThrow(
    'at least one video tier',
  );
  expect(() => validateEffectCatalog([effectDraft, effectDraft], models)).toThrow('duplicate slug');
  const tier = effectDraft.tiers[0]!;
  expect(() =>
    validateEffectCatalog([{ ...effectDraft, tiers: [{ ...tier, seconds: tier.seconds + 1 }] }], models),
  ).toThrow('specifications disagree');
});

it('requires a portrait check and distinct sample specifications when changing a draft to published', () => {
  const published = { ...effectDraft, launched: true };
  expect(() => validateEffectCatalog([published], models)).toThrow('portrait quality check');
  const model = models.find((entry) => entry.id === effectDraft.tiers[0]!.modelId)!;
  const spec = model.effect!;
  const checked = [
    {
      ...model,
      effect: {
        ...spec,
        segments: spec.segments.map((segment) => ({
          ...segment,
          check: {
            original: 'assets/aieffectbox/photo-dance/fixture.mp4',
            faces: { portrait: [0.5, 0.5] as const },
            maxSimilarity: 0.5,
          },
        })),
      },
    },
  ];
  expect(() => validateEffectCatalog([published], checked)).toThrow('three distinct');
  const samples = [1, 2, 3].map((index) => ({
    ...DELIVERY_FORMAT,
    id: `clip-${index}`,
    title: 'Test',
    description: 'Test clip',
    src: `/samples/fixture-${index}.mp4`,
    poster: `/samples/fixture-${index}.webp`,
    seconds: effectDraft.tiers[0]!.seconds,
    publishedAt: '2026-12-02T00:00:00+08:00',
    audio: false as const,
  }));
  expect(() => validateEffectCatalog([{ ...published, samples }], checked)).not.toThrow();
  for (const publishedAt of [
    '2026-12-02',
    '2026-12-02T12:00:00',
    '2026-02-30T12:00:00Z',
    '2026-12-02T12:00:00+08:99',
  ]) {
    const invalid = [{ ...samples[0]!, publishedAt }, ...samples.slice(1)];
    expect(() => validateEffectCatalog([{ ...published, samples: invalid }], checked)).toThrow('timezone');
  }
  const wrongSize = [{ ...samples[0]!, height: 720 }, ...samples.slice(1)];
  expect(() => validateEffectCatalog([{ ...published, samples: wrongSize }], checked)).toThrow(
    'sample metadata',
  );
});
