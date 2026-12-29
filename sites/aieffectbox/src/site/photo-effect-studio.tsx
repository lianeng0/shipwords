import { useState } from 'react';
import site from '../../site.config';
import { type Effect, effectDurationLabel } from './effect-draft';
import { PhotoPreview } from './photo-preview';
import { formatMoney, perClipEstimate, perClipRange } from './seo';
import { JobStarted, useStudio } from './studio';

export function SinglePhotoStudio({
  effect,
  test,
  photoHint,
}: {
  effect: Effect;
  test: boolean;
  photoHint: string;
}) {
  const { tier, photos, pick, processing, frozen, consent, setConsent, busy, controls, job, reset } =
    useStudio(effect, {});
  const [sampleIndex, setSampleIndex] = useState(0);
  const pack = site.products[0]!;
  const samples = effect.samples ?? [];
  const clip = samples[sampleIndex] ?? samples[0];

  return (
    <section className="dance-studio" aria-label={`${effect.name} studio`}>
      <header className="effect-header">
        <p className="kicker">
          One photo · {effectDurationLabel(effect)} · {tier.credits} credits ({perClipRange(tier.credits)})
        </p>
        <h1>{effect.name}</h1>
        <p className="lead">{effect.description}</p>
        {test && <p className="test-banner">Local test mode · Uses a fixture video</p>}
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
          <figcaption className="mono">Verified AI sample · {clip.title} · Original audio</figcaption>
          {samples.length > 1 && (
            <fieldset className="sample-switcher">
              <legend className="sr-only">Switch verified sample</legend>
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
            <p aria-live="polite">{photoHint}</p>
            <PhotoPreview
              label={effect.photoInput?.label ?? 'Choose your photo'}
              previewAlt={effect.photoInput?.previewAlt ?? 'Selected photo'}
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
                I have permission from the adult pictured to animate this photo and send it to the video
                provider, and it does not show a celebrity, public figure, or anyone under 18.
              </span>
            </label>
            {controls(!!photos[0], {}, 'Choose one photo to continue.')}
            <p className="muted">
              Free photo preview. The {formatMoney(pack.price.amount, pack.price.currency)} pack covers{' '}
              {Math.floor(pack.credits / tier.credits)} videos (about {perClipEstimate(tier.credits, pack)};{' '}
              {perClipRange(tier.credits)} across packs).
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
