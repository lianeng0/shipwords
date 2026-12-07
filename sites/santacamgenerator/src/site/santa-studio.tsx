import { postJson } from '@shipwords/core/react/account';
import { getRouteApi, Link } from '@tanstack/react-router';
import { useEffect, useId, useRef, useState } from 'react';
import { authClient } from '~/lib/auth';
import { track } from '~/lib/track';
import { EmailSignIn } from './email-sign-in';
import {
  CHILD_NAME_LIMIT,
  childFirstName,
  childFirstNames,
  DEFAULT_SCENE,
  DEFAULT_TIER,
  findScene,
  MAX_CHILD_NAMES,
  PHOTO_FORMATS,
  PHOTO_MAX_BYTES,
  SANTA_SAMPLES,
  SANTA_SCENES,
  type SceneId,
  santaGreeting,
} from './santa-config';

type RequestDraft = {
  photoId: string;
  requestKey: string;
  scene: SceneId;
  tier: string;
  firstNames: string[];
};

type PreviewLook = 'color' | 'lowlight' | 'nightvision';

const nameFields = Array.from({ length: MAX_CHILD_NAMES }, (_, index) => `santa-name-${index + 1}`);
const root = getRouteApi('__root__');

/** Re-encode on-device via canvas to strip EXIF/GPS metadata and bake EXIF orientation before upload. */
async function stripImageMetadata(file: File): Promise<File> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') return file;
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext('2d');
      if (!context) return file;
      context.drawImage(bitmap, 0, 0);
      const outputType =
        file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputType, outputType === 'image/png' ? undefined : 0.92),
      );
      if (!blob || blob.size === 0 || blob.size > PHOTO_MAX_BYTES) return file;
      return new File([blob], file.name, { type: outputType, lastModified: Date.now() });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
}

