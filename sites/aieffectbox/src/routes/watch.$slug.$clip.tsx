import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { findEffect } from '~/site/effect-draft';
import { Breadcrumbs } from '~/site/product-facts';
import { SampleVideo } from '~/site/sample-video';
import { breadcrumbJsonLd, siteHead, videoJsonLd, watchPath } from '~/site/seo';
import site from '../../site.config';
export const Route = createFileRoute('/watch/$slug/$clip')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    const sample = effect?.samples?.find((clip) => clip.id === params.clip);
    if (!effect?.launched || !sample || (await getAvailability()).disabled.includes(effect.slug))
      throw notFound();
    const path = watchPath(effect, sample);
    return {
      effect,
      sample,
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
          title: `${data.sample.title} · ${data.effect.name.replace(' AI Video Generator', '').replace(' Generator', '')} | AIEffectBox`,
          description: data.sample.description,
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
  const { effect, sample, items } = Route.useLoaderData();
  return (
    <div className="content">
      <Breadcrumbs items={items} />
      <article className="watch-layout">
        <SampleVideo sample={sample} name={effect.name} />
        <div>
          <p className="kicker">{effect.name} · AI-generated sample</p>
          <h1>{sample.title}</h1>
          <p className="lead">{sample.description}</p>
          <div className="hero-actions">
            <Link className="button" to="/effects/$slug" params={{ slug: effect.slug }}>
              Make your own video
            </Link>
          </div>
          <h2>More from this effect</h2>
          <ul>
            {effect.samples
              ?.filter((s) => s.id !== sample.id)
              .map((s) => (
                <li key={s.id}>
                  <Link to="/watch/$slug/$clip" params={{ slug: effect.slug, clip: s.id }}>
                    {s.title} →
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
