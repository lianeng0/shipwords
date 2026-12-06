import type { Effect } from './effect-draft';

export function SampleVideo({
  sample,
  name,
}: {
  sample: NonNullable<Effect['samples']>[number];
  name: string;
}) {
  return (
    <figure className="sample-figure">
      {/* biome-ignore lint/a11y/useMediaCaption: Every sample with audio requires the conditional captions track below. */}
      <video
        src={sample.src}
        poster={sample.poster}
        width={sample.width}
        height={sample.height}
        controls
        playsInline
        preload="none"
        aria-label={`${name} sample`}
      >
        {sample.audio && (
          <track kind="captions" src={sample.captions} srcLang="en" label="English captions" />
        )}
      </video>
      <figcaption>
        {sample.seconds}s · {sample.width} × {sample.height} · {sample.fps} fps ·{' '}
        {sample.audio ? 'With audio & captions' : 'Silent'} · Published {sample.publishedOn}
      </figcaption>
    </figure>
  );
}
