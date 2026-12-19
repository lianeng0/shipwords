import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { Breadcrumbs, SampleComparison, SampleVideoCard } from '~/site/product-facts';
import { findScene, SANTA_SAMPLES, SANTA_SCENES, SITE_LAUNCHED, sampleWatchCopy } from '~/site/santa-config';
import { breadcrumbJsonLd, sampleVideo, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/samples_/$scene')({
  loader: async ({ params }) => {
    const sample = SANTA_SAMPLES.find((item) => item.sceneId === params.scene);
    const scene = findScene(params.scene);
    if (!sample || !scene || !SITE_LAUNCHED) throw notFound();
    const { checkout } = await getAvailability();
    const path = `/samples/${scene.id}`;
    const crumbs = [
      { name: site.name, path: '/' },
      { name: 'Samples', path: '/samples' },
      { name: scene.shortLabel, path },
    ];
    return { sample, scene, path, crumbs, checkout };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { sample, path, crumbs } = loaderData;
    const video = sampleVideo(sample);
    return siteHead({
      title: video.name,
      description: video.description,
      path,
      image: video.thumbnailUrl,
      imageAlt: video.name,
      imageWidth: sample.width,
      imageHeight: sample.height,
      jsonLd: [breadcrumbJsonLd(crumbs), video],
    });
  },
  component: WatchPage,
});

function WatchPage() {
  const { sample, scene, crumbs, checkout } = Route.useLoaderData();
  const copy = sampleWatchCopy(scene.id, checkout);
  const otherScenes = SANTA_SCENES.filter((item) => item.id !== scene.id);

  return (
    <div className="narrow">
      <Breadcrumbs items={crumbs} />
      <article className="article panel">
        <p className="kicker">AI-generated Christmas video</p>
        <h1>{sample.title}</h1>
        <SampleVideoCard sample={sample} watch />

        <section className="sample-watch-cta" aria-label={`Create your own ${scene.shortLabel} Santa video`}>
          <div className="studio-actions">
            <Link
              className="button button-lg"
              to={scene.path}
              hash="generator"
              onClick={() => track('sample_generator_click', { scene: scene.id, ui_location: 'watch_hero' })}
            >
              {copy.ctaLabel}
            </Link>
            <Link
              to={copy.secondaryPath}
              onClick={() =>
                track('sample_generator_click', { scene: scene.id, ui_location: 'watch_secondary' })
              }
            >
              {copy.secondaryLabel}
            </Link>
          </div>
          <p className="sample-watch-cta-sub muted">{copy.trustNote}</p>
          <p className="sample-watch-cta-note">{copy.note}</p>
        </section>

        <h2>How the scene changes</h2>
        <SampleComparison sample={sample} watch />
        <p>
          {copy.comparisonLead}{' '}
          <Link
            to={scene.path}
            hash="generator"
            onClick={() => track('sample_generator_click', { scene: scene.id, ui_location: 'watch_inline' })}
          >
            Open the {copy.generatorAnchor}
          </Link>{' '}
          {copy.comparisonTail}
        </p>
        <p>{scene.photoHint} Preview the framing free on your device. Video generation uses paid credits.</p>

        <div className="article-cta">
          <Link
            className="button"
            to={scene.path}
            hash="generator"
            onClick={() => track('sample_generator_click', { scene: scene.id, ui_location: 'watch_bottom' })}
          >
            Try the {copy.generatorAnchor}
          </Link>
          <Link to="/samples">See all camera angles</Link>
        </div>

        <nav className="article-more" aria-label="Other Santa camera angles">
          <h2>Other camera presets</h2>
          <ul>
            {otherScenes.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  hash="generator"
                  onClick={() =>
                    track('sample_generator_click', { scene: item.id, ui_location: 'watch_more' })
                  }
                >
                  {item.headline}
                </Link>
                <span className="muted"> — {item.summary}</span>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </div>
  );
}
