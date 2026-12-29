import { useState } from 'react';
import site from '../../site.config';
import type { Effect } from './effect-draft';
import { PhotoPreview } from './photo-preview';
import { formatMoney, perClipEstimate, perClipRange } from './seo';
import { JobStarted, useStudio } from './studio';

export function DanceStudio({ effect, test }: { effect: Effect; test: boolean }) {
  const { tier, setTier, photos, pick, processing, frozen, consent, setConsent, busy, controls, job, reset } =
    useStudio(effect, {});
  const [sampleIndex, setSampleIndex] = useState(0);
  const pack = site.products[0]!;
  const multiTier = effect.tiers.length > 1;
  const duo = tier.id === 'duo';
  const samples = effect.samples ?? [];
  const defaultClip = samples.find((s) => s.id === (duo ? 'duo' : 'studio')) ?? samples[0];
  const clip = multiTier ? defaultClip : (samples[sampleIndex] ?? defaultClip);

  return (
    <section className="dance-studio" aria-label="Dance studio">
      <header className="effect-header">
        <p className="kicker">
          One photo · {tier.seconds}s · {tier.credits} credits ({perClipRange(tier.credits)})
        </p>
        <h1>{effect.name}</h1>
        <p className="lead">
          {multiTier
            ? 'Try the JT DOD dance AI trend solo or with a friend. Keep the generated beat or add your own sound in TikTok with the silent MP4. Both downloads are included.'
            : 'Turn one full-body photo into a 10-second solo JT DOD dance. Both the original beat MP4 and silent MP4 for TikTok are included.'}
        </p>
        {test && <p className="test-banner">Local test mode · Uses a fixture video</p>}
        {!job && multiTier && (
          <fieldset className="dance-options" disabled={frozen}>
            <legend>Who’s in your photo?</legend>
            {effect.tiers.map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={tier.id === item.id}
                onClick={() => {
                  if (tier.id === item.id) return;
                  setTier(item.id);
                  setConsent(false);
                }}
              >
                {item.id === 'duo' ? 'Duo · 2 people' : 'Solo · 1 person'}
              </button>
            ))}
          </fieldset>
        )}
      </header>
      {clip?.audio && (
        <figure>
          <video
            key={clip.src}
            src={clip.src}
            poster={clip.poster}
            controls
            playsInline
            preload="none"
            aria-label={clip.title}
            width={clip.width}
            height={clip.height}
          >
            <track kind="captions" src={clip.captions} srcLang="en" label="English" />
          </video>
          <figcaption className="mono">
            {duo ? 'Duo' : 'Solo'} AI sample · {clip.title} · Generated beat
          </figcaption>
          {!multiTier && samples.length > 1 && (
            <fieldset className="sample-switcher">
              <legend className="sr-only">Switch verified dance sample</legend>
              {samples.map((sample, index) => (
                <button
                  key={sample.id}
                  type="button"
                  aria-pressed={index === sampleIndex}
                  className="sample-chip"
                  onClick={() => setSampleIndex(index)}
                >
                  <img src={sample.poster} alt="" width={32} height={32} loading="lazy" decoding="async" />
                  <span>{sample.title}</span>
                </button>
              ))}
            </fieldset>
          )}
        </figure>
      )}
      <div className="workspace-panel">
        {job ? (
          <JobStarted job={job} reset={reset} />
        ) : (
          <>
            <p aria-live="polite">
              {duo
                ? 'Use one photo of two adults standing side by side with a little space between them.'
                : 'Use a full-body photo of one adult facing the camera. Leave room above your head for the finish.'}
            </p>
            <PhotoPreview
              label={duo ? 'Choose one photo together' : 'Choose your solo photo'}
              previewAlt="Selected dance photo"
              file={photos[0]}
              onProcessing={(pending) => processing(0, pending)}
              onPhoto={(file) => pick(0, file)}
              disabled={frozen}
            />
            <p className="upload-policy">
              Only upload photos of yourself or adults who gave you permission. Do not upload photos of
              celebrities, public figures, or anyone under 18.
            </p>
            <label className="consent">
              <input
                type="checkbox"
                disabled={busy}
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                I have permission from {duo ? 'both adults' : 'the adult'} to animate this photo and send it
                to the video provider, and it does not show a celebrity, public figure, or anyone under 18.
              </span>
            </label>
            {controls(!!photos[0], {}, 'Choose one photo to continue.')}
            <p className="muted">
              Free photo preview. The {formatMoney(pack.price.amount, pack.price.currency)} pack covers{' '}
              {Math.floor(pack.credits / tier.credits)} dances (about {perClipEstimate(tier.credits, pack)};{' '}
              {perClipRange(tier.credits)} across packs). The JT recording is not included.
            </p>
            <p className="muted">
              No watermark · Photos expire within 24 hours · Failed tasks return all {tier.credits} credits.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
