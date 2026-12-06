import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { findEffect } from '~/site/effect-draft';
import { Breadcrumbs } from '~/site/product-facts';
import { SampleVideo } from '~/site/sample-video';
import { breadcrumbJsonLd, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/effects/$slug_/sample')({
  loader: ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect) throw notFound();
    return effect;
  },
  head: ({ loaderData: effect }) => {
    if (!effect) return {};
    const path = `/effects/${effect.slug}/sample`;
    return siteHead({
      title: `${effect.name} samples | AIEffectBox`,
      description: `Unedited sample videos and measured file specifications for ${effect.name} on AIEffectBox.`,
      path,
      noindex: !effect.launched || !effect.samples?.length,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: effect.name, path: `/effects/${effect.slug}` },
          { name: 'Samples', path },
        ]),
        ...(effect.launched && effect.samples?.length
          ? effect.samples.map((sample, index) => ({
              '@type': 'VideoObject',
              name: `${effect.name} sample ${index + 1}`,
              description: effect.description,
              thumbnailUrl: absoluteUrl(site, sample.poster),
              contentUrl: absoluteUrl(site, sample.src),
              duration: `PT${sample.seconds}S`,
              width: sample.width,
              height: sample.height,
              isFamilyFriendly: true,
              uploadDate: sample.publishedOn,
            }))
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
          effect.samples.map((sample) => <SampleVideo key={sample.src} sample={sample} name={effect.name} />)
        ) : (
          <p>
            Verified unedited videos and their measured file specifications will appear here once sample clips
            are cleared for publication.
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
