import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { track } from '~/lib/track';
import { effects, launchEffect } from '~/site/effect-draft';
import { visibleGuides } from '~/site/guides';
import { FaqSection, ProductFacts } from '~/site/product-facts';
import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  howToJsonLd,
  organizationJsonLd,
  perClipEstimate,
  publishedEffects,
  siteHead,
  siteIsLive,
  softwareAppJsonLd,
  websiteJsonLd,
} from '~/site/seo';
import site from '../../site.config';

const featured =
  publishedEffects.find((effect) => effect.slug === launchEffect.slug) ?? publishedEffects[0] ?? launchEffect;
const featuredTier = featured.tiers[0];
const featuredSeconds = featuredTier?.seconds ?? 8;
const featuredCredits = featuredTier?.credits ?? 30;

const HOME_STEPS = [
  {
    title: 'Frame your room photo',
    text: 'Take one wide photo of your Christmas tree, fireplace, or doorway from a high corner with warm light and a clear floor path. No people in the frame.',
  },
  {
    title: 'Add 1 to 3 first names',
    text: 'Type up to three children’s first names in order and preview the exact spoken English greeting right on your device before you start.',
  },
  {
    title: siteIsLive ? 'Download with spoken audio' : 'Preview now, generate at launch',
    text: siteIsLive
      ? 'Sign in, generate your fictional security-camera clip, and download it with spoken audio from your dashboard for seven days.'
      : 'Check your room framing and spoken greeting line on-device now. Video generation and seven-day dashboard downloads open once verified samples publish.',
  },
] as const;

const HOME_FAQ = [
  {
    question: 'What does AIEffectBox make?',
    answer: `AIEffectBox turns a single uploaded photo into a short AI video clip in your browser. Our flagship effect, ${launchEffect.name}, uses one room photo to create a ${featuredSeconds}-second Christmas Eve security-camera style video where Santa leaves a present and speaks up to three children’s first names in English.`,
  },
  {
    question: 'Do I need a real security camera or a video recording?',
    answer:
      'No. A single JPG, PNG, or WebP photo up to 10 MB taken on your phone is all you need. Shooting from a high corner with the Christmas tree lights or a soft lamp on gives the most natural home-camera look.',
  },
  {
    question: 'How much does a video cost and do credits expire?',
    answer: `Each Santa clip uses ${featuredCredits} credits. One-time credit packs are ${formatPackSummary()} — no subscription, and purchased credits never expire. If a task fails, its credits return automatically to your balance.`,
  },
  {
    question: 'Should my child be in the photo I upload?',
    answer:
      'No. For the Santa Caught on Camera Generator, upload a photo of the empty room on its own and keep people, reflections, and identifying details out of frame. Provide first names only, with parent or guardian permission.',
  },
  {
    question: 'How long are my photo and finished video kept?',
    answer:
      'Photo previews stay on your device until you generate, and location metadata is stripped before upload. Uploaded source photos expire within 24 hours, finished clips stay downloadable behind your signed-in account for seven days, and clicking Delete media in your dashboard revokes access immediately.',
  },
  {
    question: 'Is the Santa clip real security-camera footage?',
    answer:
      'No. It is a fictional AI-generated holiday video designed for playful family storytelling. Label clips clearly as AI-generated when sharing them publicly.',
  },
] as const;

export const Route = createFileRoute('/')({
  head: () => {
    const title = 'AIEffectBox — Santa Caught on Camera AI Video Generator';
    const description = `Turn one room photo into a ${featuredSeconds}s Christmas Eve Santa security-camera clip speaking 1–3 children’s first names. No watermark; source photos expire in 24h.`;
    return siteHead({
      title,
      description,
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
              softwareAppJsonLd(featured, `/effects/${featured.slug}`),
              howToJsonLd(
                'How to make a Santa Caught on Camera video from one photo',
                HOME_STEPS.map((step) => `${step.title}: ${step.text}`),
                absoluteUrl(site, DEFAULT_OG_IMAGE),
              ),
              faqJsonLd(HOME_FAQ),
            ]
          : []),
      ],
    });
  },
  component: Home,
});

