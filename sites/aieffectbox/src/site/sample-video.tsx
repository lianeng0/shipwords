import { Link } from '@tanstack/react-router';
import type { Effect } from './effect-draft';

export function SampleVideo({
  sample,
  name,
  slug,
}: {
  sample: NonNullable<Effect['samples']>[number];
  name: string;
  slug?: string;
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
        aria-label={`${name} · ${sample.title}`}
      >
        {sample.audio && (
          <track kind="captions" src={sample.captions} srcLang="en" label="English captions" />
        )}
      </video>
      <figcaption>
        <strong>
          {slug ? (
            <Link to="/watch/$slug/$clip" params={{ slug, clip: sample.id }}>
              {sample.title} ↗
            </Link>
          ) : (
            sample.title
          )}
        </strong>
        {slug && <p>{sample.description}</p>}
        {sample.seconds}s · {sample.width} × {sample.height} · {sample.fps} fps ·{' '}
        {sample.audio ? 'With audio & captions' : 'Silent'} · Published{' '}
        <time dateTime={sample.publishedAt}>{sample.publishedAt.slice(0, 10)}</time>
      </figcaption>
    </figure>
  );
}

export function EffectSamples({ effect, detail = false }: { effect: Effect; detail?: boolean }) {
  if (!effect.launched || !effect.samples?.length) return null;
  return (
    <section className="band">
      {!detail && (
        <div className="band-head">
          <p className="kicker">Verified outputs</p>
          <h2>Sample videos</h2>
        </div>
      )}
      <div className="cast-samples">
        {effect.samples.map((sample) => (
          <SampleVideo key={sample.src} sample={sample} name={effect.name} slug={effect.slug} />
        ))}
      </div>
      {!detail && (
        <Link to="/effects/$slug/sample" params={{ slug: effect.slug }}>
          View all samples and technical details →
        </Link>
      )}
    </section>
  );
}
