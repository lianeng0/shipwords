import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { effectCardTitle, effectDurationLabel, effects } from '~/site/effect-draft';
import { isGuideAvailable, publishedGuides, type SiteGuide } from '~/site/guides';
import { formatReviewDate } from '~/site/page-dates';
import { Breadcrumbs } from '~/site/product-facts';
import { breadcrumbJsonLd, collectionPageJsonLd, siteHead, siteIsLive } from '~/site/seo';
import site from '../../site.config';

export const Route = createFileRoute('/guides/')({
  loader: () => getAvailability(),
  head: ({ loaderData }) => {
    const disabled = loaderData?.disabled ?? [];
    const liveEffects = effects.filter((e) => e.launched && !disabled.includes(e.slug));
    const guides = publishedGuides(liveEffects).filter((g) => isGuideAvailable(g, disabled));
    const description =
      'Photo framing checklists, New Year 2027 AI video trend comparisons, TikTok sound sync steps, and 24-hour photo privacy guides for AIEffectBox.';
    return siteHead({
      title: 'AI Video Guides, Photo Tips & Trend Comparisons | AIEffectBox',
      description,
      path: '/guides',
      noindex: !siteIsLive || !guides.length,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: 'Guides', path: '/guides' },
        ]),
        ...(guides.length
          ? [
              collectionPageJsonLd({
                name: 'AIEffectBox AI Video Guides & Photo Tips',
                description,
                path: '/guides',
                items: guides.map((guide) => ({ name: guide.title, path: `/guides/${guide.slug}` })),
              }),
            ]
          : []),
      ],
    });
  },
  component: GuidesIndex,
});

function GuideGroup({
  kicker,
  heading,
  lead,
  items,
}: {
  kicker: string;
  heading: string;
  lead: string;
  items: readonly SiteGuide[];
}) {
  if (!items.length) return null;
  return (
    <section className="band">
      <div className="band-head">
        <p className="kicker">{kicker}</p>
        <h2>{heading}</h2>
        <p>{lead}</p>
      </div>
      <ul className="card-grid">
        {items.map((guide) => (
          <li key={guide.slug} className="guide-card">
            <span className="card-tag">{guide.kicker}</span>
            <h3>{guide.title}</h3>
            <p>{guide.description}</p>
            <p className="mono muted guide-card-date">Reviewed {formatReviewDate(guide.reviewedOn)}</p>
            <Link to="/guides/$slug" params={{ slug: guide.slug }} className="card-link">
              Read guide →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GuidesIndex() {
  const { disabled } = Route.useLoaderData();
  const liveEffects = effects.filter((e) => e.launched && !disabled.includes(e.slug));
  const guides = publishedGuides(liveEffects).filter((g) => isGuideAvailable(g, disabled));

  const hubGuides = guides.filter((g) => g.scope === 'hub');
  const privacyGuides = guides.filter((g) => g.slug === 'photo-privacy');
  const effectGuides = guides.filter((g) => g.scope !== 'hub' && g.slug !== 'photo-privacy');

  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'Guides', path: '/guides' },
        ]}
      />
      <header className="effect-header">
        <p className="kicker">Guides & photo checklists · {guides.length} articles</p>
        <h1>Get clean AI video results on your first try</h1>
        <p className="lead">
          Practical framing tables, New Year 2027 trend comparisons, TikTok sound-sync offsets, and clear
          photo privacy timelines—all matched to our live templates.
        </p>
      </header>

      <GuideGroup
        kicker="Trend comparisons"
        heading="Compare templates & trends"
        lead="Side-by-side specs, credit costs, and audio strategies across AIEffectBox templates."
        items={hubGuides}
      />

      <GuideGroup
        kicker="Template checklists"
        heading="Photo & framing guides by effect"
        lead="Exact lighting, pose, caption, and aspect-ratio tips before you upload."
        items={effectGuides}
      />

      <GuideGroup
        kicker="Privacy & safety"
        heading="How your photos and clips are protected"
        lead="24-hour source expiry, EXIF stripping, adult consent rules, and instant deletion."
        items={privacyGuides}
      />

      {liveEffects.length > 0 && (
        <section className="band">
          <div className="band-head">
            <p className="kicker">Ready to create?</p>
            <h2>Try a live photo-to-video effect</h2>
          </div>
          <ul className="card-grid">
            {liveEffects.map((effect) => {
              const tier = effect.tiers[0]!;
              const title = effectCardTitle(effect);
              return (
                <li key={effect.slug} className="effect-card">
                  <span className="card-tag">
                    {effect.badge ? `${effect.badge} · ` : ''}
                    {effectDurationLabel(effect)} · {tier.credits} credits
                  </span>
                  <h3>{title}</h3>
                  <p>{effect.description}</p>
                  <Link to="/effects/$slug" params={{ slug: effect.slug }} className="card-link">
                    Open {title} →
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