function Home() {
  const guides = visibleGuides();
  const published = effects.filter((effect) => effect.launched);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="rec-badge">
            <span className="rec-dot" aria-hidden="true" />
            Featured effect · Photo to video
          </span>
          <h1>
            One room photo.
            <br />
            <em>Santa caught on camera.</em>
          </h1>
          <p className="lead">{featured.description}</p>
          <div className="hero-actions">
            <Link to="/effects/$slug" params={{ slug: featured.slug }} className="button">
              Open {featured.name}
            </Link>
            <a href="#how" className="button button-secondary">
              How it works
            </a>
          </div>
          <ul className="trust-strip">
            <li>No watermark</li>
            <li>Source photo expires in 24h</li>
            <li>Failed tasks refund credits</li>
          </ul>
        </div>

        <figure className="monitor-card">
          <div className="monitor-viewport">
            <div className="monitor-hud" aria-hidden="true">
              <span className="monitor-pill">
                <span className="rec-dot" />
                CAM 01 · DEC 24
              </span>
              <span className="monitor-pill">{featuredSeconds}S · SPOKEN AUDIO</span>
            </div>
            <img
              src="/santa-camera.webp"
              alt="Illustrated security-camera view of Santa placing a present beneath a lit Christmas tree"
              width={1200}
              height={800}
              fetchPriority="high"
            />
          </div>
          <figcaption className="monitor-caption">
            <span>Illustrated preview of the intended effect</span>
            <span className="monitor-quote">“Merry Christmas, Maya and Liam!”</span>
          </figcaption>
        </figure>
      </section>

      <section className="sheet" id="how">
        <p className="kicker">Three steps</p>
        <h2>From a still room photo to a personalized clip</h2>
        <ol className="steps">
          {HOME_STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="steps-more">
          Want the sharpest framing?{' '}
          <Link to="/guides/$slug" params={{ slug: 'santa-camera-room-photo' }}>
            Read the room photo guide
          </Link>
          .
        </p>
      </section>

      <section className="band" id="specs">
        <div className="band-head">
          <p className="kicker">At a glance</p>
          <h2>{featured.name} specifications</h2>
          <p>
            Every input rule, spoken greeting format, credit pack, and retention window in one place — pulled
            from the same configuration the generator runs on.
          </p>
        </div>
        <ProductFacts effect={featured} />
      </section>

      {published.length > 1 && (
        <section className="band" id="effects">
          <div className="band-head">
            <p className="kicker">Effect catalog</p>
            <h2>Available photo-to-video effects</h2>
          </div>
          <ul className="card-grid card-grid-2">
            {published.map((effect) => (
              <li key={effect.slug} className="effect-card">
                <span className="card-tag">
                  {effect.tiers[0]
                    ? `${effect.tiers[0].seconds}s · ${effect.tiers[0].credits} credits`
                    : 'Effect'}
                </span>
                <h3>{effect.name}</h3>
                <p>{effect.description}</p>
                <Link to="/effects/$slug" params={{ slug: effect.slug }} className="card-link">
                  Open effect →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="band" id="pricing">
        <div className="band-head">
          <p className="kicker">Simple credits</p>
          <h2>One-time credit packs, no subscription</h2>
          <p>
            Use purchased credits across AIEffectBox whenever you are ready. Credits never expire, and failed
            generations return their credits automatically.
          </p>
        </div>
        <ul className="plans">
          {site.products.map((product, index) => {
            const isPopular = index === 1;
            const clips = Math.floor(product.credits / featuredCredits);
            return (
              <li key={product.id} className={isPopular ? 'plan-card plan-featured' : 'plan-card'}>
                {isPopular && <span className="plan-badge">Most popular</span>}
                <div className="plan-name">{product.name}</div>
                <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                <p className="plan-meta mono">
                  {clips} {clips === 1 ? 'clip' : 'clips'} · {perClipEstimate(featuredCredits, product)}
                </p>
                <p className="plan-meta">One-time purchase · Credits never expire</p>
                <div className="plan-actions">
                  <Link
                    to="/pricing"
                    className={isPopular ? 'button' : 'button button-secondary'}
                    onClick={() =>
                      track('pricing_open', { ui_location: 'home_plan', product_id: product.id })
                    }
                  >
                    View pricing details
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="before-pay">
          <ul className="plan-trust">
            <li>One-time payment, no recurring billing</li>
            <li>Failed tasks return credits automatically</li>
            <li>Unused credit packs eligible for 14-day refund</li>
          </ul>
          <p className="plan-fine">
            AI outputs can vary with lighting and room layout. Review your clip before sharing.{' '}
            <Link to="/refunds">Read refund policy</Link>
          </p>
        </div>
      </section>

      <section className="band" id="guides">
        <div className="band-head">
          <p className="kicker">Guides & privacy</p>
          <h2>Get the best result on your first try</h2>
          <p>
            Practical framing tips, spoken-name formatting rules, and how AIEffectBox protects your files.
          </p>
        </div>
        <ul className="card-grid">
          {guides.map((guide) => (
            <li key={guide.slug} className="guide-card">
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

      <FaqSection id="faq" title="Frequently asked questions" items={HOME_FAQ} />

      <section className="closer">
        <p className="kicker">Ready to test your photo?</p>
        <h2>Preview your room photo and greeting line on-device</h2>
        <p>
          Nothing is uploaded until you sign in and start a generation task. Check your angle and greeting
          line free right in your browser.
        </p>
        <Link to="/effects/$slug" params={{ slug: featured.slug }} className="button">
          Open {featured.name}
        </Link>
      </section>
    </>
  );
}
