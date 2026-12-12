import { useCheckout } from '@shipwords/core/react/account';
import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { authClient } from '~/lib/auth';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { visibleGuides } from '~/site/guides';
import { FaqSection, SampleVideoCard, SantaFactsTable } from '~/site/product-facts';
import { DEFAULT_TIER, SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { SantaStudio } from '~/site/santa-studio';
import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  howToJsonLd,
  organizationJsonLd,
  perClipEstimate,
  REMAKE_FAQ,
  STARTING_PRICE,
  siteHead,
  siteIsLive,
  softwareAppJsonLd,
  websiteJsonLd,
} from '~/site/seo';
import { openSignIn } from '~/site/sign-in';
import site from '../../site.config';

const root = getRouteApi('__root__');

const HOME_TITLE = 'Santa Caught on Camera Generator | AI Santa Cam Video — SantaCamGenerator';
const HOME_DESCRIPTION = `Create an AI Santa video from one photo of your room — Santa on your security camera, saying your child's name. Free on-device frame preview, ${DEFAULT_TIER.seconds}s MP4, no app download.`;

const HOME_STEPS = [
  {
    title: 'Snap one empty room or porch photo',
    text: 'Stand near a corner, doorway, or front porch and take a wide photo with your Christmas tree lights or porch lamp glowing. No real security camera required.',
  },
  {
    title: 'Preview free & add 1 to 3 names',
    text: 'Check your security-camera framing and camera look free right in your browser, then type up to three children’s first names to preview Santa’s exact spoken greeting.',
  },
  {
    title: 'Generate & download with spoken audio',
    text: `Generate your watermark-free ${DEFAULT_TIER.seconds}-second MP4 clip and download it from your dashboard for seven days. Play it on your TV or share it with family.`,
  },
] as const;

const HOME_FAQ = [
  REMAKE_FAQ,
  {
    question: "Can Santa say my child's name?",
    answer:
      'Yes. You can enter one to three children’s first names (1–2 words, up to 20 characters each) in order, and Santa speaks them aloud in English — for example, “Merry Christmas, Maya and Liam!” You see the exact greeting line on screen before generating.',
  },
  {
    question: 'Is the Santa caught on camera video real?',
    answer:
      'No. Every clip made on SantaCamGenerator is a fictional AI-generated holiday video designed for family Christmas Eve magic, not genuine security-camera footage. When sharing publicly on TikTok, Reels, or YouTube, label it clearly as AI-generated.',
  },
  {
    question: 'Do I need a real security camera?',
    answer:
      'No. A single JPG, PNG, or WebP photo up to 10 MB taken on your phone is all you need. Shooting from slightly above eye level in a corner or doorway looks just like an indoor security cam, and our Doorbell preset works with a Ring-style doorbell view or a front-porch phone photo.',
  },
  {
    question: 'How long is the video?',
    answer: `Each generated Santa Cam video is ${DEFAULT_TIER.seconds} seconds long with native spoken English audio, delivered as a watermark-free MP4 that adapts to your room photo’s aspect ratio.`,
  },
  {
    question: 'Can I try a Santa caught on camera preview for free?',
    answer:
      'Yes. Uploading a photo into the Santa Cam studio opens a free on-device camera-frame preview (including Evening Color, Warm Low-Light, and Night-Cam IR framing checks plus your spoken greeting preview) with no account required and nothing uploaded. Generating the full 8-second AI video uses 30 credits from a one-time pack.',
  },
  {
    question: 'Do I need to download a Santa caught on camera app?',
    answer:
      'No app-store download is required. SantaCamGenerator works directly in Safari, Chrome, and any modern mobile or desktop browser.',
  },
  {
    question: 'How much does a Santa Cam video cost and do credits expire?',
    answer: `Each ${DEFAULT_TIER.seconds}-second clip uses ${DEFAULT_TIER.credits} credits. One-time credit packs are ${formatPackSummary()} — no subscription, and purchased credits never expire. If a task fails, its credits return automatically to your balance.`,
  },
  {
    question: 'How long are my room photo and finished video kept?',
    answer:
      'Location and EXIF metadata is stripped automatically before upload. Uploaded source photos expire within 24 hours, finished videos stay downloadable behind your signed-in account for seven days, and clicking Delete media in your dashboard revokes access immediately.',
  },
] as const;

