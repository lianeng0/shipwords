import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { Breadcrumbs, FaqSection, SampleVideoCard } from '~/site/product-facts';
import { CHILD_NAME_LIMIT, DEFAULT_TIER, SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { SantaStudio } from '~/site/santa-studio';
import { breadcrumbJsonLd, faqJsonLd, siteHead, softwareAppJsonLd, videoIdeas } from '~/site/seo';
import site from '../../site.config';

const PERSONALIZED_FAQ = [
  {
    question: 'Can I hear my child’s name before generating?',
    answer:
      'The free preview shows the greeting as text. Play the samples above to hear the voice. Your own audio is created when you generate the video.',
  },
  {
    question: 'Can I use a two-part first name?',
    answer: `Yes. Enter both parts in one field, such as Anna Mae or Jean-Luc. Each field accepts up to ${CHILD_NAME_LIMIT} characters. Use a separate field for each sibling.`,
  },
  {
    question: 'Can I write my own message from Santa?',
    answer:
      'The greeting begins with “Merry Christmas” followed by the names in the order you enter them. You can change the names and their order, but the rest of the line is fixed.',
  },
] as const;

const page = videoIdeas.personalized;
const crumbs = [
  { name: site.name, path: '/' },
  { name: page.title, path: page.path },
];

export const Route = createFileRoute('/personalized-santa-video')({
  loader: async () => {
    const { test, checkout } = await getAvailability();
    return { test, checkout };
  },
  head: ({ loaderData }) =>
    siteHead({
      ...page,
      noindex: !SITE_LAUNCHED,
      jsonLd: [
        breadcrumbJsonLd(crumbs),
        ...(SITE_LAUNCHED ? [faqJsonLd(PERSONALIZED_FAQ)] : []),
        softwareAppJsonLd(page.title, page.description, page.path, loaderData?.checkout),
      ],
    }),
  component: PersonalizedPage,
});

function PersonalizedPage() {
  const { test, checkout } = Route.useLoaderData();
  return (
    <div className="stack">
      <Breadcrumbs items={crumbs} />
      <div className="festive-hero">
        <header className="hero-head">
          <p className="kicker">One greeting for siblings</p>
          <h1>{page.title}</h1>
          <p className="lead">
            Give Santa one, two or three first names to say in English. Check the greeting text and photo
            framing free before paying for the video. An empty room photo is all you need.
          </p>
        </header>
        <SantaStudio
          initialScene="living-room"
          available={SITE_LAUNCHED || test}
          test={test}
          checkout={checkout}
        />
      </div>
      <section className="section">
        <div className="section-head">
          <h2>Hear one, two and three names</h2>
          <p>
            Play each clip with sound on. Listen to the pause between names and follow the English captions.
          </p>
        </div>
        <div className="sample-grid">
          {['security-camera', 'living-room', 'doorbell-camera'].map((scene) => {
            const sample = SANTA_SAMPLES.find((item) => item.sceneId === scene);
            return sample && <SampleVideoCard key={scene} sample={sample} />;
          })}
        </div>
      </section>
      <section className="panel article">
        <h2>Check the greeting before generating</h2>
        <p>
          For siblings, enter Maya in the first field and Liam in the second. The preview reads “Merry
          Christmas, Maya and Liam!” Swap the fields to change who hears their name first.
        </p>
        <p>
          Use the first name or nickname your family says aloud. Leave out surnames, schools and addresses.
          The free preview shows the wording. Pronunciation can vary in the generated audio.
        </p>
        <Link to="/catch-santa-in-my-house">Find a spot in your home for Santa’s visit</Link>
        <h2>One family greeting or separate clips?</h2>
        <p>
          For a shared Christmas morning surprise, put all three names in one greeting. Santa says them
          together in one eight-second clip. For a private message to each child, make a separate video with
          just their name. Each generation costs {DEFAULT_TIER.credits} credits, even when you reuse the same
          photo. See <Link to="/pricing">credit pack prices</Link>.
        </p>
        <p>
          Before you send a clip to relatives, listen to the names and check the background for family photos
          or mail. Read the{' '}
          <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
            photo privacy and deletion guide
          </Link>{' '}
          for instructions on removing a clip after downloading it.
        </p>
      </section>
      <FaqSection title="Personalizing Santa’s greeting" items={PERSONALIZED_FAQ} />
    </div>
  );
}
