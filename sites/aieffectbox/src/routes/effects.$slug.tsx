import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { CelebrationPage } from '~/site/celebration-page';
import { TikTokSoundAction } from '~/site/dance-download';
import { DanceStudio } from '~/site/dance-studio';
import {
  effectCardTitle,
  effects,
  FULL_PRICE,
  findEffect,
  JT_DOD,
  RAINBOW_BREATH,
  STEPPING_2027,
  visibleEffectFaq,
} from '~/site/effect-draft';
import { EffectTool } from '~/site/effect-tool';
import { SITE_GUIDES } from '~/site/guides';
import { SinglePhotoStudio } from '~/site/photo-effect-studio';
import { EffectHeading, FactTable, FaqSection, ProductFacts } from '~/site/product-facts';
import { EffectSamples } from '~/site/sample-video';
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, siteHead, softwareAppJsonLd } from '~/site/seo';
import site from '../../site.config';

const portraitSteps = [
  'Choose a well-lit portrait with one visible face.',
  'Sign in, confirm the video option, and start the task.',
  'Open your dashboard to download the finished video.',
];

const SANTA_FRAMING_ROWS = [
  ['Camera position', 'Corner or doorway at eye level or higher', 'Tight close-up or low floor angle'],
  [
    'Path to tree',
    'Clear floor space beside the tree or hearth',
    'Blocked foreground or furniture in the way',
  ],
  ['Evening light', 'Christmas tree lights plus one soft lamp', 'Pitch-dark room or harsh direct flash'],
  [
    'Privacy check',
    'Empty room only; move mail and badges away',
    'Children, adults, pets, or mirror reflections',
  ],
] as const;

export const Route = createFileRoute('/effects/$slug')({
  loader: async ({ params }) => {
    const effect = findEffect(params.slug);
    if (!effect) throw notFound();
    const { test, disabled } = await getAvailability();
    if (
      disabled.includes(effect.slug) ||
      ((effect.slug === FULL_PRICE ||
        effect.slug === JT_DOD ||
        effect.slug === STEPPING_2027 ||
        effect.slug === RAINBOW_BREATH) &&
        !test &&
        !effect.launched)
    )
      throw notFound();
    const available = effect.tiers.length > 0 && (effect.launched || test);
    return { effect, disabled, available, test: test && available };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { effect } = loaderData;
    const path = `/effects/${effect.slug}`;
    const faq = visibleEffectFaq(effect);
    const steps = effect.steps ?? portraitSteps;
    const image = effect.illustration ? absoluteUrl(site, effect.illustration.src) : undefined;
    return siteHead({
      title: `${effect.name} | ${site.name}`,
      ogDescription:
        effect.slug === FULL_PRICE
          ? "Put you and a friend behind the counter for the full-price celebration everyone's posting. Two photos in, one viral-ready video out."
          : undefined,
      description: effect.description,
      path,
      image,
      imageAlt: effect.illustration?.alt,
      imageWidth: effect.illustration?.width,
      imageHeight: effect.illustration?.height,
      noindex: !effect.launched,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: effect.name, path },
        ]),
        ...(effect.launched
          ? [
              softwareAppJsonLd(effect, path),
              howToJsonLd(`How to make a ${effect.name} video`, steps, image),
              ...(faq.length ? [faqJsonLd(faq)] : []),
            ]
          : []),
      ],
    });
  },
  component: EffectPage,
});

