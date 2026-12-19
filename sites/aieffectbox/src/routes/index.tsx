import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { effects } from '~/site/effect-draft';
import { publishedGuides } from '~/site/guides';
import { PackExamples } from '~/site/pack-examples';
import { FaqSection } from '~/site/product-facts';
import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  howToJsonLd,
  organizationJsonLd,
  siteHead,
  websiteJsonLd,
} from '~/site/seo';
import site from '../../site.config';

const HOME_STEPS = [
  {
    title: 'Choose a scene',
    text: 'Watch a sample with sound. Each effect lists its photo requirements, length and credit cost.',
  },
  {
    title: 'Add your photos',
    text: 'Preview your photos on this device. Add a greeting or caption where available, then confirm you have permission.',
  },
  {
    title: 'Review and save',
    text: 'Generate your video and play it in the dashboard. Download it within seven days and label it as AI-generated when sharing.',
  },
];
const HOME_FAQ = [
  {
    question: 'Do I need to record a video?',
    answer:
      'No. Choose an effect and add the photos it asks for. Use JPG, PNG or WebP files up to 10 MB each.',
  },
  {
    question: 'What does a video cost?',
    answer: `The studio shows the cost before you generate. Packs are ${formatPackSummary()}. Purchased credits never expire. Failed tasks return credits automatically.`,
  },
  {
    question: 'Where do my photos go?',
    answer:
      'Previews stay on your device until you submit. Uploaded photos expire within 24 hours. Videos are private to your account for seven days and can be deleted sooner.',
  },
  {
    question: 'Can I share my clip?',
    answer: 'Use photos you have permission to use and disclose that your clip is AI-generated when posting.',
  },
];
function catalog(disabled: string[]) {
  return effects.filter((e) => e.launched && !disabled.includes(e.slug));
}
export const Route = createFileRoute('/')({
  loader: () => getAvailability(),
  head: ({ loaderData }) => {
    const list = catalog(loaderData?.disabled ?? []);
    return siteHead({
      title: 'AI Video Effects from Photos | AIEffectBox',
      description:
        'Choose an AI video effect, watch real samples and turn your photos into short videos with sound. One-time credit packs, no subscription.',
      path: '/',
      image: absoluteUrl(site, DEFAULT_OG_IMAGE),
      imageAlt: DEFAULT_OG_ALT,
      imageWidth: 1200,
      imageHeight: 630,
      noindex: !list.length,
      jsonLd: [
        organizationJsonLd(),
        websiteJsonLd(),
        ...(list.length
          ? [
              {
                '@type': 'ItemList',
                name: 'Video effects',
                itemListElement: list.map((e, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: e.name,
                  url: absoluteUrl(site, '/effects/' + e.slug),
                })),
              },
              howToJsonLd(
                'How to make an AI video',
                HOME_STEPS.map((s) => s.title + ' — ' + s.text),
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
  const published = catalog(Route.useLoaderData().disabled);
  const guides = publishedGuides(published);
  return (
    <>
      <section id="effects" className="library">
        <header>
          <p className="kicker">AIEffectBox · Photo to video</p>
          <h1>
            Pick a scene for <em>your photos.</em>
          </h1>
          <p className="lead">Watch a sample, choose an effect and make a short AI video with sound.</p>
        </header>
        {!published.length && <p>Effects are temporarily unavailable. Please check back later.</p>}
        <div className="library-cards">
          {published.map((effect, index) => {
            const tier = effect.tiers[0]!;
            const clip = effect.samples?.[0];
            const artwork = effect.illustration;
            const card = artwork?.card;
            return (
              <article key={effect.slug} data-effect={effect.slug}>
                <Link className="library-art" to="/effects/$slug" params={{ slug: effect.slug }}>
                  {artwork && (
                    <img
                      src={card?.large ?? artwork.src}
                      srcSet={card ? `${card.small} 480w, ${card.large} 800w` : undefined}
                      sizes={
                        card
                          ? `(max-width: 640px) calc(100vw - 24px), (max-width: 760px) calc(100vw - 40px), ${published.length >= 3 ? '(min-width: 1024px) 380px, ' : ''}(max-width: 1192px) calc(50vw - 32px), 560px`
                          : undefined
                      }
                      alt={artwork.alt}
                      width={card ? 800 : artwork.width}
                      height={card ? 600 : artwork.height}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                  )}
                  <span>
                    {tier.seconds}s · {tier.credits} credits
                  </span>
                </Link>
                <div>
                  <h2>{effect.name.replace(' AI Video Generator', '').replace(' Generator', '')}</h2>
                  <p>{effect.description}</p>
                  <div className="hero-actions">
                    <Link to="/effects/$slug" params={{ slug: effect.slug }} className="button">
                      Create video
                    </Link>
                    {clip && (
                      <Link
                        className="watch-link"
                        to="/watch/$slug/$clip"
                        params={{ slug: effect.slug, clip: clip.id }}
                      >
                        ▶ Watch sample
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <ul className="trust-strip">
          <li>No watermark</li>
          <li>Photos expire in 24 hours</li>
          <li>Failed tasks return credits</li>
        </ul>
      </section>
      <section className="sheet" id="how">
        <p className="kicker">How it works</p>
        <h2>From photos to a finished clip</h2>
        <ol className="steps">
          {HOME_STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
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
            return (
              <li key={product.id} className={isPopular ? 'plan-card plan-featured' : 'plan-card'}>
                {isPopular && <span className="plan-badge">Most popular</span>}
                <div className="plan-name">{product.name}</div>
                <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                <PackExamples product={product} />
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
            AI outputs can vary with lighting and framing. Review your clip before sharing.{' '}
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
        <h2>Which scene fits your photos?</h2>
        <a className="button" href="#effects">
          Browse effects ↑
        </a>
      </section>
    </>
  );
}
