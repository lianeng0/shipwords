import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { effectCardTitle, findEffect } from '~/site/effect-draft';
import { findGuide, isGuideAvailable } from '~/site/guides';
import { Breadcrumbs, MoreEffects, ProductFacts } from '~/site/product-facts';
import { EffectSamples } from '~/site/sample-video';
import { breadcrumbJsonLd, siteHead, videoJsonLd } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/effects/$slug_/sample')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    const { disabled } = await getAvailability();
    if (!effect || !effect.launched || disabled.includes(effect.slug)) throw notFound();
    return { effect, disabled };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { effect } = loaderData;
    const path = `/effects/${effect.slug}/sample`;
    return siteHead({
      title: `${effect.name.replace(' Generator', '')} Samples | ${site.name}`,
      image: effect.illustration ? absoluteUrl(site, effect.illustration.src) : undefined,
      imageAlt: effect.illustration?.alt,
      description: `Verified sample videos and measured file specifications for ${effect.name} on AIEffectBox.`,
      path,
      noindex: !effect.launched || !effect.samples?.length,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: effect.name, path: `/effects/${effect.slug}` },
          { name: 'Samples', path },
        ]),
        ...(effect.launched && effect.samples?.length
          ? effect.samples.map((sample) => videoJsonLd(effect, sample))
          : []),
      ],
    });
  },
  component: Samples,
});

function Samples() {
  const { effect, disabled } = Route.useLoaderData();
  const guide = effect.guide ? findGuide(effect.guide.slug) : undefined;
  const guideAvailable = guide && isGuideAvailable(guide, disabled);
  const shortTitle = effectCardTitle(effect);

  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: effect.name, path: `/effects/${effect.slug}` },
          { name: 'Samples', path: `/effects/${effect.slug}/sample` },
        ]}
      />
      <section className="sheet guide-article sample-hub">
        <p className="kicker">Verified outputs · {effect.samples?.length ?? 0} real clips</p>
        <h1>{effect.name} samples</h1>
        {effect.directAnswer && (
          <div className="direct-answer">
            <strong>Quick overview</strong>
            <p>{effect.directAnswer}</p>
          </div>
        )}
        {effect.launched && effect.samples?.length ? (
          <EffectSamples effect={effect} detail />
        ) : (
          <p>
            Verified videos and their measured file specifications will appear here once sample clips are
            cleared for publication.
          </p>
        )}
        <h2>Specifications & credit cost</h2>
        <ProductFacts effect={effect} />
        <div className="guide-cta">
          <Link to="/effects/$slug" params={{ slug: effect.slug }} className="button">
            Create your {shortTitle} video
          </Link>
          {guideAvailable && guide && (
            <Link to="/guides/$slug" params={{ slug: guide.slug }} className="button button-secondary">
              Read framing guide
            </Link>
          )}
        </div>
      </section>
      <MoreEffects currentSlug={effect.slug} disabled={disabled} />
    </div>
  );
}
