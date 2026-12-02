import { postJson } from '@shipwords/core/react/account';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { auth } from '~/lib/auth';
import type { Effect } from './effect-draft';
import { EmailSignIn } from './email-sign-in';
import { PhotoPreview } from './photo-preview';

type RequestDraft = { photoId: string; requestKey: string; tier: string };

export function EffectTool({ effect, available }: { effect: Effect; available: boolean }) {
  const session = auth.useSession();
  const viewer = session.data?.user;
  const [file, setFile] = useState<File | null>(null);
  const [tierId, setTierId] = useState(effect.tiers[0]?.id ?? '');
  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const inFlight = useRef(false);
  const storageKey = `gemello:${effect.slug}:${viewer?.id ?? ''}`;
  const tier = effect.tiers.find((item) => item.id === tierId);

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
    if (!viewer || !tier || inFlight.current || (!draft && (!file || !consent))) return;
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
        intent = { photoId: result.photoId, requestKey: crypto.randomUUID(), tier: tier.id };
        save(intent);
      }
      if (!intent) return;
      const result = await postJson<{ jobId: string }>('/api/jobs', { ...intent, slug: effect.slug });
      save(null);
      setJob(result.jobId);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not start the video.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <PhotoPreview onPhoto={setFile} disabled={busy} />
      {tier && (
        <p>
          {tier.seconds} seconds · {tier.credits} credits · 720 × 1280 MP4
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
            <p role="status">
              <Link to="/dashboard" search={{ job }}>
                View your task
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
                  I have permission to use this photo, including parent or guardian permission for a child’s
                  photo.
                </label>
              )}
              <button
                type="button"
                className="button"
                disabled={busy || !viewer || (!draft && (!file || !consent))}
                onClick={() => void generate()}
              >
                {busy ? 'Starting video…' : draft ? 'Retry saved request' : 'Generate video'}
              </button>
              {draft && (
                <button type="button" disabled={busy} onClick={() => save(null)}>
                  Clear saved request
                </button>
              )}
            </>
          )}
          {error && (
            <p role="alert">
              {error} <Link to="/pricing">View credit packs</Link>
            </p>
          )}
        </>
      ) : (
        <p>Video generation will open when this effect is ready.</p>
      )}
    </>
  );
}