export const Route = createFileRoute('/')({
  loader: async () => {
    const { test, checkout } = await getAvailability();
    const available = SITE_LAUNCHED || test;
    return { available, test, checkout };
  },
  head: ({ loaderData }) =>
    siteHead({
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      path: '/',
      image: absoluteUrl(site, DEFAULT_OG_IMAGE),
      imageAlt: DEFAULT_OG_ALT,
      imageWidth: 1200,
      imageHeight: 800,
      noindex: !siteIsLive,
      jsonLd: [
        organizationJsonLd(),
        websiteJsonLd(),
        ...(siteIsLive
          ? [
              softwareAppJsonLd(
                'Santa Caught on Camera Generator',
                HOME_DESCRIPTION,
                '/',
                loaderData?.checkout,
              ),
              howToJsonLd(
                'How to make a Santa caught on camera video from one room photo',
                HOME_STEPS.map((step) => `${step.title}: ${step.text}`),
                absoluteUrl(site, DEFAULT_OG_IMAGE),
              ),
              faqJsonLd(HOME_FAQ),
            ]
          : []),
      ],
    }),
  component: HomePage,
});

function HomePage() {
  const { available, test, checkout } = Route.useLoaderData();
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const payment = useCheckout();
  const guides = visibleGuides();

  function buyPack(productId: string) {
    const start = () => {
      track('checkout_start', { productId, ui_location: 'home_plan' });
      void payment.checkout(productId, '/?resume=1#generator');
    };
    if (session.data?.user) start();
    else openSignIn(start, 'home_plan');
  }

  return (
    <div className="stack">
      <div className="festive-hero">
        <header className="hero-head">
          <p className="kicker">✦ Christmas Eve AI Santa Cam · Web app, no download</p>
          <h1>Santa Caught on Camera Generator</h1>
          <p className="lead">
            Choose one photo of your empty room or porch. Santa leaves a gift and says up to three first names
            in English. No photo of your child needed.
          </p>
          <ul className="trust-pills">
            <li>Preview framing free without signing in</li>
            <li>
              {checkout
                ? `From ${STARTING_PRICE} · ${DEFAULT_TIER.credits} credits per clip`
                : 'Preview greeting text free · Purchases paused'}
            </li>
            <li>8s spoken English MP4 · No watermark</li>
            <li>EXIF stripped · 24h photo auto-delete</li>
            <li>Failed renders refund credits</li>
          </ul>
        </header>

        <SantaStudio initialScene="living-room" available={available} test={test} checkout={checkout} />
      </div>

      <nav className="studio-actions" aria-label="Santa video ideas">
        <Link to="/personalized-santa-video">Hear Santa say your child’s name</Link>
        <Link to="/catch-santa-in-my-house">Choose where to catch Santa in your house</Link>
      </nav>

      <section className="section" id="camera-views">
        <div className="section-head">
          <p className="kicker">Choose your camera angle</p>
          <h2>Dedicated Doorbell & Indoor Security Camera presets</h2>
          <p>
            Use the Living Room preset above for your Christmas tree, or switch straight to a front-porch
            doorbell view or high-corner indoor security angle.
          </p>
        </div>
        <div className="preset-grid">
          <article className="preset-card">
            <span className="preset-badge mono">DOORBELL · FRONT ENTRY</span>
            <h3>Santa Caught on Doorbell Camera</h3>
            <p>
              Made for front porches, stoops, and entryways — works with a Ring-style doorbell view or a wide
              phone photo of your front door.
            </p>
            <Link to="/santa-doorbell-camera" className="card-link">
              Open Doorbell Camera Generator →
            </Link>
          </article>
          <article className="preset-card">
            <span className="preset-badge mono">CAM 02 · INDOOR SECURITY</span>
            <h3>Santa Caught on Security Camera</h3>
            <p>
              Made for high-corner indoor rooms, fireplaces, hallways, and dens — realistic fixed-camera Santa
              in your house video from one still photo.
            </p>
            <Link to="/santa-security-camera" className="card-link">
              Open Security Camera Generator →
            </Link>
          </article>
        </div>
      </section>

      <section className="section" id="samples">
        <div className="section-head">
          <p className="kicker">Real unedited outputs</p>
          <h2>Watch verified AI Santa Cam sample videos</h2>
          <p>
            Real 8-second outputs with native spoken greetings and English captions — turn sound on to hear
            Santa say the names. <Link to="/samples">View technical specs →</Link>
          </p>
        </div>
        <div className="sample-grid">
          {SANTA_SAMPLES.map((sample) => (
            <SampleVideoCard key={sample.id} sample={sample} />
          ))}
        </div>
      </section>

      <section className="panel" id="how">
        <p className="kicker">Three quick steps</p>
        <h2>How to catch Santa on camera from one photo</h2>
        <ol className="steps">
          {HOME_STEPS.map((step, index) => (
            <li key={step.title}>
              <span className="step-num mono">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="section-foot">
          Want camera-angle and TikTok caption tips?{' '}
          <Link to="/guides/$slug" params={{ slug: 'how-to-make-santa-caught-on-camera-video' }}>
            Read our step-by-step Santa Cam guide →
          </Link>
        </p>
      </section>

      <section className="panel" id="specs">
        <p className="kicker">At a glance</p>
        <h2>SantaCamGenerator specifications</h2>
        <SantaFactsTable />
      </section>

      <section className="section" id="pricing">
        <div className="section-head">
          <p className="kicker">Simple one-time packs</p>
          <h2>No subscriptions — pay only for the clips you need</h2>
          <p>
            Each {DEFAULT_TIER.seconds}-second spoken Santa Cam clip uses {DEFAULT_TIER.credits} credits.
            Purchased credits never expire, and failed renders return credits automatically.
          </p>
        </div>
        <ul className="plans">
          {site.products.map((product, index) => {
            const featured = index === 1;
            const clips = Math.floor(product.credits / DEFAULT_TIER.credits);
            return (
              <li key={product.id} className={featured ? 'plan-card plan-featured' : 'plan-card'}>
                {featured && <span className="plan-badge">Most popular</span>}
                <div className="plan-name">{product.name}</div>
                <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                <p className="plan-meta mono">
                  {clips} {clips === 1 ? 'Santa clip' : 'Santa clips'} ·{' '}
                  {perClipEstimate(DEFAULT_TIER.credits, product)}
                </p>
                <p className="plan-meta">8s MP4 · English voice · No watermark</p>
                <p className="plan-meta">
                  Santa says 1–3 names. Failed renders return credits automatically.
                </p>
                {clips > 1 && (
                  <p className="plan-meta">
                    <strong>1 free remake</strong> via support for pronunciation or quality issues
                  </p>
                )}
                <div className="plan-actions">
                  {checkout ? (
                    <button
                      type="button"
                      className={featured ? 'button' : 'button button-secondary'}
                      disabled={!!payment.pending}
                      onClick={() => buyPack(product.id)}
                    >
                      {payment.pending === product.id ? 'Redirecting to Stripe…' : 'Buy credit pack'}
                    </button>
                  ) : (
                    <Link
                      to="/pricing"
                      className={featured ? 'button' : 'button button-secondary'}
                      onClick={() =>
                        track('pricing_open', { ui_location: 'home_plan', product_id: product.id })
                      }
                    >
                      View pack details
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {payment.error && (
          <p className="error" role="alert">
            {payment.error}
          </p>
        )}
        <div className="before-pay">
          <ul className="plan-trust">
            {checkout && <li>One-time Stripe checkout — never auto-renews</li>}
            <li>Failed generations return credits automatically</li>
            <li>Unused credit packs eligible for 14-day refund</li>
          </ul>
          <p className="plan-fine">
            AI video and speech can occasionally vary with room lighting or rare spellings. Watch your clip
            with sound before sharing. <Link to="/refunds">Read refund policy</Link>
          </p>
        </div>
      </section>

      <section className="section" id="guides">
        <div className="section-head">
          <p className="kicker">Guides & honest AI disclosure</p>
          <h2>Tips for realistic room framing & sharing</h2>
          <p>
            Learn how to frame your tree or porch photo, how viral clips are made, and how we protect your
            family photos.
          </p>
        </div>
        <ul className="card-grid">
          {guides.map((guide) => (
            <li key={guide.slug} className="link-card">
              <span className="card-tag">{guide.kicker}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <Link to="/guides/$slug" params={{ slug: guide.slug }} className="card-link">
                Read guide →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FaqSection id="faq" title="Santa Caught on Camera FAQ" items={HOME_FAQ} />

      <section className="closer">
        <p className="kicker">Ready for Christmas Eve?</p>
        <h2>Test your room photo free in the viewfinder</h2>
        <p>
          Pick a room or porch photo above to preview the security-camera angle and spoken greeting line
          on-device — nothing uploads until you generate.
        </p>
        <a href="#generator" className="button button-lg">
          Back to Santa Cam Generator ↑
        </a>
      </section>
    </div>
  );
}
