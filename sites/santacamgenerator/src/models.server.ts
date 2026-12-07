import { serverModels } from '@shipwords/jobs/models';
import catalog from '../site.models';
import { validateSantaCatalog } from './site/catalog.server';
import { SANTA_SAMPLES, SANTA_SCENES, SANTA_TIERS } from './site/santa-config';

const models = serverModels(catalog, {
  'santa-cam-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '3.80',
    timeoutMinutes: 30,
    referenceRole: 'first_frame',
  },
});

validateSantaCatalog(SANTA_SCENES, SANTA_TIERS, SANTA_SAMPLES, models);
export default models;
