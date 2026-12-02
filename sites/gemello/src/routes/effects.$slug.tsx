import { pageHead } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { findEffect } from '~/site/effect-draft';
import { EffectTool } from '~/site/effect-tool';
import { SampleVideo } from '~/site/sample-video';
import site from '../../site.config';

const steps = [
  'Choose a well-lit portrait with one visible face.',
  'Sign in, confirm the video option, and start the task.',
  'Open your dashboard to download the finished video.',
];

export const Route = createFileRoute('/effects/$slug')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect) throw notFound();
    const { test } = await getAvailability();
    return { effect, available: effect.launched || test, test };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { effect } = loaderData;
    const faq = effect.faq ?? [];
    return pageHead(site, {
      title: `${effect.name} | Gemello`,
      description: effect.description,
      path: `/effects/${effect.slug}`,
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
  return (
    <section className="content">
      <h1>{effect.name}</h1>
      <p>{effect.description}</p>
      {test && <p>Local test mode. Uses a fixture video.</p>}
      <EffectTool key={effect.slug} effect={effect} available={available} />
      <h2>Make a video</h2>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {effect.launched &&
        effect.samples?.map((sample) => <SampleVideo key={sample.src} sample={sample} name={effect.name} />)}
      <p>
        <Link to="/effects/$slug/sample" params={{ slug: effect.slug }}>
          Sample videos
        </Link>{' '}
        ·{' '}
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
