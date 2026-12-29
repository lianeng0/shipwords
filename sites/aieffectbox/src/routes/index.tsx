import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import {
  EFFECT_CATEGORIES,
  type Effect,
  type EffectCategory,
  effectCardTitle,
  effectDurationLabel,
  effects,
} from '~/site/effect-draft';
import { isGuideAvailable, publishedGuides } from '~/site/guides';
import { PackExamples } from '~/site/pack-examples';
import { FaqSection } from '~/site/product-facts';
import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  faqJsonLd,
  formatMoney,
  homeDescription,
  homeFaq,
  howToJsonLd,
  organizationJsonLd,
  perClipRange,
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

function cardSizes(count: number) {
  return `(max-width: 640px) calc(100vw - 24px), (max-width: 760px) calc(100vw - 40px), ${count >= 3 ? '(min-width: 1024px) 380px, ' : ''}(max-width: 1192px) calc(50vw - 32px), 560px`;
}

function catalog(disabled: string[]) {
  return effects.filter((e) => e.launched && !disabled.includes(e.slug));
}

export const Route = createFileRoute('/')({
  loader: () => getAvailability(),
  head: ({ loaderData }) => {
    const list = catalog(loaderData?.disabled ?? []);
    const faq = homeFaq(list);
    const head = siteHead({
      title: 'AI Video Effects from Photos — Viral Templates | AIEffectBox',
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
                })),
              },
              howToJsonLd(
                'How to make an AI video from a photo',
                HOME_STEPS.map((s) => `${s.title} — ${s.text}`),
              ),
              faqJsonLd(faq),
            ]
          : []),
      ],
    });
    const first = list[0]?.illustration?.card;
    if (!first) return head;
    return {
      ...head,
      links: [
        ...head.links,
        {
          rel: 'preload',
          as: 'image',
          type: 'image/avif',
          imageSrcSet: first.smallAvif + ' 480w, ' + first.largeAvif + ' 800w',
          imageSizes: cardSizes(list.length),
          fetchPriority: 'high' as const,
        },
      ],
    };
  },
  component: Home,
});

function SamplePreviewDialog({ effect, onClose }: { effect: Effect | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sampleIndex, setSampleIndex] = useState(0);

  useEffect(() => {
    setSampleIndex(0);
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (effect && !dialog.open) dialog.showModal();
    if (!effect && dialog.open) dialog.close();
  }, [effect]);

  const samples = effect?.samples ?? [];
  const active = samples[sampleIndex] ?? samples[0];
  const tier = effect?.tiers[0];
  const title = effect ? effectCardTitle(effect) : '';

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clicking the backdrop is a mouse shortcut; keyboards close with native Esc.
    <dialog
      ref={dialogRef}
      className="dialog preview-dialog"
      aria-labelledby="quick-preview-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {effect && active && tier && (
        <>
          <div className="preview-dialog-head">
            <div>
              <p className="kicker" style={{ marginBottom: '0.2rem' }}>
                Verified AI sample · {effectDurationLabel(effect)} · {tier.credits} credits
              </p>
              <h2 id="quick-preview-title">{title}</h2>
            </div>
            <button
              type="button"
              className="dialog-close"
              aria-label="Close sample preview"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>

          <figure className="preview-dialog-player">
            {/* biome-ignore lint/a11y/useMediaCaption: Every sample with audio includes a WebVTT captions track below. */}
            <video
              key={active.src}
              src={active.src}
              poster={active.poster}
              width={active.width}
              height={active.height}
              controls
              playsInline
              preload="metadata"
              aria-label={`${effect.name} · ${active.title}`}
            >
              {active.audio && (
                <track kind="captions" src={active.captions} srcLang="en" label="English captions" />
              )}
            </video>
            <figcaption>
              <strong>{active.title}</strong> — {active.description}
            </figcaption>
          </figure>

          {samples.length > 1 && (
            <fieldset className="sample-switcher">
              <legend className="sr-only">Switch sample clip</legend>
              {samples.map((clip, index) => (
                <button
                  key={clip.id}
                  type="button"
                  aria-pressed={index === sampleIndex}
                  className="sample-chip"
                  onClick={() => setSampleIndex(index)}
                >
                  <img src={clip.poster} alt="" width={36} height={36} loading="lazy" decoding="async" />
                  <span>{clip.title}</span>
                </button>
              ))}
            </fieldset>
          )}

          <div className="preview-dialog-actions">
            <Link
              to="/effects/$slug"
              params={{ slug: effect.slug }}
              className="button"
              onClick={() => dialogRef.current?.close()}
            >
              Create your {title} video →
            </Link>
            <Link
              to="/watch/$slug/$clip"
              params={{ slug: effect.slug, clip: active.id }}
              className="button button-secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Full specs & watch page
            </Link>
          </div>
        </>
      )}
    </dialog>
  );
}

