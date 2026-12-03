import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { findEffect } from '~/site/effect-draft';
import { EffectTool } from '~/site/effect-tool';
import { SampleVideo } from '~/site/sample-video';
import site from '../../site.config';

const portraitSteps = [
  'Choose a well-lit portrait with one visible face.',
  'Sign in, confirm the video option, and start the task.',
  'Open your dashboard to download the finished video.',
];

export const Route = createFileRoute('/effects/$slug')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect) throw notFound();
    const { test } = await getAvailability();
    const available = effect.tiers.length > 0 && (effect.launched || test);
    return { effect, available, test: test && available };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { effect } = loaderData;
    const faq = effect.faq ?? [];
    const steps = effect.steps ?? portraitSteps;
    return pageHead(site, {
      title: `${effect.name} | AIEffectBox`,
      description: effect.description,
      path: `/effects/${effect.slug}`,
      image: effect.illustration ? new URL(effect.illustration.src, site.url).href : undefined,
      noindex: !effect.launched,
      jsonLd: effect.launched
        ? [
            {
              '@type': 'SoftwareApplication',
              name: effect.name,
              applicationCategory: 'MultimediaApplication',
              description: effect.description,
            },
            {
              '@type': 'HowTo',
              name: `Make a ${effect.name} video`,
              step: steps.map((text) => ({ '@type': 'HowToStep', text })),
            },
            ...(faq.length
              ? [
                  {
                    '@type': 'FAQPage',
                    mainEntity: faq.map(({ question, answer }) => ({
                      '@type': 'Question',
                      name: question,
                      acceptedAnswer: { '@type': 'Answer', text: answer },
                    })),
                  },
                ]
              : []),
          ]
        : [],
    });
  },
  component: EffectPage,
});

function EffectPage() {
  const { effect, available, test } = Route.useLoaderData();
  const steps = effect.steps ?? portraitSteps;
  const illustration = effect.illustration;
  return (
    <section className={illustration ? 'content camera-effect' : 'content'}>
      <h1>{effect.name}</h1>
      <p>{effect.description}</p>
      {test && <p>Local test mode. Uses a fixture video.</p>}
      <div className={illustration ? 'camera-workspace' : undefined}>
        {illustration && (
          <figure className="camera-still">
            <img
              src={illustration.src}
              alt={illustration.alt}
              width={illustration.width}
              height={illustration.height}
              fetchPriority="high"
            />
            <figcaption>Illustration of the intended effect</figcaption>
          </figure>
        )}
        <div>
          <EffectTool key={effect.slug} effect={effect} available={available} />
        </div>
      </div>
      <h2>Make a video</h2>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {effect.launched &&
        effect.samples?.map((sample) => <SampleVideo key={sample.src} sample={sample} name={effect.name} />)}
      {effect.namedGreeting && (
        <section>
          <h2>What happens in your Santa video?</h2>
          <p>
            The clip starts with your room from a fixed camera angle. Santa walks in, sets down a present, and
            turns toward the camera to say “Merry Christmas” followed by up to three first names.
          </p>
          <h2>Choose a photo for your Santa clip</h2>
          <p>
            Frame a front door, a fireplace, or the space under a Christmas tree. Leave a clear path for Santa
            and enough light to see the floor. Keep people and reflections out of the frame.
          </p>
        </section>
      )}
      <p>
        {effect.launched && !!effect.samples?.length && (
          <>
            <Link to="/effects/$slug/sample" params={{ slug: effect.slug }}>
              Sample videos
            </Link>{' '}
            ·{' '}
          </>
        )}
        <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
          Photo privacy guide
        </Link>
      </p>
      {effect.guide && (
        <p>
          <Link to="/guides/$slug" params={{ slug: effect.guide.slug }}>
            {effect.guide.title}
          </Link>
        </p>
      )}
      {!!effect.faq?.length && (
        <>
          <h2>Questions</h2>
          {effect.faq.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
