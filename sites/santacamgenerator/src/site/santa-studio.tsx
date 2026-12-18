import { ApiError, postJson, useCheckout } from '@shipwords/core/react/account';
import { getRouteApi, Link } from '@tanstack/react-router';
import { useEffect, useId, useRef, useState } from 'react';
import { authClient } from '~/lib/auth';
import {
  clearLocalPendingPhoto,
  clearLocalStudioDraft,
  creditShortfall,
  editableRejection,
  formatMissingSteps,
  loadLocalPendingPhoto,
  loadLocalStudioDraft,
  missingGenerateSteps,
  notifyAccountRefresh,
  type PreviewLook,
  recommendedCreditPack,
  saveLocalPendingPhoto,
  saveLocalStudioDraft,
  studioReturnPath,
  useViewerAccount,
} from '~/lib/studio-state';
import { track } from '~/lib/track';
import site from '../../site.config';
import { EmailSignIn } from './email-sign-in';
import { SampleComparison } from './product-facts';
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
  PHOTO_MIN_SIDE,
  SANTA_SAMPLES,
  SANTA_SCENES,
  type SceneId,
  santaGreeting,
} from './santa-config';
import { formatMoney, perClipEstimate, STARTING_PRICE } from './seo';

function JobProgress({ job }: { job: string }) {
  const [status, setStatus] = useState('received');
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      if (controller.signal.aborted) return;
      if (!document.hidden) {
        try {
          const response = await fetch('/api/jobs', { signal: controller.signal });
          if (!response.ok) throw new Error();
          const { tasks } = (await response.json()) as {
            tasks: { id: string; status: string; deleted: boolean }[];
          };
          const task = tasks.find((item) => item.id === job);
          if (controller.signal.aborted) return;
          if (task) {
            setStatus(task.deleted ? 'removed' : task.status);
            if (task.deleted || ['failed', 'canceled', 'succeeded'].includes(task.status)) {
              notifyAccountRefresh();
              return;
            }
          }
        } catch {
          if (controller.signal.aborted) return;
          setStatus('offline');
        }
      }
      timer = setTimeout(check, 6000);
    }
    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [job]);
  if (status === 'removed') return <strong>Media removed. See your dashboard for details.</strong>;
  if (status === 'succeeded')
    return <strong>Your video is ready. Watch or download it from your dashboard.</strong>;
  if (status === 'failed' || status === 'canceled')
    return <strong>Generation {status}. Check your dashboard for the credit return.</strong>;
  return (
    <>
      <strong>
        {status === 'offline'
          ? 'Reconnecting to check progress…'
          : status === 'submitted'
            ? 'Generating your Santa video…'
            : status === 'queued'
              ? 'Your video is in the queue.'
              : 'Your request was received.'}
      </strong>
      <p>Progress updates automatically. You can leave this page. We’ll email you when the task finishes.</p>
    </>
  );
}

type RequestDraft = {
  needsTopUp?: boolean;
  photoId: string;
  requestKey: string;
  scene: SceneId;
  tier: string;
  firstNames: string[];
};

