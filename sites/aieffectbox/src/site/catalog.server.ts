import { isVideoUploadDate } from '@shipwords/core/seo';
import type { ModelDefinition } from '@shipwords/jobs/models';
import { COMPOSE_FPS, DELIVERY_FORMAT, type Effect } from './effect-draft';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const positiveInteger = (number: number) => Number.isSafeInteger(number) && number > 0;
const allowedComposeFps = (fps: number) => (COMPOSE_FPS as readonly number[]).includes(fps);

export function validateEffectCatalog(effects: readonly Effect[], models: readonly ModelDefinition[]) {
  const slugs = new Set<string>();
  const guides = new Set(['photo-privacy']);

  for (const effect of effects) {
    const invalid = (message: string): never => {
      throw new Error(`AIEffectBox effect ${effect.slug}: ${message}`);
    };
    if (!slugPattern.test(effect.slug) || slugs.has(effect.slug)) invalid('invalid or duplicate slug');
    slugs.add(effect.slug);
    if (effect.guide) {
      if (!slugPattern.test(effect.guide.slug) || guides.has(effect.guide.slug))
        invalid('invalid or duplicate guide slug');
      guides.add(effect.guide.slug);
    }
    if (effect.launched && effect.tiers.length === 0) invalid('at least one video tier is required');

    const tiers = new Set<string>();
    const composeFpsSet = new Set<number>();
    const assetPrefix = `assets/aieffectbox/${effect.slug}/`;
    for (const tier of effect.tiers) {
      if (!slugPattern.test(tier.id) || tiers.has(tier.id)) invalid('invalid or duplicate tier');
      tiers.add(tier.id);
      if (!positiveInteger(tier.version) || !positiveInteger(tier.seconds) || !positiveInteger(tier.credits))
        invalid(`${tier.id} has invalid version, duration or credits`);

      const model = models.find((entry) => entry.id === tier.modelId);
      if (effect.pipeline === 'photo-reference') {
        const expectedMaxRefs = effect.maxPhotos ?? 1;
        if (
          model?.kind !== 'video' ||
          model.guest ||
          model.credits !== tier.credits ||
          model.maxReferences !== expectedMaxRefs ||
          model.referenceRole !== 'reference_image' ||
          model.effect ||
          model.upstream !== 'minimax-h3' ||
          tier.seconds < 4 ||
          tier.seconds > 15
        )
          invalid(`${tier.id} expected a photo-reference MiniMax H3 audio model`);
        continue;
      }
      if (effect.pipeline === 'first-frame-greeting') {
        if (
          !effect.namedGreeting ||
          model?.kind !== 'video' ||
          model.guest ||
          model.credits !== tier.credits ||
          model.maxReferences !== 1 ||
          model.referenceRole !== 'first_frame' ||
          model.effect ||
          model.upstream !== 'minimax-h3' ||
          tier.seconds < 4 ||
          tier.seconds > 15
        )
          invalid(`${tier.id} needs a matching native-audio video model and one room photo`);
        continue;
      }

      // A-class reference-edit pipeline: requires Yir reference_video editing + COMPOSE + portrait check before launch.
      // (validateEffect in @shipwords/jobs already guarantees non-empty referenceVideo per segment.)
      const spec = model?.effect;
      const compose = spec?.compose;
      if (
        model?.kind !== 'video' ||
        model.guest ||
        model.credits !== tier.credits ||
        model.upstream !== 'yir' ||
        !spec ||
        !compose
      )
        throw new Error(
          `AIEffectBox effect ${effect.slug}: ${tier.id} needs a matching paid Yir reference-edit video model with compose`,
        );
      if (spec.slots.length !== 1 || spec.slots[0]?.id !== 'portrait' || !spec.slots[0]?.required)
        invalid(`${tier.id} must accept exactly one required portrait`);
      if (
        compose.width !== DELIVERY_FORMAT.width ||
        compose.height !== DELIVERY_FORMAT.height ||
        !allowedComposeFps(compose.fps) ||
        compose.audioDuration !== tier.seconds ||
        spec.segments.reduce((sum, segment) => sum + (segment.target ?? 0), 0) !== tier.seconds
      )
        invalid(`${tier.id} display and compose specifications disagree`);
      composeFpsSet.add(compose.fps);
      const keys = [
        compose.audio,
        ...spec.segments.flatMap((segment) => [
          typeof segment.referenceVideo === 'function'
            ? segment.referenceVideo(segment.slots)
            : segment.referenceVideo,
          segment.referenceAudio,
          segment.base,
          segment.check?.original,
        ]),
      ];
      if (keys.some((key) => key && (!key.startsWith(assetPrefix) || key.includes('..'))))
        invalid(`${tier.id} contains assets outside ${assetPrefix}`);
      if (
        effect.launched &&
        !spec.segments.some((segment) => segment.slots.includes('portrait') && segment.check?.faces.portrait)
      )
        invalid(`${tier.id} needs a calibrated portrait quality check before publication`);
    }

    if (effect.launched) {
      const samples = effect.samples ?? [];
      const nativeAudioPipeline = effect.pipeline !== 'reference-edit';
      if (
        !(effect.pipeline === 'photo-reference'
          ? effect.steps?.length === 3
          : effect.guide?.paragraphs.length) ||
        !effect.faq?.length
      )
        invalid('a guide and FAQ are required for publication');
      if (samples.length < 3 || new Set(samples.map((sample) => sample.src)).size !== samples.length)
        invalid('publication needs at least three distinct verified samples');
      const clipIds = new Set<string>();
      for (const sample of samples) {
        if (!slugPattern.test(sample.id) || clipIds.has(sample.id)) invalid('missing or duplicate sample id');
        clipIds.add(sample.id);
        if (
          (nativeAudioPipeline
            ? !sample.audio || ![sample.width, sample.height, sample.fps].every(positiveInteger)
            : sample.width !== DELIVERY_FORMAT.width ||
              sample.height !== DELIVERY_FORMAT.height ||
              !composeFpsSet.has(sample.fps)) ||
          !effect.tiers.some((tier) => {
            // H3 can append 6–14 frames of audio/video tail (e.g. 6.58s on 6s clips, 12.25s on 12s clips).
            const delta = sample.seconds - tier.seconds;
            return (
              Math.abs(delta) <= 1 / sample.fps ||
              (effect.pipeline === 'photo-reference' && delta >= 0 && delta <= 0.6 && sample.fps === 24)
            );
          }) ||
          !sample.src.endsWith('.mp4') ||
          !sample.poster.endsWith('.webp') ||
          !isVideoUploadDate(sample.publishedAt) ||
          (sample.audio && !sample.captions.endsWith('.vtt'))
        )
          invalid(
            'sample metadata must match a tier and include its measured format, WebP poster and publication timestamp with timezone',
          );
      }
    }
  }
}
