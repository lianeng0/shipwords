import { serverModels } from '@shipwords/jobs/models';
import catalog from '../site.models';
import { validateEffectCatalog } from './site/catalog.server';
import { DELIVERY_FORMAT, effectDraft, effects } from './site/effect-draft';
import { jtDodEditPrompt } from './site/jt-dod.server';

const reference = 'assets/aieffectbox/photo-dance/reference.mp4';
const seconds = effectDraft.tiers[0]!.seconds;

// A1 reference-edit assets for jt-dod-dance-v2 (upload to private R2 before deploying v2).
const JT_DOD_SOLO_SOURCE = 'assets/aieffectbox/jt-dod-dance/solo-source-10s-silent.mp4';
const JT_DOD_SOLO_BEAT = 'assets/aieffectbox/jt-dod-dance/solo-beat-10s.m4a';
/**
 * Calibrated front-facing face center at t=1.0s in solo-source-10s-silent.mp4 via packages/jobs/compose/faces.py
 * (YuNet + SFace): untouched source = 0.750 (change 0.0); 3 real Kling 4.0 Flash swaps = 0.119–0.251 (change 69.8–77.2).
 */
const JT_DOD_SOLO_FACE = [0.577, 0.217, 1] as const;

const models = serverModels(catalog, {
  'leaving-2026-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '1.60',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  // B-class MiniMax H3 (768P, 8s, 9:16): ~$0.81 actual cost -> 15 credits ($2.80–$3.50/clip).
  'stepping-2027-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '1.10',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  // B-class MiniMax H3 (768P, 6s, 9:16): ~$0.61 actual cost -> 15 credits ($2.80–$3.50/clip).
  'rainbow-breath-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '0.85',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  // Legacy v1 kept while jt-dod-dance-v1 serves live traffic and in-flight jobs before v2 R2 assets are cut over.
  'jt-dod-dance-v1': {
    upstream: 'minimax-h3',
    upstreamModel: 'MiniMax-H3',
    maxCost: '1.30',
    timeoutMinutes: 30,
    referenceRole: 'reference_image',
  },
  // A1 standard recipe: Yir Kling 4.0 Flash ($0.936 / 10s @ 720p) + private silent reference video + COMPOSE (beat + silent MP4) + portrait check.
  'jt-dod-dance-v2': {
    upstream: 'yir',
    upstreamModel: 'klingai/kling-4.0-flash',
    maxCost: '1.20',
    timeoutMinutes: 30,
    effect: {
      segments: [
        {
          id: 'main',
          referenceVideo: JT_DOD_SOLO_SOURCE,
          base: JT_DOD_SOLO_SOURCE,
          target: 10,
          maxCost: '1.20',
          slots: ['portrait'],
          prompt: jtDodEditPrompt,
          parameters: { duration: 10, resolution: '720p', aspect_ratio: 'auto' },
          check: {
            original: JT_DOD_SOLO_SOURCE,
            faces: { portrait: JT_DOD_SOLO_FACE },
            maxSimilarity: 0.45,
          },
        },
      ],
      compose: {
        audio: JT_DOD_SOLO_BEAT,
        audioStart: 0,
        audioDuration: 10,
        width: DELIVERY_FORMAT.width,
        height: DELIVERY_FORMAT.height,
        fps: 24,
      },
    },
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
