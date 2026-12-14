import { isVideoUploadDate } from '@shipwords/core/seo';
import type { ModelDefinition } from '@shipwords/jobs/models';
import type { SantaSample, SantaScene, SantaTier } from './santa-config';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const positiveInteger = (value: number) => Number.isSafeInteger(value) && value > 0;

export function validateSantaCatalog(
  scenes: readonly SantaScene[],
  tiers: readonly SantaTier[],
  samples: readonly SantaSample[],
  models: readonly ModelDefinition[],
) {
  if (scenes.length === 0) throw new Error('SantaCamGenerator: at least one camera scene is required');
  if (tiers.length === 0) throw new Error('SantaCamGenerator: at least one video tier is required');

  const sceneIds = new Set<string>();
  for (const scene of scenes) {
    if (!slugPattern.test(scene.id) || sceneIds.has(scene.id)) {
      throw new Error(`SantaCamGenerator scene ${scene.id}: invalid or duplicate scene id`);
    }
    sceneIds.add(scene.id);
  }

  const tierIds = new Set<string>();
  for (const tier of tiers) {
    if (!slugPattern.test(tier.id) || tierIds.has(tier.id)) {
      throw new Error(`SantaCamGenerator tier ${tier.id}: invalid or duplicate tier id`);
    }
    tierIds.add(tier.id);
    if (!positiveInteger(tier.version) || !positiveInteger(tier.seconds) || !positiveInteger(tier.credits)) {
      throw new Error(`SantaCamGenerator tier ${tier.id}: invalid version, duration, or credits`);
    }
    const model = models.find((entry) => entry.id === tier.modelId);
    if (
      model?.kind !== 'video' ||
      model.guest ||
      model.credits !== tier.credits ||
      model.maxReferences !== 1 ||
      model.referenceRole !== 'first_frame' ||
      model.effect ||
      model.upstream !== 'minimax-h3' ||
      tier.seconds < 4 ||
      tier.seconds > 15
    ) {
      throw new Error(
        `SantaCamGenerator tier ${tier.id}: requires a matching native-audio MiniMax H3 video model`,
      );
    }
  }

  if (samples.length < 3 || new Set(samples.map((sample) => sample.src)).size !== samples.length) {
    throw new Error('SantaCamGenerator: publication requires at least three distinct verified samples');
  }

  for (const sample of samples) {
    if (!sceneIds.has(sample.sceneId)) {
      throw new Error(`SantaCamGenerator sample ${sample.id}: unknown sceneId ${sample.sceneId}`);
    }
    if (
      !sample.audio ||
      ![sample.width, sample.height, sample.fps].every(positiveInteger) ||
      !tiers.some((tier) => Math.abs(tier.seconds - sample.seconds) <= 1 / sample.fps) ||
      !sample.src.endsWith('.mp4') ||
      !sample.poster.endsWith('.webp') ||
      !sample.captions.endsWith('.vtt') ||
      !isVideoUploadDate(sample.publishedAt)
    ) {
      throw new Error(
        `SantaCamGenerator sample ${sample.id}: metadata must match a tier and include measured dimensions, WebP poster, VTT captions, and publication timestamp with timezone`,
      );
    }
  }
}
