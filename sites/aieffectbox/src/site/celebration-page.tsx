import { Link } from '@tanstack/react-router';
import { type Effect, validCaption } from './effect-draft';
import { isGuideAvailable, SITE_GUIDES } from './guides';
import { PhotoPreview } from './photo-preview';
import { EffectHeading, FaqSection, MoreEffects, ProductFacts } from './product-facts';
import { EffectSamples } from './sample-video';
import { CONTACT_EMAIL } from './seo';
import { JobStarted, useStudio } from './studio';

const roles = [
  'Salesperson 1 — leads the chant',
  'Salesperson 2 — joins the celebration',
  'Customer (optional) — the full-price legend',
];
const ideas = [
  'When he says "just put it on my card"',
  'Dad paying for the whole family trip',
  'The client who never asks for a discount',
  'Grandma said order anything you want',
  'My boyfriend at the nail salon',
  'When the invoice gets paid the same day',
  'She booked the top package. No questions.',
  'When your friend covers the whole dinner',
];
export function CelebrationPage({
  effect,
  test,
  disabled = [],
}: {
  effect: Effect;
  test: boolean;
  disabled?: readonly string[];
}) {
  const {
    fields,
    setFields,
    photos,
    pick,
    processing,
    tier,
    consent,
    setConsent,
    busy,
    frozen,
    job,
    reset,
    controls,
  } = useStudio(effect, { pets: false, caption: '', ratio: '9:16' }, 3);
  const { pets, caption, ratio } = fields;
  const cover = effect.illustration!;
  const captionValid = validCaption(caption);
  const setCaption = (caption: string) => setFields({ ...fields, caption });
  return (
    <div className="effect-page celebration">
      <EffectHeading effect={effect} />
      <header className="effect-header">
        <p className="kicker">Phone-store celebration · {tier.seconds}s with sound</p>
        <h1>{effect.name}</h1>
        <p className="lead">
          Turn two photos into a phone-store celebration with an optional third customer. Add a caption, pick
          portrait or landscape and get a {tier.seconds}-second MP4 with AI voices and a handclap beat. Each
          video costs {tier.credits} credits.
        </p>
        <a className="button" href="#cast">
          Create My Video
        </a>{' '}
        <span className="mono">2–3 photos · No app needed</span>
        {test && <p className="test-banner">Local test · Simulated generation</p>}
      </header>
      <section className="cast-studio" id="cast" aria-label="Create a celebration video">
        <figure>
          <div className="cast-poster" data-ratio={ratio}>
            <img
              src={cover.src}
              width={cover.width}
              height={cover.height}
              alt={cover.alt}
              fetchPriority="high"
            />
            <strong>{caption}</strong>
          </div>
          <figcaption>AI illustration · Caption preview</figcaption>
        </figure>
        <div className="workspace-panel">
          {job ? (
            <JobStarted job={job} reset={reset} />
          ) : (
            <>
              <h2>Pick your cast</h2>
              <p>
                One face per photo, facing the camera. Pets welcome. Leave the customer blank for a fictional
                shopper.
              </p>
              <div className="cast-slots">
                {roles.map((role, i) => (
                  <PhotoPreview
                    cast
                    key={role}
                    label={role}
                    previewAlt={role}
                    disabled={frozen}
                    file={photos[i]}
                    onProcessing={(pending) => processing(i, pending)}
                    onPhoto={(file) => pick(i, file)}
                  />
                ))}
              </div>
              <label className="consent">
                <input
                  type="checkbox"
                  disabled={frozen}
                  checked={pets}
                  onChange={(e) => setFields({ ...fields, pets: e.target.checked })}
                />
                All-pet cast · The optional shopper will also be an animal
              </label>
              <label htmlFor="caption">Your caption (optional) · 80 characters, no emoji</label>
              <input
                id="caption"
                type="text"
                disabled={frozen}
                maxLength={80}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={'When he says "just put it on my card"…'}
              />
              {!captionValid && (
                <p className="error" role="alert">
                  Use letters, numbers and simple punctuation. Remove emoji or special characters.
                </p>
              )}
              <div className="cast-ideas">
                {ideas.slice(0, 2).map((idea) => (
                  <button key={idea} type="button" disabled={frozen} onClick={() => setCaption(idea)}>
                    {idea}
                  </button>
                ))}
              </div>
              <details>
                <summary>Caption ideas</summary>
                <div className="cast-ideas">
                  {ideas.slice(2).map((idea) => (
                    <button key={idea} type="button" disabled={frozen} onClick={() => setCaption(idea)}>
                      {idea}
                    </button>
                  ))}
                </div>
              </details>
              <label>
                Video format{' '}
                <select
                  value={ratio}
                  disabled={frozen}
                  onChange={(e) => setFields({ ...fields, ratio: e.target.value })}
                >
                  <option value="9:16">9:16 for TikTok / Reels</option>
                  <option value="16:9">16:9 landscape</option>
                </select>
              </label>
              <label className="consent">
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  I confirm these are my own photos or I have permission from everyone pictured to use them in
                  an AI-generated video. I won’t upload celebrities or public figures.
                </span>
              </label>
              {controls(
                !!photos[0] && !!photos[1] && captionValid,
                fields,
                captionValid ? 'Choose both salesperson photos.' : 'Check your caption before generating.',
              )}
              <p>
                AI-generated parody. Use only photos you have permission to use. Failed tasks return credits
                automatically.
              </p>
            </>
          )}
        </div>
      </section>
      <EffectSamples effect={effect} />
      <section className="band">
        <p className="kicker">Features</p>
        <h2>Choose the cast and the punchline</h2>
        <p>
          Use a clear photo of each friend for the two salespeople, or choose all-pet mode for a pair of
          animal clerks. Add a third photo to cast the shopper. Leave it blank for a fictional customer.
        </p>
        <p>
          Try “Dad paying for the whole family trip” for a family chat, or leave the caption blank and add
          your own text after download. Generated text can vary.
        </p>
        <ProductFacts effect={effect} />
        <p>
          Explore{' '}
          <Link to="/" hash="effects">
            other effects
          </Link>{' '}
          or read <Link to="/about">how we verify samples</Link>.
        </p>
      </section>
      <section className="sheet">
        <p className="kicker">Step by step</p>
        <h2>How it works</h2>
        {effect.directAnswer && (
          <div className="direct-answer">
            <strong>Quick answer</strong>
            <p>{effect.directAnswer}</p>
          </div>
        )}
        <ol className="steps">
          {effect.steps?.map((step, i) => (
            <li key={step}>
              <h3>
                {i + 1}. {step.split('.')[0]}
              </h3>
              <p>{step.slice(step.indexOf('.') + 1)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="band">
        <h2>What is the “he wanna pay full price” trend?</h2>
        <p>
          A phone-store customer turns down the payment plan. He wants to pay full price. The two salespeople
          freeze, then celebrate like they just won the league. The shopper barely blinks.
        </p>
        <p>
          That contrast makes the joke work outside the store, too. Try a full price celebration video for the
          friend who picked up dinner, the dad who covered the trip or the client who paid your invoice the
          same day.
        </p>
      </section>
      <section className="band">
        <div className="band-head">
          <p className="kicker">Helpful guides</p>
          <h2>Related guides</h2>
        </div>
        <ul className="card-grid">
          {SITE_GUIDES.filter(
            (guide) =>
              isGuideAvailable(guide, disabled) &&
              (guide.effectSlug === effect.slug ||
                guide.relatedEffectSlugs?.includes(effect.slug) ||
                guide.slug === 'photo-privacy'),
          ).map((guide) => (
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
      <FaqSection items={effect.faq ?? []} />
      <MoreEffects currentSlug={effect.slug} disabled={disabled} />
      <footer className="band">
        <p>
          This independent AI-generated parody is not affiliated with, sponsored by or endorsed by any
          television network, program or performer. Characters, voices, music and scenery are original or
          generated from the photos you provide.
        </p>
        <a href={`mailto:${CONTACT_EMAIL}`}>Rights notices and takedown requests · {CONTACT_EMAIL}</a>
      </footer>
    </div>
  );
}