export function SantaStudio({
  initialScene = 'living-room',
  available,
  test,
}: {
  initialScene?: SceneId;
  available: boolean;
  test?: boolean;
}) {
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const viewer = session.data?.user;

  const inputId = useId();
  const [sceneId, setSceneId] = useState<SceneId>(initialScene);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLook, setPreviewLook] = useState<PreviewLook>('color');
  const [photoError, setPhotoError] = useState('');
  const [nameInputs, setNameInputs] = useState(() => nameFields.map(() => ''));
  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const inFlight = useRef(false);

  const scene = findScene(sceneId) ?? DEFAULT_SCENE;
  const activeSample = SANTA_SAMPLES.find((sample) => sample.sceneId === sceneId) ?? SANTA_SAMPLES[0]!;
  const tier = DEFAULT_TIER;
  const storageKey = `santacamgenerator:${sceneId}:${viewer?.id ?? ''}`;
  const firstNames = draft?.firstNames ?? childFirstNames(nameInputs.filter((name) => name.trim()));
  const nameReady = !!firstNames;

  useEffect(() => {
    setSceneId(initialScene);
  }, [initialScene]);

  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!viewer?.id) {
      setDraft(null);
      return;
    }
    try {
      const saved = sessionStorage.getItem(storageKey);
      setDraft(null);
      if (saved) {
        const value = JSON.parse(saved) as RequestDraft;
        setDraft(value);
        if (value.firstNames?.length) {
          setNameInputs(nameFields.map((_, index) => value.firstNames[index] ?? ''));
        }
      }
    } catch {
      // Browser may restrict sessionStorage.
    }
  }, [storageKey, viewer?.id]);

  function saveDraft(value: RequestDraft | null) {
    setDraft(value);
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // In-memory retry still preserves the request key.
    }
  }

  async function pickPhoto(selection: FileList | null) {
    if (busy || !selection?.length) return;
    const chosen = selection.item(0);
    if (!chosen || selection.length !== 1 || !(PHOTO_FORMATS as readonly string[]).includes(chosen.type)) {
      setPhotoError('Choose one JPG, PNG, or WebP photo.');
      return;
    }
    if (chosen.size === 0 || chosen.size > PHOTO_MAX_BYTES) {
      setPhotoError('Choose a nonempty photo up to 10 MB.');
      return;
    }
    const sanitized = await stripImageMetadata(chosen);
    setPreviewUrl(URL.createObjectURL(sanitized));
    setFile(sanitized);
    setPhotoError('');
    track('preview_photo_selected', { scene: sceneId });
  }

  function clearPhoto() {
    setPreviewUrl(null);
    setFile(null);
    setPhotoError('');
  }

  async function generate() {
    if (!viewer || !nameReady || inFlight.current || (!draft && (!file || !consent))) return;
    track('generate_click', { scene: sceneId, tier: tier.id });
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      let intent = draft;
      if (!intent && file) {
        const uploaded = await fetch('/api/uploads', {
          method: 'POST',
          headers: { 'content-type': file.type },
          body: file,
        });
        const result = (await uploaded.json()) as { photoId?: string; error?: { message: string } };
        if (!uploaded.ok || !result.photoId) throw new Error(result.error?.message ?? 'Upload failed.');
        intent = {
          photoId: result.photoId,
          requestKey: crypto.randomUUID(),
          scene: sceneId,
          tier: tier.id,
          firstNames: firstNames!,
        };
        saveDraft(intent);
      }
      if (!intent) return;
      const result = await postJson<{ jobId: string }>('/api/jobs', {
        photoId: intent.photoId,
        requestKey: intent.requestKey,
        scene: intent.scene,
        tier: intent.tier,
        firstNames: intent.firstNames,
      });
      saveDraft(null);
      setNameInputs(nameFields.map(() => ''));
      track('generate_started', { scene: intent.scene, tier: intent.tier });
      setJob(result.jobId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not start your Santa Cam video.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const creditRelatedError = /credit/i.test(error);
  const greetingText = firstNames ? santaGreeting(firstNames) : 'Merry Christmas, Maya and Liam!';

  return (
    <section className="studio-shell" id="generator" aria-label="Santa Caught on Camera Generator">
      {test && <p className="test-banner">Local test mode · Mock upstream enabled</p>}
      <div className="studio-grid">
        <div className="studio-controls">
          <div className="control-block">
            <span className="control-label">1. Camera view preset</span>
            <div className="scene-tabs">
              {SANTA_SCENES.map((item) => {
                const active = item.id === sceneId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    disabled={busy || !!draft}
                    className={active ? 'scene-tab scene-tab-active' : 'scene-tab'}
                    onClick={() => setSceneId(item.id)}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="control-hint">{scene.photoHint}</p>
          </div>

          <div className="control-block">
            <span className="control-label">2. Room or porch photo (free on-device preview)</span>
            {draft ? (
              <p className="notice-box">
                Your uploaded photo is saved and ready to retry. Clear the saved request below if you want to
                pick a different photo or names.
              </p>
            ) : (
              // biome-ignore lint/a11y/noStaticElementInteractions: The native file input provides keyboard access for dropping a file.
              <div
                className={previewUrl ? 'dropzone dropzone-ready' : 'dropzone'}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void pickPhoto(event.dataTransfer.files);
                }}
              >
                <div className="dropzone-row">
                  <div>
                    <label htmlFor={inputId} className="dropzone-title">
                      {file ? file.name : scene.photoLabel}
                    </label>
                    <p id={`${inputId}-help`} className="dropzone-help">
                      JPG, PNG, or WebP up to 10 MB · Empty room or porch only · EXIF/GPS stripped on-device
                    </p>
                  </div>
                  {file && (
                    <button type="button" className="text-action" disabled={busy} onClick={clearPhoto}>
                      Remove
                    </button>
                  )}
                </div>
                <input
                  id={inputId}
                  type="file"
                  accept={PHOTO_FORMATS.join(',')}
                  disabled={busy}
                  aria-describedby={`${inputId}-help`}
                  onChange={(event) => {
                    void pickPhoto(event.currentTarget.files);
                    event.currentTarget.value = '';
                  }}
                />
                {photoError && (
                  <p className="error" role="alert">
                    {photoError}
                  </p>
                )}
              </div>
            )}
          </div>

          {!job && (
            <div className="control-block">
              <span className="control-label">3. Children’s first names (1 to 3 spoken in English)</span>
              <div className="name-grid">
                {nameFields.map((id, index) => {
                  const value = nameInputs[index] ?? '';
                  const invalid = !!value.trim() && !childFirstName(value);
                  const errId = `${id}-err`;
                  return (
                    <div className="name-field" key={id}>
                      <label htmlFor={id}>
                        {index === 0 ? 'Child 1 (required)' : `Child ${index + 1} (optional)`}
                      </label>
                      <input
                        id={id}
                        type="text"
                        autoComplete="off"
                        required={index === 0}
                        aria-required={index === 0}
                        maxLength={CHILD_NAME_LIMIT}
                        value={value}
                        disabled={busy || !!draft}
                        placeholder={index === 0 ? 'Maya' : index === 1 ? 'Liam' : 'Zoë'}
                        aria-describedby={invalid ? `${errId} santa-greeting-line` : 'santa-greeting-line'}
                        aria-invalid={invalid}
                        onChange={(event) => {
                          const next = event.target.value;
                          setNameInputs((prev) => prev.map((curr, slot) => (slot === index ? next : curr)));
                        }}
                      />
                      {invalid && (
                        <p id={errId} className="field-error" role="alert">
                          1–2 words of letters only, max {CHILD_NAME_LIMIT} chars.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <p id="santa-greeting-line" className="greeting-chip">
                <span className="greeting-tag">SPOKEN LINE</span>
                <span>
                  {firstNames
                    ? `“${santaGreeting(firstNames)}”`
                    : 'Enter 1–3 first names to preview Santa’s spoken English greeting.'}
                </span>
              </p>
            </div>
          )}

          <div className="spec-strip mono">
            <span>{tier.seconds}s MP4</span>
            <span>·</span>
            <span>Spoken English audio</span>
            <span>·</span>
            <span>{tier.credits} credits</span>
            <span>·</span>
            <span>No watermark</span>
          </div>

          {available ? (
            <>
              {job ? (
                <div className="notice-box notice-success" role="status">
                  <strong>Your Santa Cam video is underway.</strong>{' '}
                  <Link to="/dashboard" search={{ job }}>
                    Open dashboard to track & download →
                  </Link>
                </div>
              ) : !viewer && !session.isPending ? (
                <div className="inline-auth">
                  <p className="inline-auth-title">Sign in to generate your 8-second AI Santa video</p>
                  <p className="inline-auth-note">
                    Your photo preview and entered names stay right here while you sign in.
                  </p>
                  <EmailSignIn />
                </div>
              ) : (
                <>
                  {!draft && (
                    <label className="consent">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) => setConsent(event.target.checked)}
                      />
                      <span>
                        I have permission to use this empty room or porch photo and these first names. They
                        are sent to the video provider when I generate.
                      </span>
                    </label>
                  )}
                  <div className="studio-actions">
                    <button
                      type="button"
                      className="button button-lg"
                      disabled={busy || !viewer || !nameReady || (!draft && (!file || !consent))}
                      onClick={() => void generate()}
                    >
                      {busy
                        ? 'Starting Santa Cam video…'
                        : draft
                          ? 'Retry saved request'
                          : `Generate Santa Cam video (${tier.credits} credits)`}
                    </button>
                    {draft && (
                      <button
                        type="button"
                        className="button button-secondary"
                        disabled={busy}
                        onClick={() => saveDraft(null)}
                      >
                        Clear saved request
                      </button>
                    )}
                  </div>
                </>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                  {creditRelatedError && (
                    <>
                      {' '}
                      <Link to="/pricing" search={{ return: scene.path }}>
                        Get a one-time credit pack →
                      </Link>
                    </>
                  )}
                </p>
              )}
            </>
          ) : (
            <p className="notice-box">
              Free on-device preview mode: test your camera framing and spoken greeting line right here.
            </p>
          )}
        </div>

        <div className="viewfinder-column">
          <figure className="bezel">
            <div className="bezel-top mono">
              <span className="bezel-status">
                <span className={previewUrl ? 'dot-live' : 'dot-rec'} aria-hidden="true" />
                {previewUrl ? 'FREE FRAME PREVIEW' : 'VERIFIED AI SAMPLE'}
              </span>
              <span className="bezel-cam">{scene.camCode}</span>
            </div>

            <div className="bezel-screen">
              {previewUrl ? (
                <div className={`preview-stage look-${previewLook}`}>
                  <img
                    src={previewUrl}
                    alt="Free on-device Santa camera framing preview of your room"
                    onError={() => {
                      clearPhoto();
                      setPhotoError('This device could not read the selected image.');
                    }}
                  />
                  <div className="reticle reticle-tl" aria-hidden="true" />
                  <div className="reticle reticle-tr" aria-hidden="true" />
                  <div className="reticle reticle-bl" aria-hidden="true" />
                  <div className="reticle reticle-br" aria-hidden="true" />
                  <div className="preview-timestamp mono" aria-hidden="true">
                    DEC 24 · 23:58:14
                  </div>
                  <div className="preview-subtitle">{`“${greetingText}”`}</div>
                </div>
              ) : (
                <div className="sample-stage">
                  <video
                    key={activeSample.src}
                    src={activeSample.src}
                    poster={activeSample.poster}
                    width={activeSample.width}
                    height={activeSample.height}
                    controls
                    playsInline
                    preload="none"
                    aria-label={`${activeSample.title} — verified AI sample`}
                  >
                    <track
                      kind="captions"
                      src={activeSample.captions}
                      srcLang="en"
                      label="English captions"
                    />
                  </video>
                </div>
              )}
            </div>

            <figcaption className="bezel-footer">
              {previewUrl ? (
                <>
                  <div className="look-switcher">
                    {(
                      [
                        ['color', 'Evening Color'],
                        ['lowlight', 'Warm Low-Light'],
                        ['nightvision', 'Night-Cam IR'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={previewLook === id}
                        className={previewLook === id ? 'look-pill look-pill-active' : 'look-pill'}
                        onClick={() => setPreviewLook(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <p className="bezel-note">
                    Free on-device camera framing preview — nothing uploads until you generate.
                  </p>
                </>
              ) : (
                <>
                  <div className="bezel-sample-meta">
                    <strong>{activeSample.title}</strong>
                    <span className="mono">
                      {activeSample.seconds}s · {activeSample.width}×{activeSample.height} ·{' '}
                      {activeSample.fps} fps
                    </span>
                  </div>
                  <p className="bezel-note">
                    Unedited AI sample ({activeSample.captionLine}) ·{' '}
                    <Link to="/samples">View all 3 samples →</Link>
                  </p>
                </>
              )}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
