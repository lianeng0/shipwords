import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { effectCardTitle, effects, findEffect } from '~/site/effect-draft';
import { findGuide, isGuideAvailable, isGuidePublished, visibleGuides } from '~/site/guides';
import { formatReviewDate } from '~/site/page-dates';
import { Breadcrumbs, FactTable } from '~/site/product-facts';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/guides/$slug')({
  loader: async ({ params }) => {
    const guide = findGuide(params.slug);
    if (!guide) throw notFound();
    const { disabled } = await getAvailability();
    if (!isGuideAvailable(guide, disabled)) throw notFound();
    const liveEffects = effects.filter((e) => e.launched && !disabled.includes(e.slug));
    return {
      guide,
      disabled,
      published: isGuidePublished(guide, liveEffects),
      effectName: findEffect(guide.effectSlug)?.name ?? 'effect generator',
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { guide, published } = loaderData;
    const path = `/guides/${guide.slug}`;
    const aboutEffect =
      guide.scope !== 'hub' && guide.slug !== 'photo-privacy' ? `/effects/${guide.effectSlug}` : undefined;
    return siteHead({
      title: `${guide.title} | AIEffectBox`,
      description: guide.description,
      path,
      ogType: 'article',
      noindex: !published,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: 'Guides', path: '/guides' },
          { name: guide.title, path },
        ]),
        ...(published
          ? [
              articleJsonLd({
                title: guide.title,
                description: guide.description,
                path,
                datePublished: guide.publishedOn,
                dateModified: guide.reviewedOn,
                section: guide.kicker,
                aboutPath: aboutEffect,
              }),
              ...(guide.faq.length ? [faqJsonLd(guide.faq)] : []),
            ]
          : []),
      ],
    });
  },
  component: GuidePage,
});

function GuidePage() {
  const { guide, effectName, disabled } = Route.useLoaderData();
  const siblingGuides = visibleGuides(disabled).filter((item) => item.slug !== guide.slug);
  const featuredEffects = (guide.relatedEffectSlugs ?? [])
    .map((slug) => findEffect(slug))
    .filter((entry): entry is NonNullable<typeof entry> =>
      Boolean(entry?.launched && !disabled.includes(entry.slug)),
    );

  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'Guides', path: '/guides' },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ]}
      />
      <article className="sheet guide-article">
        <p className="kicker">{guide.kicker}</p>
        <h1>{guide.title}</h1>
        <div className="guide-meta">
          <span className="mono muted">Last reviewed {formatReviewDate(guide.reviewedOn)}</span>
          <span className="muted">
            By <Link to="/about">AIEffectBox editorial team</Link>
          </span>
        </div>

        <div className="direct-answer">
          <strong>Quick answer</strong>
          <p>{guide.directAnswer}</p>
        </div>

        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.table && <FactTable head={section.table.head} rows={section.table.rows} />}
            {section.bullets && (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {!!guide.faq.length && (
          <section className="faq">
            <h2>Frequently asked questions</h2>
            <div className="faq-list">
              {guide.faq.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="guide-cta">
          {guide.slug === 'photo-privacy' ? (
            <Link to="/" hash="effects" className="button">
              Browse effects
            </Link>
          ) : featuredEffects.length > 1 ? (
            <div className="hero-actions" style={{ marginTop: 0 }}>
              {featuredEffects.slice(0, 3).map((item, idx) => (
                <Link
                  key={item.slug}
                  to="/effects/$slug"
                  params={{ slug: item.slug }}
                  className={idx === 0 ? 'button' : 'button button-secondary'}
                >
                  Try {effectCardTitle(item)}
                </Link>
              ))}
            </div>
          ) : featuredEffects.length === 1 ? (
            <Link to="/effects/$slug" params={{ slug: featuredEffects[0]!.slug }} className="button">
              Open {featuredEffects[0]!.name}
            </Link>
          ) : (
            <Link to="/effects/$slug" params={{ slug: guide.effectSlug }} className="button">
              Open {effectName}
            </Link>
          )}
          <span className="muted">Preview your photo on-device before signing in or spending credits.</span>
        </div>

        <nav className="guide-more" aria-label="More guides">
          <h2>More on AIEffectBox</h2>
          <ul>
            <li>
              <Link to="/guides">All photo & AI video guides</Link>
              <span className="muted"> — Browse every checklist, trend comparison, and privacy guide.</span>
            </li>
            {siblingGuides.map((item) => (
              <li key={item.slug}>
                <Link to="/guides/$slug" params={{ slug: item.slug }}>
                  {item.title}
                </Link>
                <span className="muted"> — {item.description}</span>
              </li>
            ))}
            <li>
              <Link to="/pricing">Credit packs & pricing</Link>
              <span className="muted"> — One-time packs that never expire; failed tasks refund credits.</span>
            </li>
            <li>
              <Link to="/about">About AIEffectBox</Link>
              <span className="muted"> — Editorial standards, AI disclosure, and contact.</span>
            </li>
          </ul>
        </nav>
      </article>
    </div>
  );
}
