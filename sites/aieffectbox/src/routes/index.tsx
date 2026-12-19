import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { type Effect, effectCardTitle, effects } from '~/site/effect-draft';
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
  perClipEstimate,
  siteHead,
  websiteJsonLd,
} from '~/site/seo';
import site from '../../site.config';

const HOME_STEPS = [
  {
    title: 'Choose a template',
    text: 'Watch a verified sample with sound. Each effect lists its photo requirement, length, and exact credit cost up front.',
  },
  {
    title: 'Add your photo',
    text: 'Preview framing on your device first. Confirm photo permission before uploading—source photos expire within 24 hours.',
  },
  {
    title: 'Download and share',
    text: 'Play and download your watermark-free MP4 from the dashboard for seven days, and label it as AI-generated when posting.',
  },
];

const HOME_FAQ = [
  {
    question: 'Do I need to record a video or write prompts?',
    answer:
      'No. Choose an effect and upload the photo it asks for (JPG, PNG, or WebP up to 10 MB). Each template handles lighting, motion, and sound automatically.',
  },
  {
    question: 'What does an AI video cost?',
    answer: `Effects cost 15 or 30 credits each. One-time packs are ${formatPackSummary()} (from $2.80 per 15-credit clip). Purchased credits never expire, and failed tasks return credits automatically.`,
  },
  {
    question: 'Which effects are included?',
    answer:
      'Your credits work across every live effect on AIEffectBox—including Stepping Into 2027, Rainbow Breath, JT DOD Dance, Santa Caught on Camera, and He Wanna Pay Full Price.',
  },
  {
    question: 'Where do my photos go?',
    answer:
      'Previews stay on your device until you submit. Uploaded photos expire within 24 hours. Finished videos stay private to your account for seven days and can be deleted immediately.',
  },
  {
    question: 'Are there watermarks on finished videos?',
    answer:
      'No. Finished clips download without visible watermarks. Only upload photos you have permission to use and disclose that your clip is AI-generated when sharing.',
  },
];

function catalog(disabled: string[]) {
  return effects.filter((e) => e.launched && !disabled.includes(e.slug));
}

function homeDescription(list: readonly Effect[]) {
  if (!list.length) {
    return 'Choose an AI video effect, watch real samples and turn your photos into short videos with sound. One-time credit packs, no subscription.';
  }
  const names = list.slice(0, 3).map(effectCardTitle).join(', ');
  const candidate = `Turn photos into viral AI videos with sound: ${names} & more. Verified samples, no watermark, one-time credits.`;
  return candidate.length <= 155
    ? candidate
    : 'Turn one photo into viral AI videos with sound. Watch verified samples, pick a template, and download a watermark-free MP4.';
}

export const Route = createFileRoute('/')({
  loader: () => getAvailability(),
  head: ({ loaderData }) => {
    const list = catalog(loaderData?.disabled ?? []);
    return siteHead({
      title: 'AI Video Effects from Photos | AIEffectBox',
      description: homeDescription(list),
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
                name: 'AI video effects from photos',
                numberOfItems: list.length,
                itemListElement: list.map((e, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: e.name,
                  url: absoluteUrl(site, `/effects/${e.slug}`),
                  item: {
                    '@type': 'SoftwareApplication',
                    name: e.name,
                    url: absoluteUrl(site, `/effects/${e.slug}`),
                    description: e.description,
                    applicationCategory: 'MultimediaApplication',
                    operatingSystem: 'Web',
                    ...(e.illustration ? { image: absoluteUrl(site, e.illustration.src) } : {}),
                  },
                })),
              },
              howToJsonLd(
                'How to make an AI video from a photo',
                HOME_STEPS.map((s) => `${s.title} — ${s.text}`),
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
  const starterPack = site.products[0]!;
  const featuredNames = published.slice(0, 3).map(effectCardTitle);

  return (
    <>
      <section id="effects" className="library">
        <header>
          <p className="kicker">AIEffectBox · {published.length} live photo-to-video AI effects</p>
          <h1>
            Turn one photo into a <em>viral AI video.</em>
          </h1>
          <p className="lead">
            {featuredNames.length >= 2
              ? `Watch verified samples with sound, try ${featuredNames.slice(0, -1).join(', ')} or ${featuredNames.at(-1)}, and download a watermark-free MP4 in minutes.`
              : 'Watch a sample, choose an effect and make a short AI video with sound.'}
          </p>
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
                  {effect.badge && <span className="library-badge">{effect.badge}</span>}
                  <span className="library-spec">
                    {effect.shortInput ? `${effect.shortInput} · ` : ''}
                    {tier.seconds}s · {tier.credits} credits
                  </span>
                </Link>
                <div>
                  <h2>{effectCardTitle(effect)}</h2>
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
          <li>One-time credits · No subscription</li>
          <li>Photos expire in 24 hours</li>
          <li>Failed tasks return credits</li>
        </ul>
      </section>

      {published.length > 1 && (
        <section className="band" id="compare">
          <div className="band-head">
            <p className="kicker">Compare templates</p>
            <h2>AI video effects at a glance</h2>
            <p>
              Every template uses the same one-time credit balance. Compare photo requirements, clip length,
              and cost before you upload.
            </p>
          </div>
          <div className="table-wrap">
            <table className="fact-table">
              <thead>
                <tr>
                  <th scope="col">Effect</th>
                  <th scope="col">Photo needed</th>
                  <th scope="col">Length</th>
                  <th scope="col">Cost</th>
                  <th scope="col">Sample</th>
                </tr>
              </thead>
              <tbody>
                {published.map((effect) => {
                  const tier = effect.tiers[0]!;
                  const clip = effect.samples?.[0];
                  return (
                    <tr key={effect.slug}>
                      <th scope="row">
                        <Link to="/effects/$slug" params={{ slug: effect.slug }}>
                          {effectCardTitle(effect)}
                        </Link>
                      </th>
                      <td>{effect.shortInput ?? effect.facts[0]?.[1] ?? '1 photo'}</td>
                      <td className="mono">{tier.seconds}s · MP4</td>
                      <td className="mono">
                        {tier.credits} credits ({perClipEstimate(tier.credits, starterPack)})
                      </td>
                      <td>
                        {clip ? (
                          <Link
                            to="/watch/$slug/$clip"
                            params={{ slug: effect.slug, clip: clip.id }}
                            className="watch-link"
                          >
                            Watch sample →
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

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
            Use purchased credits across every effect on AIEffectBox whenever you are ready. Credits never
            expire, and failed generations return their credits automatically.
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
            Photo framing tips for every live template, audio sync steps, and how AIEffectBox protects your
            uploads.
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
        <h2>Which effect fits your photo?</h2>
        <a className="button" href="#effects">
          Browse effects ↑
        </a>
      </section>
    </>
  );
}