function Home() {
  const { disabled } = Route.useLoaderData();
  const published = catalog(disabled);
  const guides = publishedGuides(published).filter((g) => isGuideAvailable(g, disabled));
  const faq = homeFaq(published);
  const featuredNames = published.slice(0, 3).map(effectCardTitle);
  const [category, setCategory] = useState<'all' | EffectCategory>('all');
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);
  const previewEffect = previewSlug ? (published.find((e) => e.slug === previewSlug) ?? null) : null;

  const availableCategories = EFFECT_CATEGORIES.filter((cat) =>
    published.some((effect) => effect.category === cat.id),
  );
  const activeCategory =
    category === 'all' || availableCategories.some((cat) => cat.id === category) ? category : 'all';
  const visibleEffects =
    activeCategory === 'all' ? published : published.filter((effect) => effect.category === activeCategory);

  return (
    <>
      <section id="effects" className="library">
        <header>
          <p className="kicker">AIEffectBox · {published.length} live photo-to-video AI effects</p>
          <h1>
            Turn your photos into <em>viral AI videos.</em>
          </h1>
          <p className="lead">
            {featuredNames.length >= 2
              ? `Watch verified samples with sound, try ${featuredNames.slice(0, -1).join(', ')} or ${featuredNames.at(-1)}, and download a watermark-free MP4 in minutes—no subscription.`
              : 'Watch a sample, choose an effect and make a short AI video with sound.'}
          </p>
        </header>

        {availableCategories.length > 1 && (
          <fieldset className="filter-bar">
            <legend className="sr-only">Filter effects by category</legend>
            <button
              type="button"
              className="filter-pill"
              aria-pressed={activeCategory === 'all'}
              onClick={() => setCategory('all')}
            >
              All effects <span className="mono">({published.length})</span>
            </button>
            {availableCategories.map((cat) => {
              const count = published.filter((effect) => effect.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="filter-pill"
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label} <span className="mono">({count})</span>
                </button>
              );
            })}
          </fieldset>
        )}

        {!published.length && <p>Effects are temporarily unavailable. Please check back later.</p>}
        <div className="library-cards">
          {visibleEffects.map((effect, index) => {
            const tier = effect.tiers[0]!;
            const clip = effect.samples?.[0];
            const artwork = effect.illustration;
            const card = artwork?.card;
            return (
              <article key={effect.slug} data-effect={effect.slug}>
                <Link className="library-art" to="/effects/$slug" params={{ slug: effect.slug }}>
                  {artwork && (
                    <picture>
                      {card && (
                        <source
                          type="image/avif"
                          srcSet={card.smallAvif + ' 480w, ' + card.largeAvif + ' 800w'}
                          sizes={cardSizes(visibleEffects.length)}
                        />
                      )}
                      <img
                        src={card?.large ?? artwork.src}
                        srcSet={card ? `${card.small} 480w, ${card.large} 800w` : undefined}
                        sizes={card ? cardSizes(visibleEffects.length) : undefined}
                        alt={artwork.alt}
                        width={card ? 800 : artwork.width}
                        height={card ? 600 : artwork.height}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding={index === 0 ? 'sync' : 'async'}
                      />
                    </picture>
                  )}
                  {effect.badge && <span className="library-badge">{effect.badge}</span>}
                  <span className="library-spec">
                    {effectDurationLabel(effect)} · {tier.credits} credits
                  </span>
                </Link>
                <div>
                  {effect.shortInput && (
                    <p className="library-meta mono">
                      {effect.shortInput} · from {perClipRange(tier.credits).split('–')[0]}
                    </p>
                  )}
                  <h2>{effectCardTitle(effect)}</h2>
                  <p>{effect.description}</p>
                  <div className="hero-actions">
                    <Link to="/effects/$slug" params={{ slug: effect.slug }} className="button">
                      Create video
                    </Link>
                    {clip && (
                      <>
                        <button
                          type="button"
                          className="link-button preview-trigger"
                          onClick={() => setPreviewSlug(effect.slug)}
                        >
                          ▶ Quick preview
                        </button>
                        <Link
                          className="watch-link watch-link-subtle"
                          to="/watch/$slug/$clip"
                          params={{ slug: effect.slug, clip: clip.id }}
                        >
                          Watch page ↗
                        </Link>
                      </>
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

      <SamplePreviewDialog effect={previewEffect} onClose={() => setPreviewSlug(null)} />

      {published.length > 1 && (
        <section className="band" id="compare">
          <div className="band-head">
            <p className="kicker">Compare templates</p>
            <h2>AI video effects at a glance</h2>
            <p>
              Every template uses the same one-time credit balance. Compare photo requirements, best use case,
              clip length, and cost before you upload.
            </p>
          </div>
          <div className="table-wrap">
            <table className="fact-table compare-table">
              <thead>
                <tr>
                  <th scope="col">Effect</th>
                  <th scope="col">Best for</th>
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
                      <td>{effect.bestFor ?? effect.description}</td>
                      <td>{effect.shortInput ?? effect.facts[0]?.[1] ?? '1 photo'}</td>
                      <td className="mono">{effectDurationLabel(effect)} · MP4</td>
                      <td className="mono">
                        {tier.credits} credits ({perClipRange(tier.credits)})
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
            const baseUnit = site.products[0]!.price.amount / site.products[0]!.credits;
            const savingsPct = Math.round((1 - product.price.amount / product.credits / baseUnit) * 100);
            return (
              <li key={product.id} className={isPopular ? 'plan-card plan-featured' : 'plan-card'}>
                {isPopular ? (
                  <span className="plan-badge">Most popular · Save {savingsPct}%</span>
                ) : savingsPct > 0 ? (
                  <span className="plan-badge plan-badge-subtle">Best value · Save {savingsPct}%</span>
                ) : null}
                <div className="plan-name">{product.name}</div>
                <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                <PackExamples product={product} catalog={published} />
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
            Photo framing checklists, New Year 2027 trend comparisons, audio sync steps, and how AIEffectBox
            protects your uploads.
          </p>
        </div>
        <ul className="card-grid">
          {guides.slice(0, 6).map((guide) => (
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
        {guides.length > 6 && (
          <p className="steps-more">
            <Link to="/guides" className="button button-secondary">
              Browse all {guides.length} guides →
            </Link>
          </p>
        )}
      </section>

      <FaqSection id="faq" title="Frequently asked questions" items={faq} />

      <section className="closer">
        <h2>Which effect fits your photo?</h2>
        <p>Preview your framing on-device for free before signing in or spending any credits.</p>
        <a className="button" href="#effects">
          Browse effects ↑
        </a>
      </section>
    </>
  );
}