function EffectPage() {
  const { effect, available, test, disabled } = Route.useLoaderData();
  if (effect.slug === FULL_PRICE) return <CelebrationPage effect={effect} test={test} disabled={disabled} />;
  const steps = effect.steps ?? portraitSteps;
  const faq = visibleEffectFaq(effect);
  const illustration = effect.illustration;
  const relatedGuides = SITE_GUIDES.filter(
    (guide) => guide.effectSlug === effect.slug || guide.slug === 'photo-privacy',
  );
  const moreEffects = effects.filter(
    (candidate) => candidate.slug !== effect.slug && candidate.launched && !disabled.includes(candidate.slug),
  );

  return (
    <div className={illustration ? 'effect-page camera-effect' : 'effect-page'}>
      <EffectHeading effect={effect} />
      {effect.slug === JT_DOD ? (
        <DanceStudio effect={effect} test={test} />
      ) : effect.slug === STEPPING_2027 ? (
        <SinglePhotoStudio
          effect={effect}
          test={test}
          photoHint="Use one sharp, front-facing portrait or full-body photo of one adult. Distinct jackets or coats catch the 2026 firelight and 2027 glow best."
        />
      ) : effect.slug === RAINBOW_BREATH ? (
        <SinglePhotoStudio
          effect={effect}
          test={test}
          photoHint="Use one clear, front-facing close-up or chest-up selfie of one adult with unobstructed lips. Your real background and outfit stay intact."
        />
      ) : (
        <>
          <header className="effect-header">
            <p className="kicker">
              {effect.namedGreeting ? 'Holiday security-camera effect' : 'Photo-to-video effect'}
            </p>
            <h1>{effect.name}</h1>
            <p className="lead">{effect.description}</p>
            {test && <p className="test-banner">Local test mode · Uses a fixture video</p>}
          </header>

          <section
            className={illustration ? 'camera-workspace' : 'workspace-panel'}
            aria-label="Effect workspace"
          >
            {illustration && (
              <figure className="monitor-card">
                <div className="monitor-viewport">
                  <div className="monitor-hud" aria-hidden="true">
                    <span className="monitor-pill">
                      <span className="rec-dot" />
                      CAM 01 · PREVIEW
                    </span>
                    <span className="monitor-pill">
                      {effect.tiers[0] ? `${effect.tiers[0].seconds}S · AUDIO` : 'PREVIEW'}
                    </span>
                  </div>
                  <img
                    src={illustration.src}
                    alt={illustration.alt}
                    width={illustration.width}
                    height={illustration.height}
                    fetchPriority="high"
                  />
                </div>
                <figcaption className="monitor-caption">
                  <span>Illustration of the intended effect</span>
                  <span className="mono">Room photo only · No people</span>
                </figcaption>
              </figure>
            )}
            <div className="workspace-panel">
              <EffectTool key={effect.slug} effect={effect} available={available} />
            </div>
          </section>
        </>
      )}
      <section className="sheet">
        <p className="kicker">Step by step</p>
        <h2>
          {effect.slug === JT_DOD
            ? 'How to make the JT DOD dance AI trend video'
            : `How to make your ${effect.name} video`}
        </h2>
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step}>
              <h3>Step {index + 1}</h3>
              <p>{step}</p>
              {index === 2 && effect.soundGuidance && (
                <TikTokSoundAction guidance={effect.soundGuidance} compact />
              )}
            </li>
          ))}
        </ol>
      </section>

      <EffectSamples effect={effect} />
      {effect.namedGreeting && (
        <section className="band">
          <div className="band-head">
            <p className="kicker">What to expect</p>
            <h2>What happens in your Santa video?</h2>
            <p>
              The clip opens on your room from a steady indoor camera perspective. Santa enters the scene,
              places a wrapped gift near your tree or fireplace, and looks toward the lens to say “Merry
              Christmas” followed by up to three children’s first names in English.
            </p>
          </div>
          <h3>Best room framing checklist</h3>
          <FactTable head={['Element', 'Recommended', 'Avoid']} rows={SANTA_FRAMING_ROWS} />
        </section>
      )}

      <section className="band">
        <div className="band-head">
          <p className="kicker">Specifications & privacy</p>
          <h2>{effect.name} at a glance</h2>
        </div>
        <ProductFacts effect={effect} />
      </section>

      <section className="band">
        <div className="band-head">
          <p className="kicker">Helpful guides</p>
          <h2>Related guides</h2>
        </div>
        <ul className="card-grid">
          {relatedGuides.map((guide) => (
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

      {moreEffects.length > 0 && (
        <section className="band">
          <div className="band-head">
            <p className="kicker">Use your credits across templates</p>
            <h2>More AI video effects</h2>
          </div>
          <ul className="card-grid">
            {moreEffects.map((item) => {
              const tier = item.tiers[0]!;
              return (
                <li key={item.slug} className="effect-card">
                  <span className="card-tag">
                    {item.badge ? `${item.badge} · ` : ''}
                    {tier.seconds}s · {tier.credits} credits
                  </span>
                  <h3>{effectCardTitle(item)}</h3>
                  <p>{item.description}</p>
                  <Link to="/effects/$slug" params={{ slug: item.slug }} className="card-link">
                    Try {effectCardTitle(item)} →
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {!!faq.length && <FaqSection title={`Questions about ${effect.name}`} items={faq} />}
    </div>
  );
}
