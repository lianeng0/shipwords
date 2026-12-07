import { definePublicModels } from '@shipwords/jobs/models';
import { DEFAULT_TIER } from './src/site/santa-config';

export default definePublicModels([
  {
    id: DEFAULT_TIER.modelId,
    name: 'Santa Caught on Camera',
    kind: 'video',
    credits: DEFAULT_TIER.credits,
    guest: false,
    allowedParameters: [],
    defaults: {},
    maxReferences: 1,
  },
]);
