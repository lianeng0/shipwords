import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { findEffect } from '~/site/effect-draft';
import { Breadcrumbs } from '~/site/product-facts';
import { EffectSamples } from '~/site/sample-video';
import { breadcrumbJsonLd, siteHead, videoJsonLd } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/effects/$slug_/sample')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect || !effect.launched || (await getAvailability()).disabled.includes(effect.slug))
      throw notFound();
    return effect;
  },
  head: ({ loaderData: effect }) => {
    if (!effect) return {};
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
  const effect = Route.useLoaderData();
  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: effect.name, path: `/effects/${effect.slug}` },
          { name: 'Samples', path: `/effects/${effect.slug}/sample` },
        ]}
      />
      <section className="sheet guide-article">
        <p className="kicker">Verified outputs</p>
        <h1>{effect.name} samples</h1>
        {effect.launched && effect.samples?.length ? (
          <EffectSamples effect={effect} detail />
        ) : (
          <p>
            Verified videos and their measured file specifications will appear here once sample clips are
            cleared for publication.
          </p>
        )}
        <div className="guide-cta">
          <Link to="/effects/$slug" params={{ slug: effect.slug }} className="button">
            Back to {effect.name}
          </Link>
        </div>
      </section>
    </div>
  );
}
