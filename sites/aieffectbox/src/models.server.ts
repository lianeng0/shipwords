import { serverModels } from '@shipwords/jobs/models';
import catalog from '../site.models';
import { validateEffectCatalog } from './site/catalog.server';
import { DELIVERY_FORMAT, effectDraft, effects } from './site/effect-draft';

const reference = 'assets/aieffectbox/photo-dance/reference.mp4';
const seconds = effectDraft.tiers[0]!.seconds;

const models = serverModels(catalog, {
  'jt-dod-dance-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '1.30',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  'full-price-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '1.30',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  'santa-greeting-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '3.80',
    timeoutMinutes: 30,
    referenceRole: 'first_frame',
  },
  'photo-dance-v1': {
    upstream: 'yir',
    upstreamModel: 'klingai/kling-4.0',
    maxCost: '3.80',
    timeoutMinutes: 30,
    effect: {
      segments: [
        {
          id: 'main',
          referenceVideo: reference,
          base: reference,
          target: seconds,
          maxCost: '3.80',
          slots: ['portrait'],
          prompt: (images) =>
            `Edit @video_1. Replace the person with the person in ${Object.values(images)[0]?.replace(/^@image(\d+)$/, '@image_$1')}. Retain the choreography, timing and framing. Keep one person in the scene.`,
          parameters: { duration: seconds, resolution: '720p', aspect_ratio: 'auto' },
        },
      ],
      compose: {
        audio: 'assets/aieffectbox/photo-dance/audio.m4a',
        audioStart: 0,
        audioDuration: seconds,
        ...DELIVERY_FORMAT,
      },
    },
  },
});

validateEffectCatalog(effects, models);
export default models;
