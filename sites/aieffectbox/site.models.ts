import { definePublicModels } from '@shipwords/jobs/models';
import { effectDraft, fullPriceEffect, jtDodEffect, launchEffect } from './src/site/effect-draft';

export default definePublicModels([
  {
    id: 'jt-dod-dance-v1',
    name: jtDodEffect.name,
    kind: 'video',
    credits: jtDodEffect.tiers[0].credits,
    guest: false,
    allowedParameters: [],
    defaults: {},
    maxReferences: 1,
  },
  {
    id: 'full-price-v1',
    name: fullPriceEffect.name,
    kind: 'video',
    credits: fullPriceEffect.tiers[0].credits,
    guest: false,
    allowedParameters: [],
    defaults: {},
    maxReferences: 3,
  },
  {
    id: 'photo-dance-v1',
    name: 'Photo Dance',
    kind: 'video',
    credits: effectDraft.tiers[0]!.credits,
    guest: false,
    allowedParameters: [],
    defaults: {},
    maxReferences: 1,
    effect: { slots: [{ id: 'portrait', label: 'Portrait', required: true }] },
  },
  {
    id: 'santa-greeting-v1',
    name: launchEffect.name,
    kind: 'video',
    credits: launchEffect.tiers[0]!.credits,
    guest: false,
    allowedParameters: [],
    defaults: {},
    maxReferences: 1,
  },
]);
