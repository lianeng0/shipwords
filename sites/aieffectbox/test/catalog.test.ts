import { expect, it } from 'vitest';
import models from '../src/models.server';
import { validateEffectCatalog } from '../src/site/catalog.server';
import { DELIVERY_FORMAT, effectDraft, effects, jtDodEffect, launchEffect } from '../src/site/effect-draft';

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

it('enforces Yir reference-edit rules and accepts the staged 24fps jt-dod-dance-v2 recipe', () => {
  // An A-class reference-edit effect cannot silently fall back to MiniMax H3.
  expect(() =>
    validateEffectCatalog(
      [
        {
          ...jtDodEffect,
          pipeline: 'reference-edit',
          tiers: [
            {
              id: 'solo',
              name: 'Solo dance',
              version: 1,
              seconds: 12,
              credits: 15,
              modelId: 'jt-dod-dance-v1',
            },
          ],
        },
      ],
      models,
    ),
  ).toThrow('Yir reference-edit');

  // Once R2 assets and 3 verified 10s 720x1280@24fps samples are uploaded, jt-dod-dance-v2 passes all gates.
  const samples24 = [1, 2, 3].map((index) => ({
    id: `v2-${index}`,
    title: 'JT DOD v2',
    description: 'Verified Kling 4.0 Flash sample',
    src: `/samples/jt-dod-v2-${index}.mp4`,
    poster: `/samples/jt-dod-v2-${index}.webp`,
    captions: `/samples/jt-dod-v2-${index}.vtt`,
    seconds: 10,
    width: 720,
    height: 1280,
    fps: 24,
    publishedAt: '2026-12-16T14:00:00+08:00',
    audio: true as const,
  }));
  expect(() =>
    validateEffectCatalog(
      [
        {
          ...jtDodEffect,
          pipeline: 'reference-edit',
          guide: {
            slug: 'choose-a-photo-for-jt-dod-v2',
            title: 'How to take a photo for JT DOD Dance',
            paragraphs: ['Use one full-body adult photo with clear light.'],
          },
          tiers: [
            {
              id: 'solo',
              name: 'Solo dance',
              version: 2,
              seconds: 10,
              credits: 15,
              modelId: 'jt-dod-dance-v2',
            },
          ],
          samples: samples24,
        },
      ],
      models,
    ),
  ).not.toThrow();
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
  expect(() => validateEffectCatalog([published], checked)).toThrow('two distinct');
  const samples = [1, 2].map((index) => ({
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
  for (const invalid of [samples.slice(0, 1), [samples[0]!, { ...samples[1]!, src: samples[0]!.src }]]) {
    expect(() => validateEffectCatalog([{ ...published, samples: invalid }], checked)).toThrow(
      'two distinct',
    );
  }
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
