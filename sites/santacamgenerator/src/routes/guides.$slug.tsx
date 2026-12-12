import { createFileRoute, Link, notFound, redirect } from '@tanstack/react-router';
import { track } from '~/lib/track';
import { findGuide, legacyGuideSlug, visibleGuides } from '~/site/guides';
import { formatReviewDate } from '~/site/page-dates';
import { Breadcrumbs, FactTable, SampleComparison, SampleVideoCard } from '~/site/product-facts';
import { SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, siteHead } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/guides/$slug')({
  loader: ({ params }) => {
    const canonicalSlug = legacyGuideSlug(params.slug);
    if (canonicalSlug) {
      throw redirect({ to: '/guides/$slug', params: { slug: canonicalSlug }, statusCode: 301 });
    }
    const guide = findGuide(params.slug);
    if (!guide) throw notFound();
    return { guide, published: SITE_LAUNCHED };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { guide, published } = loaderData;
    const path = `/guides/${guide.slug}`;
    return siteHead({
      title: `${guide.title} | ${site.name}`,
      description: guide.description,
      path,
      ogType: 'article',
      noindex: !published,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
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
  const { guide } = Route.useLoaderData();
  const example =
    guide.slug === 'santa-caught-on-camera-in-real-life'
      ? SANTA_SAMPLES.find((sample) => sample.sceneId === 'living-room')
      : undefined;
  const siblingGuides = visibleGuides().filter((item) => item.slug !== guide.slug);

  return (
    <div className="narrow">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ]}
      />
      <article className="panel article">
        <p className="kicker">{guide.kicker}</p>
        <h1>{guide.title}</h1>
        <div className="article-meta">
          <span className="mono muted">Last reviewed {formatReviewDate(guide.reviewedOn)}</span>
          <span className="muted">
            By <Link to="/about">{site.name} editorial team</Link>
          </span>
        </div>

        <div className="direct-answer">
          <strong>Quick answer</strong>
          <p>{guide.directAnswer}</p>
        </div>

        {example && (
          <section>
            <h2>Watch Santa visit a living room</h2>
            <SampleVideoCard sample={example} />
            <div className="studio-actions">
              <Link
                to="/"
                className="button"
                onClick={() => track('guide_generator_click', { ui_location: 'living_room_example' })}
              >
                Make Your Own Santa Video
              </Link>
              <Link to="/personalized-santa-video">How spoken names work</Link>
            </div>
            <SampleComparison sample={example} />
            <p>
              Watch the space between the fireplace and the tree. Leaving that patch of floor clear gives
              Santa room to put down a present.
            </p>
          </section>
        )}

        {guide.slug === 'how-to-make-santa-caught-on-camera-video' && (
          <section>
            <h2>How to catch Santa on camera at home</h2>
            <p>
              Start with the example closest to your camera angle. Compare the opening frame with the spot
              where Santa sets down a gift.
            </p>
            <div className="studio-actions">
              <Link to="/samples/$scene" params={{ scene: 'living-room' }}>
                Watch a tree cam
              </Link>
              <Link to="/samples/$scene" params={{ scene: 'doorbell-camera' }}>
                Watch a doorbell cam
              </Link>
              <Link
                to="/catch-santa-in-my-house"
                className="button"
                onClick={() => track('guide_generator_click', { ui_location: 'tutorial_angles' })}
              >
                Try my room photo
              </Link>
            </div>
          </section>
        )}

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

        <div className="article-cta">
          <Link
            to={guide.ctaPath}
            className="button"
            onClick={() => track('guide_generator_click', { ui_location: guide.slug })}
          >
            {guide.ctaLabel}
          </Link>
          <span className="muted">Free on-device frame preview before signing in or spending credits.</span>
        </div>

        <nav className="article-more" aria-label="More guides">
          <h2>More on {site.name}</h2>
          <ul>
            {siblingGuides.map((item) => (
              <li key={item.slug}>
                <Link to="/guides/$slug" params={{ slug: item.slug }}>
                  {item.title}
                </Link>
                <span className="muted"> — {item.description}</span>
              </li>
            ))}
            <li>
              <Link to="/santa-doorbell-camera">Santa Doorbell Camera Generator</Link>
              <span className="muted"> — Front porch and entryway camera preset.</span>
            </li>
            <li>
              <Link to="/santa-security-camera">Santa Security Camera Generator</Link>
              <span className="muted"> — High-corner indoor security camera preset.</span>
            </li>
            <li>
              <Link to="/pricing">One-time credit packs & pricing</Link>
              <span className="muted"> — No subscriptions; failed tasks refund credits automatically.</span>
            </li>
          </ul>
        </nav>
      </article>
    </div>
  );
}