const nameFields = Array.from({ length: MAX_CHILD_NAMES }, (_, index) => `santa-name-${index + 1}`);
const root = getRouteApi('__root__');
const CREDIT_PACKS = site.products.filter((product) => product.kind === 'credits');
async function validatePhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (Math.min(image.naturalHeight, image.naturalWidth) < PHOTO_MIN_SIDE) {
      return `Choose a photo at least ${PHOTO_MIN_SIDE} pixels wide and high.`;
    }
    return '';
  } catch {
    return 'This photo could not be opened. Export it as a JPG or PNG and try again.';
  } finally {
    URL.revokeObjectURL(url);
  }
}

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
  checkout,
  test,
}: {
  initialScene?: SceneId;
  available: boolean;
  checkout: boolean;
  test?: boolean;
}) {
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const viewer = session.data?.user;
  const account = useViewerAccount(viewer?.id);
  const payment = useCheckout();

  const inputId = useId();
  const [sceneId, setSceneId] = useState<SceneId>(initialScene);
  const [file, setFile] = useState<File | null>(null);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLook, setPreviewLook] = useState<PreviewLook>('color');
  const [photoError, setPhotoError] = useState('');
  const [nameInputs, setNameInputs] = useState(() => nameFields.map(() => ''));
  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [consent, setConsent] = useState(false);
  const [resumed, setResumed] = useState(false);
  const [selectedPackId, setSelectedPackId] = useState(
    () => recommendedCreditPack(CREDIT_PACKS, DEFAULT_TIER.credits)?.id ?? CREDIT_PACKS[0]?.id ?? '',
  );
  const [checkingPhoto, setCheckingPhoto] = useState(false);
  const selectionId = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const inFlight = useRef(false);
  const [localRestored, setLocalRestored] = useState(false);

  const scene = findScene(sceneId) ?? DEFAULT_SCENE;
  const activeSample = SANTA_SAMPLES.find((sample) => sample.sceneId === sceneId) ?? SANTA_SAMPLES[0]!;
  const tier = DEFAULT_TIER;
  const storageKey = `santacamgenerator:${sceneId}:${viewer?.id ?? ''}`;
  const firstNames =
    draft?.firstNames ??
    (nameInputs[0]?.trim() ? childFirstNames(nameInputs.filter((name) => name.trim())) : null);
  const validNames = nameInputs.map(childFirstName).filter((name): name is string => name !== null);
  const previewNames = firstNames ?? (validNames.length ? validNames : null);
  const nameReady = !!firstNames;

  const availableCredits = account.data?.balance.available;
  const hasBalance = availableCredits !== undefined;
  const shortfall = hasBalance ? creditShortfall(availableCredits, tier.credits) : 0;
  // An earlier POST may already have spent the balance. Retry its original key first.
  const needsCredits = hasBalance && shortfall > 0 && (!draft || draft.needsTopUp === true);
  const hasEnoughCredits = hasBalance && shortfall === 0;
  const selectedPack =
    CREDIT_PACKS.find((pack) => pack.id === selectedPackId) ??
    recommendedCreditPack(CREDIT_PACKS, shortfall || tier.credits) ??
    CREDIT_PACKS[0];
  const currentReturnPath = studioReturnPath(
    typeof window !== 'undefined' ? window.location.pathname : scene.path,
    scene.path,
  );

  useEffect(() => {
    setSceneId(initialScene);
  }, [initialScene]);

  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // Restore on-device draft (names, camera look, consent, and locally stored room photo) after checkout or reload.
  useEffect(() => {
    let active = true;
    const url = new URL(window.location.href);
    const isResume = url.searchParams.has('resume');
    if (isResume) {
      setResumed(true);
      url.searchParams.delete('resume');
      window.history.replaceState(window.history.state, '', url);
    }

    const saved = loadLocalStudioDraft();
    if (saved) {
      if (saved.nameInputs.some((value) => value.trim())) {
        setNameInputs(nameFields.map((_, index) => saved.nameInputs[index] ?? ''));
      }
      setPreviewLook(saved.previewLook);
      const savedScene = findScene(saved.sceneId);
      if (savedScene && (isResume || window.location.pathname === '/')) {
        setSceneId(savedScene.id);
      }
    }

    async function restorePhoto() {
      if (saved?.draftId) {
        const restoredFile = await loadLocalPendingPhoto(saved.draftId);
        const problem = restoredFile ? await validatePhoto(restoredFile) : null;
        if (!active) return;
        if (restoredFile && !problem) {
          setDraftId(saved.draftId);
          setFile(restoredFile);
          setPreviewUrl(URL.createObjectURL(restoredFile));
          setConsent(saved.consent);
        } else {
          setPhotoError(
            'Your saved photo could not be restored. Choose your photo again and confirm permission.',
          );
          if (problem) void clearLocalPendingPhoto(saved.draftId);
        }
      } else if (saved?.consent) {
        setPhotoError('Choose your photo again and confirm permission.');
      }
      if (active) setLocalRestored(true);
    }
    void restorePhoto();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!localRestored) return;
    if (nameInputs.some((value) => value.trim()) || consent || file) {
      saveLocalStudioDraft({ draftId, sceneId, nameInputs, previewLook, consent });
    } else {
      clearLocalStudioDraft();
    }
  }, [localRestored, draftId, sceneId, nameInputs, previewLook, consent, file]);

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
    if (!localRestored || busy || !selection?.length) return;
    // Invalidate earlier async checks, but keep the current photo until its replacement passes.
    const token = ++selectionId.current;
    setCheckingPhoto(false);
    setPhotoError('');
    const chosen = selection.item(0);
    if (!chosen || selection.length !== 1 || !(PHOTO_FORMATS as readonly string[]).includes(chosen.type)) {
      setPhotoError(
        chosen && /heic|heif/i.test(chosen.type + chosen.name)
          ? 'For iPhone HEIC photos, export a JPEG in Files or choose a screenshot of the empty room.'
          : 'Choose one JPG, PNG, or WebP photo.',
      );
      return;
    }
    if (chosen.size === 0 || chosen.size > PHOTO_MAX_BYTES) {
      setPhotoError('Choose a nonempty photo up to 10 MB.');
      return;
    }
    setCheckingPhoto(true);
    const problem = await validatePhoto(chosen);
    if (selectionId.current !== token) return;
    if (problem) {
      setCheckingPhoto(false);
      setPhotoError(problem);
      return;
    }
    const sanitized = await stripImageMetadata(chosen);
    if (selectionId.current !== token) return;
    setCheckingPhoto(false);
    // A new selection must never inherit the identifier (or permission) of an older photo.
    const nextDraftId = crypto.randomUUID();
    setDraftId(nextDraftId);
    setConsent(false);
    setPreviewUrl(URL.createObjectURL(sanitized));
    setFile(sanitized);
    setPhotoError('');
    void saveLocalPendingPhoto(nextDraftId, sanitized);
    track('preview_photo_selected', { scene: sceneId });
  }

  function clearPhoto() {
    selectionId.current++;
    setCheckingPhoto(false);
    setConsent(false);
    setDraftId(null);
    setPreviewUrl(null);
    setFile(null);
    setPhotoError('');
    if (draftId) void clearLocalPendingPhoto(draftId);
  }

  async function startCheckout(productId: string) {
    if (!localRestored) return;
    saveLocalStudioDraft({ draftId, sceneId, nameInputs, previewLook, consent });
    if (draftId && file) await saveLocalPendingPhoto(draftId, file);
    track('checkout_start', { productId, ui_location: 'studio', scene: sceneId });
    await payment.checkout(productId, currentReturnPath);
  }

  async function generate() {
    if (
      !localRestored ||
      job ||
      checkingPhoto ||
      !viewer ||
      !nameReady ||
      inFlight.current ||
      (!draft && (!file || !consent))
    )
      return;
    track('generate_click', { scene: sceneId, tier: tier.id });
    inFlight.current = true;
    setBusy(true);
    setError('');
    let intent = draft;
    try {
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
      if (intent.needsTopUp) {
        intent = { ...intent, needsTopUp: false };
        saveDraft(intent);
      }
      const result = await postJson<{ jobId: string }>('/api/jobs', {
        photoId: intent.photoId,
        requestKey: intent.requestKey,
        scene: intent.scene,
        tier: intent.tier,
        firstNames: intent.firstNames,
      });
      saveDraft(null);
      clearLocalStudioDraft();
      clearPhoto();
      setPreviewLook('color');
      setNameInputs(nameFields.map(() => ''));
      setConsent(false);
      setResumed(false);
      notifyAccountRefresh();
      track('generate_started', { scene: intent.scene, tier: intent.tier });
      setJob(result.jobId);
    } catch (caught) {
      track('generate_failed', { scene: sceneId, stage: intent ? 'submission' : 'upload' });
      const message = caught instanceof Error ? caught.message : 'Could not start your Santa Cam video.';
      if (intent && caught instanceof ApiError && caught.code === 'insufficient_credits') {
        saveDraft({ ...intent, needsTopUp: true });
      }
      if (caught instanceof ApiError && editableRejection(caught.code)) {
        saveDraft(null);
        setConsent(false);
        if (caught.code !== 'invalid_first_name') clearPhoto();
      }
      setError(message);
      if ((caught instanceof ApiError && caught.code === 'insufficient_credits') || /credit/i.test(message)) {
        notifyAccountRefresh();
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const creditRelatedError = /credit/i.test(error);
  const greetingText = previewNames ? santaGreeting(previewNames) : '';
  const missingSteps = missingGenerateSteps({
    hasPhoto: Boolean(file),
    hasDraft: Boolean(draft),
    nameReady,
    consent,
  });
  const canGenerate = Boolean(
    localRestored && viewer && !busy && !checkingPhoto && missingSteps.length === 0,
  );
  const clipsReady = hasEnoughCredits ? Math.floor(availableCredits / tier.credits) : 0;

  return (
    <section className="studio-shell" id="generator" aria-label="Santa Caught on Camera Generator">
      {test && <p className="test-banner">Local test mode · Mock upstream enabled</p>}
      {!checkout && (
        <p className="notice-box">
          Preview your photo and greeting text for free. Generating a video requires {tier.credits} existing
          credits. New purchases are currently unavailable.
        </p>
      )}
      <div className="studio-grid">
        <div className="studio-controls">
          {!job && (
            <>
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
                    Your uploaded photo is saved and ready to retry. Clear the saved request below if you want
                    to pick a different photo or names.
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
                          {checkingPhoto ? 'Checking photo…' : file ? file.name : scene.photoLabel}
                        </label>
                        <p id={`${inputId}-help`} className="dropzone-help">
                          JPG, PNG, or WebP up to 10 MB · Minimum {PHOTO_MIN_SIDE} × {PHOTO_MIN_SIDE} · Empty
                          room or porch only
                        </p>
                      </div>
                      {file && (
                        <button type="button" className="text-action" disabled={busy} onClick={clearPhoto}>
                          Remove
                        </button>
                      )}
                    </div>
                    <span className="pick-photo" aria-hidden="true">
                      {file ? 'Change photo' : 'Choose photo'}
                    </span>
                    <input
                      id={inputId}
                      type="file"
                      accept={PHOTO_FORMATS.join(',')}
                      disabled={busy || !localRestored}
                      aria-describedby={`${inputId}-help`}
                      onChange={(event) => {
                        void pickPhoto(event.currentTarget.files);
                        event.currentTarget.value = '';
                      }}
                    />
                    {photoError && (
                      <p className="error" role="alert">
                        {photoError}
                        {file && ' Your previous photo is still selected.'}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <a className="preview-jump" href="#camera-preview">
                {previewUrl ? 'Check my photo framing' : 'Watch this camera sample'}
              </a>
              <div className="control-block">
                <span className="control-label">3. Children’s first names (1 to 3 spoken in English)</span>
                <div className="name-grid">
                  {nameFields.map((id, index) => {
                    const value = nameInputs[index] ?? '';
                    const missingFirst =
                      index === 0 && !value.trim() && nameInputs.some((name) => name.trim());
                    const invalid = missingFirst || (!!value.trim() && !childFirstName(value));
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
                          disabled={busy || !!draft || !localRestored}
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
                            {missingFirst
                              ? 'Enter the first name in Child 1.'
                              : `1–2 words of letters only, max ${CHILD_NAME_LIMIT} chars.`}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p id="santa-greeting-line" className="greeting-chip">
                  <span className="greeting-tag">SPOKEN LINE</span>
                  <span>
                    {previewNames
                      ? `“${greetingText}”${firstNames ? '' : ' (preview only, check the highlighted fields)'}`
                      : 'Enter 1–3 first names to preview Santa’s spoken English greeting.'}
                  </span>
                </p>
              </div>
            </>
          )}

          <div className="spec-strip mono">
            <span>{tier.seconds}s MP4</span>
            <span>·</span>
            <span>Spoken English audio</span>
            <span>·</span>
            <span>
              {tier.credits} credits{checkout && STARTING_PRICE ? ` (from ${STARTING_PRICE})` : ''}
            </span>
            <span>·</span>
            <span>No watermark</span>
          </div>

          {available ? (
            <>
              {job ? (
                <div className="notice-box notice-success" role="status">
                  <JobProgress job={job} />
                  <div className="studio-actions">
                    <Link className="button" to="/dashboard" search={{ job }}>
                      Track progress & watch →
                    </Link>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        setJob('');
                        setSceneId(initialScene);
                        setError('');
                        document.getElementById('generator')?.scrollIntoView({ block: 'start' });
                      }}
                    >
                      Create another video
                    </button>
                  </div>
                </div>
              ) : !viewer && !session.isPending ? (
                <div className="inline-auth">
                  <p className="inline-auth-title">
                    Sign in to {checkout && STARTING_PRICE ? `get credits (from ${STARTING_PRICE}) & ` : ''}
                    generate your {tier.seconds}-second AI Santa video
                  </p>
                  <p className="inline-auth-note">
                    One-time credit packs with no subscription. Your photo preview and entered names stay
                    right here while you sign in.
                  </p>
                  <EmailSignIn />
                </div>
              ) : (
                <>
                  {resumed && hasEnoughCredits && (
                    <div className="notice-box notice-success" role="status">
                      <strong>Credits ready ({availableCredits} available).</strong>{' '}
                      {file || draft
                        ? 'Your room photo and child names are loaded — review permission and generate below.'
                        : nameReady
                          ? 'Your child names are saved — choose your room photo in Step 2 to generate.'
                          : 'Choose your room photo and enter 1–3 names above to generate.'}
                    </div>
                  )}

                  {needsCredits ? (
                    <div className="credit-checkout-card" aria-live="polite">
                      <div className="credit-checkout-head">
                        <span className="balance-pill balance-pill-low">
                          Balance: {availableCredits} credits
                        </span>
                        <span className="credit-checkout-need mono">
                          {shortfall} more needed · {tier.credits} per clip
                        </span>
                      </div>

                      {checkout && selectedPack ? (
                        <>
                          <p className="credit-checkout-title">Choose a one-time credit pack to generate</p>
                          <p className="credit-checkout-note">
                            {file || draft || nameReady
                              ? 'Your room photo preview and entered names stay saved on this device while you check out.'
                              : 'One-time purchase with no subscription. Credits never expire and failed renders refund automatically.'}
                          </p>
                          <div className="pack-picker">
                            {CREDIT_PACKS.map((pack, index) => {
                              const selected = pack.id === selectedPack.id;
                              const clips = Math.floor(pack.credits / tier.credits);
                              return (
                                <button
                                  key={pack.id}
                                  type="button"
                                  aria-pressed={selected}
                                  disabled={!!payment.pending}
                                  className={selected ? 'pack-option pack-option-selected' : 'pack-option'}
                                  onClick={() => setSelectedPackId(pack.id)}
                                >
                                  <span className="pack-option-top">
                                    <strong>{pack.name.split(' · ')[0]}</strong>
                                    {index === 1 && <span className="pack-option-tag">Most popular</span>}
                                  </span>
                                  <span className="pack-option-price">
                                    {formatMoney(pack.price.amount, pack.price.currency)}
                                  </span>
                                  <span className="pack-option-meta mono">
                                    {pack.credits} credits · {clips} {clips === 1 ? 'clip' : 'clips'} ·{' '}
                                    {perClipEstimate(tier.credits, pack)}
                                  </span>
                                  {clips > 1 && (
                                    <span className="pack-option-meta">1 free remake via support</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <div className="studio-actions">
                            <button
                              type="button"
                              className="button button-lg"
                              disabled={!!payment.pending || checkingPhoto || !localRestored}
                              onClick={() => void startCheckout(selectedPack.id)}
                            >
                              {payment.pending
                                ? 'Redirecting to Stripe…'
                                : `Buy ${selectedPack.credits} credits — ${formatMoney(selectedPack.price.amount, selectedPack.price.currency)} →`}
                            </button>
                            {draft && (
                              <button
                                type="button"
                                className="button button-secondary"
                                disabled={!!payment.pending}
                                onClick={() => saveDraft(null)}
                              >
                                Clear saved request
                              </button>
                            )}
                          </div>
                          {payment.error && (
                            <p className="error" role="alert">
                              {payment.error}
                            </p>
                          )}
                          <p className="credit-checkout-foot">
                            One-time Stripe checkout · No subscription · Auto-refund on failed renders ·{' '}
                            <Link to="/pricing" search={{ return: currentReturnPath }}>
                              Compare packs & FAQ
                            </Link>
                          </p>
                        </>
                      ) : (
                        <p className="credit-checkout-note">
                          Generating a video requires {tier.credits} credits. New credit purchases are
                          currently unavailable.
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="studio-balance-bar">
                        {hasEnoughCredits ? (
                          <>
                            <div className="studio-balance-info">
                              <span className="balance-pill">Available: {availableCredits} credits</span>
                              <span className="muted">
                                {clipsReady} {clipsReady === 1 ? 'video' : 'videos'} ready
                              </span>
                            </div>
                            {checkout && (
                              <Link
                                to="/pricing"
                                search={{ return: currentReturnPath }}
                                className="studio-balance-link"
                              >
                                Buy more credits
                              </Link>
                            )}
                          </>
                        ) : (
                          <span className="muted">
                            {draft
                              ? 'Retry the saved request to check its status before buying more credits.'
                              : 'Checking your credit balance…'}
                          </span>
                        )}
                      </div>

                      {!draft && (
                        <label className="consent">
                          <input
                            type="checkbox"
                            checked={consent}
                            disabled={!localRestored}
                            onChange={(event) => setConsent(event.target.checked)}
                          />
                          <span>
                            I have permission to use this empty room or porch photo and these first names.
                            They are sent to the video provider when I generate.
                          </span>
                        </label>
                      )}
                      <div className="studio-actions">
                        <button
                          type="button"
                          className="button button-lg"
                          disabled={!canGenerate || (!hasBalance && account.loading)}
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
                      {!busy && missingSteps.length > 0 && (
                        <p className="generate-hint" role="status">
                          {formatMissingSteps(missingSteps)}
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
              {error && !needsCredits && (
                <p className="error" role="alert">
                  {error}
                  {creditRelatedError && checkout && (
                    <>
                      {' '}
                      <Link to="/pricing" search={{ return: currentReturnPath }}>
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

        <div className="viewfinder-column" id="camera-preview">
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
                  {greetingText && <div className="preview-subtitle">{`“${greetingText}”`}</div>}
                </div>
              ) : (
                <div className="sample-stage">
                  <video
                    key={activeSample.src}
                    onPlay={() =>
                      track('sample_play', { scene: activeSample.sceneId, ui_location: 'studio' })
                    }
                    src={activeSample.src}
                    poster={activeSample.previewPoster.src}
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
                    Filters and camera overlays only change this preview. They won’t be applied to your video.
                    Nothing uploads until you generate.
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
          {!previewUrl && (
            <details className="studio-comparison">
              <summary>Compare the opening frame with Santa’s visit</summary>
              <SampleComparison sample={activeSample} />
              <Link to="/samples/$scene" params={{ scene: activeSample.sceneId }}>
                Watch this sample with captions
              </Link>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
