import { definePublicModels } from '@shipwords/jobs/models';
import { effectDraft } from './src/site/effect-draft';

export default definePublicModels([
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
]);
