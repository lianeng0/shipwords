import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { Breadcrumbs, FactTable, SampleVideoCard } from '~/site/product-facts';
import { DEFAULT_TIER, SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { SantaStudio } from '~/site/santa-studio';
import { breadcrumbJsonLd, STARTING_PRICE, siteHead, softwareAppJsonLd, videoIdeas } from '~/site/seo';
import site from '../../site.config';

const page = videoIdeas.house;
const shareSample = SANTA_SAMPLES.find((sample) => sample.sceneId === 'living-room');
const crumbs = [
  { name: site.name, path: '/' },
  { name: 'Catch Santa in My House', path: page.path },
];

export const Route = createFileRoute('/catch-santa-in-my-house')({
  loader: async () => {
    const { test, checkout } = await getAvailability();
    return { test, checkout };
  },
  head: ({ loaderData }) =>
    siteHead({
      ...page,
      ...(shareSample
        ? {
            image: absoluteUrl(site, shareSample.poster),
            imageAlt: 'Unedited AI sample of Santa caught on camera inside a living room',
            imageWidth: shareSample.width,
            imageHeight: shareSample.height,
          }
        : {}),
      noindex: !SITE_LAUNCHED,
      jsonLd: [
        breadcrumbJsonLd(crumbs),
        softwareAppJsonLd(
          'Catch Santa in My House AI Video Generator',
          page.description,
          page.path,
          loaderData?.checkout,
        ),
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
          <p className="kicker">Make a Santa video from one room photo</p>
          <h1>Catch Santa in My House — Browser AI Video, No App</h1>
          <p className="lead">
            Take a photo of your empty room with a clear spot for a present. Preview the framing free in your
            browser, then use credits to make a {DEFAULT_TIER.seconds}-second AI video of Santa delivering a
            gift. He can say up to three children’s first names.
          </p>
          <p>
            <Link to="/samples/$scene" params={{ scene: 'living-room' }}>
              See Santa leave a gift by the tree
            </Link>{' '}
            or{' '}
            <Link to="/samples/$scene" params={{ scene: 'security-camera' }}>
              watch the high-angle security camera example
            </Link>
            .
          </p>
          <ul className="trust-pills">
            <li>Works in Safari & Chrome — no app install</li>
            <li>Realistic {DEFAULT_TIER.seconds}s AI video, not a 2D photo sticker</li>
            <li>Santa says 1–3 children’s first names</li>
            <li>
              {checkout
                ? `From ${STARTING_PRICE} one-time · Free browser preview`
                : 'Free on-device browser preview'}
            </li>
          </ul>
        </header>
        <SantaStudio
          initialScene="security-camera"
          available={SITE_LAUNCHED || test}
          test={test}
          checkout={checkout}
        />
      </div>
      <section className="panel article">
        <h2>Browser AI video vs. static Santa photo apps</h2>
        <p>
          Many “catch Santa in my house” apps need an App Store or Google Play install and place a flat 2D
          Santa cutout onto a still image. SantaCamGenerator works in your mobile or desktop browser and
          generates a fixed-camera AI video from your own room photo, keeping its layout, lighting, and tree
          glow.
        </p>
        <FactTable
          head={['Feature', 'Typical Santa photo apps', 'SantaCamGenerator (Web AI)']}
          rows={[
            ['Download needed', 'iOS / Android app install', 'None — works in Safari & Chrome'],
            [
              'Output format',
              'Still photo or flat 2D sticker overlay',
              `Realistic ${DEFAULT_TIER.seconds}s MP4 security-cam AI video`,
            ],
            ['Spoken child names', 'None (silent image)', 'Santa speaks 1–3 first names in English'],
            [
              'Pricing model',
              'Often in-app upsells or subscriptions',
              checkout
                ? `One-time packs from ${STARTING_PRICE} · Free frame preview`
                : 'Free on-device frame preview · New purchases paused',
            ],
          ]}
        />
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
