import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { Breadcrumbs, SampleVideoCard } from '~/site/product-facts';
import { SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { SantaStudio } from '~/site/santa-studio';
import { breadcrumbJsonLd, siteHead, softwareAppJsonLd, videoIdeas } from '~/site/seo';
import site from '../../site.config';

const page = videoIdeas.house;
const crumbs = [
  { name: site.name, path: '/' },
  { name: page.title, path: page.path },
];

export const Route = createFileRoute('/catch-santa-in-my-house')({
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
        softwareAppJsonLd(page.title, page.description, page.path, loaderData?.checkout),
      ],
    }),
  component: HousePage,
});

function HousePage() {
  const { test, checkout } = Route.useLoaderData();
  return (
    <div className="stack">
      <Breadcrumbs items={crumbs} />
      <div className="festive-hero">
        <header className="hero-head">
          <p className="kicker">From the hallway to the Christmas tree</p>
          <h1>{page.title}</h1>
          <p className="lead">
            Pick a spot your family will recognize, from the rug under the tree to the front step. Preview one
            photo free, then turn it into a fictional AI visit from Santa in your own home.
          </p>
        </header>
        <SantaStudio
          initialScene="security-camera"
          available={SITE_LAUNCHED || test}
          test={test}
          checkout={checkout}
        />
      </div>
      <section className="panel article">
        <h2>Where would Santa leave the present?</h2>
        <p>
          Stand near the doorway and look for a clear path to the tree. If the coffee table hides most of the
          floor, raise the phone or move one step sideways. Check that the landing spot stays visible in the
          preview.
        </p>
        <h2>No tree or fireplace? Try the end of the hallway</h2>
        <p>
          Use a familiar landmark such as a bench or a pair of boots. Frame the whole bench and leave space on
          the floor beside it. If the hall is narrow, shoot through an open doorway so the door frame stays at
          the edge of the picture.
        </p>
        <p>
          For a morning surprise, take the photo before putting out the presents. Watch the finished clip,
          then place a wrapped gift near the spot Santa picked. The AI chooses the exact position and
          wrapping, so check the video first.
        </p>
        <h2>How to show Santa leaving presents under the tree</h2>
        <p>
          For a living room shot, keep the lower branches, the rug and one side of the doorway in the picture.
          Take the photo before stacking boxes around the tree. A wide shot gives Santa room to walk in and
          put down a gift.
        </p>
        <p>
          <Link to="/samples/$scene" params={{ scene: 'living-room' }}>
            Watch the tree camera example
          </Link>{' '}
          to see how much floor is visible before Santa arrives.
        </p>
        <h2>How to photograph a room at night</h2>
        <p>
          Keep a lamp on behind the camera and turn off the flash. If the window reflects the person taking
          the photo, draw the curtains or move sideways. For a timed walkthrough, follow the{' '}
          <Link to="/guides/$slug" params={{ slug: 'christmas-eve-santa-camera' }}>
            Christmas Eve checklist
          </Link>
          .
        </p>
        <h2>Match the camera to the room</h2>
        <ul>
          <li>
            <Link to="/" hash="generator">
              Living room
            </Link>{' '}
            — include the base of the tree and a strip of floor beside it for the gift.
          </li>
          <li>
            <Link to="/santa-security-camera" hash="generator">
              Hallway or den
            </Link>{' '}
            — shoot diagonally from a high corner so Santa has space to cross the room.
          </li>
          <li>
            <Link to="/santa-doorbell-camera" hash="generator">
              Front door
            </Link>{' '}
            — keep the doormat in view and crop out house numbers and package labels.
          </li>
        </ul>
        <p>
          Leave family members out of the photo. You can still{' '}
          <Link to="/personalized-santa-video">add a spoken greeting for up to three children</Link>.
        </p>
      </section>
      <section className="narrow">
        <h2>Watch the indoor camera example</h2>
        {SANTA_SAMPLES.filter((sample) => sample.sceneId === 'security-camera').map((sample) => (
          <SampleVideoCard key={sample.id} sample={sample} />
        ))}
      </section>
    </div>
  );
}
