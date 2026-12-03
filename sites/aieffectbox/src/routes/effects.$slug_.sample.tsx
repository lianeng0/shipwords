import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { findEffect } from '~/site/effect-draft';
import { SampleVideo } from '~/site/sample-video';
import site from '../../site.config';

export const Route = createFileRoute('/effects/$slug_/sample')({
  loader: ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect) throw notFound();
    return effect;
  },
  head: ({ loaderData: effect }) =>
    effect
      ? pageHead(site, {
          title: `${effect.name} samples | AIEffectBox`,
          description: effect.description,
          path: `/effects/${effect.slug}/sample`,
          noindex: !effect.launched || !effect.samples?.length,
          jsonLd: effect.launched
            ? effect.samples?.map((sample) => ({
                '@type': 'VideoObject',
                name: `${effect.name} sample`,
                description: effect.description,
                thumbnailUrl: new URL(sample.poster, site.url).href,
                contentUrl: new URL(sample.src, site.url).href,
                duration: `PT${sample.seconds}S`,
                uploadDate: sample.publishedOn,
              }))
            : [],
        })
      : {},
  component: Samples,
});

function Samples() {
  const effect = Route.useLoaderData();
  return (
    <section className="content">
      <h1>{effect.name} samples</h1>
      {effect.launched && effect.samples?.length ? (
        effect.samples.map((sample) => <SampleVideo key={sample.src} sample={sample} name={effect.name} />)
      ) : (
        <p>
          Verified videos and their file specifications will appear here once the samples are cleared for
          publication.
        </p>
      )}
      <Link to="/effects/$slug" params={{ slug: effect.slug }}>
        Back to {effect.name}
      </Link>
    </section>
  );
}
