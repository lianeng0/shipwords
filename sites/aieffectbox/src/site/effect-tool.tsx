import { postJson } from '@shipwords/core/react/account';
import { getRouteApi, Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { authClient } from '~/lib/auth';
import { track } from '~/lib/track';
import {
  CHILD_NAME_LIMIT,
  childFirstName,
  childFirstNames,
  type Effect,
  MAX_CHILD_NAMES,
  santaGreeting,
} from './effect-draft';
import { EmailSignIn } from './email-sign-in';
import { PhotoPreview } from './photo-preview';

type RequestDraft = { photoId: string; requestKey: string; tier: string; firstNames?: string[] };
const nameFields = Array.from({ length: MAX_CHILD_NAMES }, (_, index) => `santa-first-name-${index + 1}`);
const root = getRouteApi('__root__');

export function EffectTool({ effect, available }: { effect: Effect; available: boolean }) {
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const viewer = session.data?.user;
  const [file, setFile] = useState<File | null>(null);
  const [nameInputs, setNameInputs] = useState(() => nameFields.map(() => ''));
  const [tierId, setTierId] = useState(effect.tiers[0]?.id ?? '');
  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const inFlight = useRef(false);
  const storageKey = `aieffectbox:${effect.slug}:${viewer?.id ?? ''}`;
  const tier = effect.tiers.find((item) => item.id === tierId);
  const firstNames = draft?.firstNames ?? childFirstNames(nameInputs.filter((name) => name.trim()));
  const nameReady = !effect.namedGreeting || !!firstNames;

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
        setTierId(value.tier);
        if (value.firstNames?.length) {
          setNameInputs(nameFields.map((_, index) => value.firstNames?.[index] ?? ''));
        }
      }
    } catch {
      // A browser may restrict session storage.
    }
  }, [storageKey, viewer?.id]);

  function save(value: RequestDraft | null) {
    setDraft(value);
    try {
      if (value) sessionStorage.setItem(storageKey, JSON.stringify(value));
      else sessionStorage.removeItem(storageKey);
    } catch {
      // In-memory retry still preserves the request key.
    }
  }

  async function generate() {
    if (!viewer || !tier || !nameReady || inFlight.current || (!draft && (!file || !consent))) return;
    track('generate_click', { slug: effect.slug, tier: tier.id });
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
          tier: tier.id,
          ...(effect.namedGreeting && firstNames ? { firstNames } : {}),
        };
        save(intent);
      }
      if (!intent) return;
      const result = await postJson<{ jobId: string }>('/api/jobs', {
        photoId: intent.photoId,
        requestKey: intent.requestKey,
        tier: intent.tier,
        slug: effect.slug,
        ...(effect.namedGreeting && { firstNames: intent.firstNames ?? firstNames }),
      });
      save(null);
      setNameInputs(nameFields.map(() => ''));
      track('generate_started', { slug: effect.slug, tier: intent.tier });
      setJob(result.jobId);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not start the video.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const creditRelatedError = /credit/i.test(error);

  return (
    <>
      {draft ? (
        <p className="preview-notice">
          Your uploaded photo is saved and ready to retry. Clear the saved request below if you want to choose
          a different photo or names.
        </p>
      ) : (
        <PhotoPreview {...effect.photoInput} onPhoto={setFile} disabled={busy} />
      )}
      {effect.namedGreeting && !job && (
        <div className="santa-greeting">
          {nameFields.map((id, index) => {
            const value = nameInputs[index] ?? '';
            const invalid = !!value.trim() && !childFirstName(value);
            const errId = `${id}-err`;
            return (
              <div className="santa-name-field" key={id}>
                <label htmlFor={id}>
                  {index === 0
                    ? 'Child’s first name (required)'
                    : `Child ${index + 1}’s first name (optional)`}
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
                  placeholder={index === 0 ? 'e.g. Maya' : index === 1 ? 'e.g. Liam' : 'e.g. Zoë'}
                  aria-describedby={invalid ? `${errId} santa-name-help` : 'santa-name-help'}
                  aria-invalid={invalid}
                  onChange={(event) => {
                    const name = event.target.value;
                    setNameInputs((names) => names.map((current, slot) => (slot === index ? name : current)));
                  }}
                />
                {invalid && (
                  <p id={errId} className="field-error" role="alert">
                    Use 1–2 words of letters only, up to {CHILD_NAME_LIMIT} characters.
                  </p>
                )}
              </div>
            );
          })}
          <p id="santa-name-help" className="greeting-preview">
            {firstNames
              ? `Santa’s line: “${santaGreeting(firstNames)}”`
              : 'Enter up to three first names (1–2 words each). Santa’s greeting is spoken in English.'}
          </p>
        </div>
      )}
      {tier && (
        <p className="spec-bar">
          <span>{tier.seconds} seconds</span>
          <span>·</span>
          <span>{tier.credits} credits</span>
          <span>·</span>
          <span>{effect.namedGreeting ? 'Spoken English audio' : '720 × 1280 MP4'}</span>
        </p>
      )}
      {effect.tiers.length > 1 && (
        <label>
          Video option
          <select
            disabled={busy || !!draft}
            value={tierId}
            onChange={(event) => setTierId(event.target.value)}
          >
            {effect.tiers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {available ? (
        <>
          {job ? (
            <p className="preview-notice" role="status">
              Your video task has started.{' '}
              <Link to="/dashboard" search={{ job }}>
                View your task →
              </Link>
            </p>
          ) : !viewer && !session.isPending ? (
            <EmailSignIn />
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
                    {effect.namedGreeting
                      ? 'I have permission to use this room photo and these first names. They are sent to the video provider when I generate.'
                      : 'I have permission to use this photo, including parent or guardian permission for a child’s photo.'}
                  </span>
                </label>
              )}
              <div className="task-actions">
                <button
                  type="button"
                  className="button"
                  disabled={busy || !viewer || !nameReady || (!draft && (!file || !consent))}
                  onClick={() => void generate()}
                >
                  {busy ? 'Starting video…' : draft ? 'Retry saved request' : 'Generate video'}
                </button>
                {draft && (
                  <button
                    type="button"
                    className="button button-secondary"
                    disabled={busy}
                    onClick={() => save(null)}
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
                  <Link to="/pricing" search={{ return: `/effects/${effect.slug}` }}>
                    View credit packs
                  </Link>
                </>
              )}
            </p>
          )}
        </>
      ) : (
        <p className="preview-notice">
          {effect.namedGreeting
            ? 'Preview mode: check your room photo and spoken greeting line on this device. Video generation opens once verified samples are published.'
            : 'Preview mode: check your portrait framing on this device. Video generation opens once verified samples are published.'}
        </p>
      )}
    </>
  );
}
