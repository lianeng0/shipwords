import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound, redirect } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { findGuide, guideCtaLabel, legacyGuideSlug, visibleGuides } from '~/site/guides';
import { formatReviewDate } from '~/site/page-dates';
import { Breadcrumbs, FactTable, SampleComparison, SampleVideoCard } from '~/site/product-facts';
import { DEFAULT_TIER, SANTA_SAMPLES, SITE_LAUNCHED } from '~/site/santa-config';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, siteHead } from '~/site/seo';
import site from '../../site.config';

function guideExample(slug: string) {
  return slug === 'santa-caught-on-camera-in-real-life'
    ? SANTA_SAMPLES.find((sample) => sample.sceneId === 'living-room')
    : undefined;
}

export const Route = createFileRoute('/guides/$slug')({
  loader: async ({ params }) => {
    const canonicalSlug = legacyGuideSlug(params.slug);
    if (canonicalSlug) {
      throw redirect({ to: '/guides/$slug', params: { slug: canonicalSlug }, statusCode: 301 });
    }
    const guide = findGuide(params.slug);
    if (!guide) throw notFound();
    const { checkout } = await getAvailability();
    return { guide, published: SITE_LAUNCHED, checkout };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { guide, published } = loaderData;
    const path = `/guides/${guide.slug}`;
    const example = guideExample(guide.slug);
    const image = example ? absoluteUrl(site, example.poster) : undefined;
    return siteHead({
      title: guide.seoTitle ?? `${guide.title} | ${site.name}`,
      description: guide.description,
      path,
      ogType: 'article',
      ...(example
        ? {
            image,
            imageAlt: `Unedited AI sample of Santa caught on camera: ${example.title}`,
            imageWidth: example.width,
            imageHeight: example.height,
          }
        : {}),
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
                image,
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
  const { guide, checkout } = Route.useLoaderData();
  const example = guideExample(guide.slug);
  const ctaLabel = guideCtaLabel(guide, checkout);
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
          <section className="guide-hero-demo" aria-labelledby="guide-hero-sample-heading">
            <h2 id="guide-hero-sample-heading" className="guide-hero-heading">
              Watch an unedited AI Santa Cam sample
            </h2>
            <p className="guide-hero-note">
              Turn sound on to hear Santa say Maya and Liam’s names. Turn 1 empty room photo into your own
              realistic {DEFAULT_TIER.seconds}s AI security-cam clip from your browser, no app download.
            </p>
            <div className="guide-hero-cta">
              <div className="studio-actions">
                <Link
                  to="/"
                  hash="generator"
                  className="button button-lg"
                  onClick={() => track('guide_generator_click', { ui_location: 'real_life_above_sample' })}
                >
                  {ctaLabel}
                </Link>
                <Link to="/personalized-santa-video">How spoken names work →</Link>
              </div>
              <p className="guide-hero-sub muted">
                {checkout
                  ? '1 room photo · Free on-device preview · No app download · Failed renders refund credits'
                  : '1 room photo · Free on-device browser preview · No app download'}
              </p>
            </div>
            <SampleVideoCard sample={example} />
            <p>
              Planning a Christmas Eve surprise? Follow the{' '}
              <Link to="/guides/$slug" params={{ slug: 'christmas-eve-santa-camera' }}>
                Christmas Eve Santa camera checklist
              </Link>{' '}
              to prepare the room photo and save your clip ahead of time.
            </p>
          </section>
        )}

        {example && (
          <section>
            <h2>Opening room photo vs. finished AI Santa clip</h2>
            <SampleComparison sample={example} />
            <p>
              Watch the space between the fireplace and the tree. Leaving that patch of floor clear gives
              Santa room to put down a present. Want a high-corner indoor view instead? Try our{' '}
              <Link to="/santa-security-camera">Santa on security camera</Link> preset with one empty room
              photo.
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
            hash="generator"
            className="button"
            onClick={() => track('guide_generator_click', { ui_location: guide.slug })}
          >
            {ctaLabel}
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
              <Link to="/santa-security-camera">Santa on Security Camera Generator</Link>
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
