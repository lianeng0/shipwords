import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { track } from '~/lib/track';
import { Breadcrumbs, SampleComparison, SampleVideoCard } from '~/site/product-facts';
import { findScene, SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { breadcrumbJsonLd, sampleVideo, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/samples_/$scene')({
  loader: ({ params }) => {
    const sample = SANTA_SAMPLES.find((item) => item.sceneId === params.scene);
    const scene = findScene(params.scene);
    if (!sample || !scene || !SITE_LAUNCHED) throw notFound();
    const path = `/samples/${scene.id}`;
    const crumbs = [
      { name: site.name, path: '/' },
      { name: 'Samples', path: '/samples' },
      { name: scene.shortLabel, path },
    ];
    return { sample, scene, path, crumbs };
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
  const { sample, scene, crumbs } = Route.useLoaderData();
  return (
    <div className="narrow">
      <Breadcrumbs items={crumbs} />
      <article className="article panel">
        <p className="kicker">AI-generated Christmas video</p>
        <h1>{sample.title}</h1>
        <SampleVideoCard sample={sample} watch />
        <Link
          className="button"
          to={scene.path}
          hash="generator"
          onClick={() => track('sample_generator_click', { scene: scene.id })}
        >
          Try the {scene.shortLabel} preset
        </Link>
        <h2>How the scene changes</h2>
        <SampleComparison sample={sample} watch />
        <p>{scene.photoHint} Preview the framing free on your device. Video generation uses paid credits.</p>
        <Link to="/samples">See all camera angles</Link>
      </article>
    </div>
  );
}
