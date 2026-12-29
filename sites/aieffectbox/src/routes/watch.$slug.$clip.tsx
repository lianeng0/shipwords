import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { TikTokSoundAction } from '~/site/dance-download';
import { effectCardTitle, findEffect } from '~/site/effect-draft';
import { findGuide, isGuideAvailable } from '~/site/guides';
import { Breadcrumbs, FactTable, MoreEffects } from '~/site/product-facts';
import { SampleVideo } from '~/site/sample-video';
import {
  aspectRatioLabel,
  breadcrumbJsonLd,
  perClipRange,
  siteHead,
  videoJsonLd,
  watchDescription,
  watchPath,
} from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/watch/$slug/$clip')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    const sample = effect?.samples?.find((clip) => clip.id === params.clip);
    const { disabled } = await getAvailability();
    if (!effect?.launched || !sample || disabled.includes(effect.slug)) throw notFound();
    const path = watchPath(effect, sample);
    return {
      effect,
      sample,
      disabled,
      path,
      items: [
        { name: site.name, path: '/' },
        { name: effect.name, path: '/effects/' + effect.slug },
        { name: 'Samples', path: '/effects/' + effect.slug + '/sample' },
        { name: sample.title, path },
      ],
    };
  },
  head: ({ loaderData: data }) =>
    data
      ? siteHead({
          title: `${data.sample.title} · ${effectCardTitle(data.effect)} | AIEffectBox`,
          description: watchDescription(data.effect, data.sample),
          path: data.path,
          image: absoluteUrl(site, data.sample.poster),
          imageAlt: data.sample.description,
          imageWidth: data.sample.width,
          imageHeight: data.sample.height,
          jsonLd: [breadcrumbJsonLd(data.items), videoJsonLd(data.effect, data.sample)],
        })
      : {},
  component: Watch,
});

function Watch() {
  const { effect, sample, items, disabled } = Route.useLoaderData();
  const tier = effect.tiers[0]!;
  const otherSamples = (effect.samples ?? []).filter((s) => s.id !== sample.id);
  const guide = effect.guide ? findGuide(effect.guide.slug) : undefined;
  const guideAvailable = guide && isGuideAvailable(guide, disabled);
  const shortTitle = effectCardTitle(effect);
  const aspectLabel = aspectRatioLabel(sample.width, sample.height);

  const specRows: [string, string][] = [
    ['Template', effect.name],
    ['Photo required', effect.shortInput ?? effect.facts[0]?.[1] ?? '1 photo'],
    ['Measured duration', `${sample.seconds}s`],
    ['Resolution & frame rate', `${sample.width} × ${sample.height} · ${sample.fps} fps · ${aspectLabel}`],
    ['Audio & captions', sample.audio ? 'Original AI audio with English VTT captions' : 'Silent MP4'],
    ['Cost & watermark', `${tier.credits} credits (${perClipRange(tier.credits)}) · No watermark`],
    ['Published', sample.publishedAt.slice(0, 10)],
  ];

  return (
    <div className="content">
      <Breadcrumbs items={items} />
      <article className="watch-layout">
        <SampleVideo sample={sample} name={effect.name} />
        <div className="watch-info">
          <p className="kicker">
            {shortTitle} · Verified AI sample · {tier.credits} credits
          </p>
          <h1>{sample.title}</h1>
          <p className="lead">{sample.description}</p>

          <div className="hero-actions">
            <Link className="button" to="/effects/$slug" params={{ slug: effect.slug }}>
              Create your {shortTitle} video
            </Link>
            <Link
              className="button button-secondary"
              to="/effects/$slug/sample"
              params={{ slug: effect.slug }}
            >
              All {shortTitle} samples
            </Link>
          </div>

          <ul className="trust-strip">
            <li>No watermark</li>
            <li>
              {tier.credits} credits ({perClipRange(tier.credits)})
            </li>
            <li>Failed tasks return credits</li>
          </ul>

          {(sample.transcript || sample.audioSummary) && (
            <div className="watch-transcript">
              <p className="kicker">
                {sample.transcript ? 'Captions transcript' : 'Audio summary (full captions in video player)'}
              </p>
              <p>{sample.transcript ?? sample.audioSummary}</p>
            </div>
          )}
        </div>
      </article>

      <section className="sheet">
        <p className="kicker">Measured file specifications</p>
        <h2>About this {shortTitle} sample</h2>
        {effect.directAnswer && (
          <div className="direct-answer">
            <strong>Template summary</strong>
            <p>{effect.directAnswer}</p>
          </div>
        )}
        <FactTable head={['Property', 'Verified value']} rows={specRows} />
        {effect.steps?.length && (
          <>
            <h3>How to make your own version</h3>
            <ol className="steps">
              {effect.steps.map((step, index) => (
                <li key={step}>
                  <h3>Step {index + 1}</h3>
                  <p>{step}</p>
                  {index === 2 && effect.soundGuidance && (
                    <TikTokSoundAction guidance={effect.soundGuidance} compact />
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="guide-cta">
          <Link className="button" to="/effects/$slug" params={{ slug: effect.slug }}>
            Try {shortTitle} now →
          </Link>
          {guideAvailable && guide && (
            <Link className="button button-secondary" to="/guides/$slug" params={{ slug: guide.slug }}>
              Read photo framing guide
            </Link>
          )}
        </div>
      </section>

      {otherSamples.length > 0 && (
        <section className="band">
          <div className="band-head">
            <p className="kicker">Same template</p>
            <h2>More {shortTitle} samples</h2>
          </div>
          <ul className="card-grid card-grid-2">
            {otherSamples.map((other) => (
              <li key={other.id} className="watch-thumb-card">
                <Link
                  to="/watch/$slug/$clip"
                  params={{ slug: effect.slug, clip: other.id }}
                  className="watch-thumb-link"
                >
                  <img
                    src={other.poster}
                    alt={other.description}
                    width={other.width}
                    height={other.height}
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <span className="mono muted">
                      {other.seconds}s · {other.width} × {other.height}
                    </span>
                    <h3>{other.title}</h3>
                    <p>{other.description}</p>
                    <span className="watch-link">▶ Watch sample →</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <MoreEffects currentSlug={effect.slug} disabled={disabled} />
    </div>
  );
}
