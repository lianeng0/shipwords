import { type AccountData, ApiError, postJson } from '@shipwords/core/react/account';
import { getRouteApi, Link } from '@tanstack/react-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { authClient } from '~/lib/auth';
import { track } from '~/lib/track';
import type { Effect } from './effect-draft';
import { openSignIn } from './sign-in';
import { clearDraft, type Intent, restoreDraft, saveDraft } from './studio-draft';

const root = getRouteApi('__root__');
export function useViewer() {
  return authClient(root.useLoaderData().googleClientId).useSession();
}

async function balanceFor(user: string) {
  const response = await fetch('/api/billing/me', { cache: 'no-store' });
  if (!response.ok) throw Error('Could not verify your balance. Please sign in again.');
  const account = (await response.json()) as AccountData;
  if (account.user.id !== user) throw Error('Account changed. Reload this page.');
  return account.balance.available;
}

export function useBalance(user?: string) {
  const [state, setState] = useState<{ user: string; value?: number }>();
  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const value = await balanceFor(user);
      setState({ user, value });
      return value;
    } catch {
      setState({ user });
    }
  }, [user]);
  useEffect(() => {
    const update = () => void refresh();
    update();
    window.addEventListener('focus', update);
    return () => window.removeEventListener('focus', update);
  }, [refresh]);
  return {
    balance: state?.user === user ? state?.value : undefined,
    failed: !!user && state?.user === user && state.value === undefined,
    refresh,
  };
}

export function useStudio<T>(effect: Effect, initial: T, slots = 1) {
  const { slug } = effect;
  const session = useViewer();
  const user = session.data?.user.id;
  const { balance, failed, refresh } = useBalance(user);
  const [fields, setFields] = useState(initial);
  const [photos, setPhotos] = useState<(File | null)[]>(() => Array(slots).fill(null));
  const [tierId, setTier] = useState(effect.tiers[0]!.id);
  const tier = effect.tiers.find((t) => t.id === tierId) ?? effect.tiers[0]!;
  const [consent, setConsent] = useState(false);
  const [preparing, setPreparing] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [intent, setIntent] = useState<Intent>();
  const [error, setError] = useState('');
  const [job, setJob] = useState('');
  const [restored, setRestored] = useState(false);
  const [fallback, setFallback] = useState(false);
  const lock = useRef(false);
  const owner = useRef<string | undefined>(undefined);
  const defaults = useRef(initial);
  const meta = { slug, tier: tier.id };
  const path = '/effects/' + slug;
  const pricing = '/pricing?return=' + encodeURIComponent(path);
  const reset = useCallback(() => {
    setPhotos(Array(slots).fill(null));
    setFields(defaults.current);
    setConsent(false);
    setIntent(undefined);
    setRestored(false);
    setFallback(false);
    setError('');
    setJob('');
    setTier(effect.tiers[0]!.id);
  }, [slots, effect.tiers]);
  useEffect(() => {
    if (session.isPending || owner.current === user) return;
    if (owner.current) reset();
    owner.current = user;
    if (!user) return;
    const draft = restoreDraft<T>(user, slug);
    if (!draft || draft.photos.length !== slots || !effect.tiers.some((t) => t.id === draft.tier)) return;
    setPhotos(draft.photos);
    setFields(draft.fields);
    setIntent(draft.intent);
    setTier(draft.tier);
    setRestored(true);
    setConsent(false);
    if (!draft.intent) clearDraft(user, slug);
    track('draft_restored', { slug, tier: draft.tier });
  }, [session.isPending, user, slug, slots, effect.tiers, reset]);

  function processing(index: number, pending: boolean) {
    setPreparing((old) =>
      pending ? [...old.filter((i) => i !== index), index] : old.filter((i) => i !== index),
    );
  }
  function pick(index: number, file: File | null) {
    setPhotos((old) => old.map((item, i) => (i === index ? file : item)));
    setConsent(false);
  }
  function discard() {
    if (user) clearDraft(user, slug);
    reset();
  }
  async function purchase() {
    if (!user || lock.current) return;
    lock.current = true;
    setBusy(true);
    track('insufficient_credits', meta);
    track('pricing_open', { ...meta, ui_location: 'studio' });
    try {
      await saveDraft(user, slug, { photos, fields, tier: tier.id, intent });
      if (owner.current === user) window.location.assign(pricing);
      else clearDraft(user, slug);
    } catch {
      setFallback(true);
      track('draft_storage_unavailable', meta);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function generate(payload: object) {
    if (!user || lock.current || !consent) return;
    lock.current = true;
    setBusy(true);
    setError('');
    track('generate_click', meta);
    let stage = 'balance';
    try {
      const current = await refresh();
      if (current === undefined) throw Error('Could not verify your balance. Refresh and try again.');
      if (owner.current !== user) return;
      let request = intent;
      // A retry can already have been charged. Replay its idempotency key before asking for a purchase.
      if (!request) {
        if (current < tier.credits) {
          track('insufficient_credits', meta);
          return;
        }
        stage = 'upload';
        const data = new FormData();
        if (slots > 1) {
          for (const file of photos) if (file) data.append('cast', file, 'cast.jpg');
          data.append('consent', 'yes');
        }
        const response = await fetch('/api/uploads', { method: 'POST', body: slots > 1 ? data : photos[0] });
        const result = (await response.json()) as { photoId?: string; error?: { message: string } };
        if (!response.ok || !result.photoId)
          throw Error(result.error?.message ?? 'Upload failed. Please retry.');
        if (owner.current !== user) return;
        request = { photoId: result.photoId, requestKey: crypto.randomUUID() };
        setIntent(request);
        try {
          await saveDraft(user, slug, { photos, fields, tier: tier.id, intent: request });
        } catch {
          /* Retry remains in memory. */
        }
      }
      if (owner.current !== user) return;
      stage = 'submit';
      const result = await postJson<{ jobId: string }>('/api/jobs', {
        ...payload,
        ...request,
        slug,
        tier: tier.id,
        consent,
      });
      clearDraft(user, slug);
      track('generate_started', meta);
      if (owner.current === user) {
        reset();
        setJob(result.jobId);
        void refresh();
      }
    } catch (e) {
      const low = e instanceof ApiError && e.status === 402;
      track(low ? 'insufficient_credits' : 'generate_failed', { ...meta, stage });
      if (owner.current === user) {
        setError(e instanceof Error ? e.message : 'Please retry.');
        void refresh();
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const low = balance !== undefined && balance < tier.credits;
  function controls(ready: boolean, payload: object, help: string) {
    const inputReady = ready || !!intent;
    const creditsReady = Boolean(user && (intent || (balance !== undefined && !low)));
    const creditsStepLabel = !user
      ? 'Sign in'
      : intent
        ? 'Saved request'
        : balance === undefined
          ? failed
            ? 'Balance unavailable'
            : 'Checking credits…'
          : low
            ? `Need ${tier.credits - balance} credits`
            : `${tier.credits} credits`;
    return (
      <>
        <ul className="studio-checklist" aria-label="Generation checklist">
          <li data-done={inputReady || undefined}>
            <span className="mono">{inputReady ? '✓' : '1'}</span> Photo & options
          </li>
          <li data-done={consent || undefined}>
            <span className="mono">{consent ? '✓' : '2'}</span> Permission
          </li>
          <li data-done={creditsReady || undefined}>
            <span className="mono">{creditsReady ? '✓' : '3'}</span> {creditsStepLabel}
          </li>
        </ul>
        <p className="studio-balance">
          <strong>{tier.credits} credits per video</strong>
          {user && (
            <>
              {' '}
              ·{' '}
              {balance !== undefined
                ? balance + ' available'
                : failed
                  ? 'Balance unavailable'
                  : 'Checking balance…'}{' '}
              <button type="button" className="link-button" disabled={busy} onClick={() => void refresh()}>
                Refresh
              </button>
            </>
          )}
        </p>
        {preparing.length > 0 && <p role="status">Preparing photos…</p>}
        {restored && (
          <p role="status">Draft restored. Review your choices and confirm permission before generating.</p>
        )}
        {intent && (
          <p>Your uploaded photos are saved for this request. Retry safely with the same settings.</p>
        )}
        {user && low && (
          <p>
            You need {tier.credits - balance} more credits. Keep this tab open. We’ll save your draft in this
            tab for up to 30 minutes when you buy credits.
          </p>
        )}
        <div className="task-actions">
          {!user ? (
            <button
              type="button"
              className="button"
              disabled={session.isPending}
              onClick={() => {
                track('sign_in_required', meta);
                openSignIn(undefined, slug);
              }}
            >
              Sign in to generate
            </button>
          ) : (
            <>
              {low &&
                (fallback ? (
                  <a className="button" href="/pricing" target="_blank" rel="noopener noreferrer">
                    Buy credits in a new tab ↗
                  </a>
                ) : (
                  <button
                    type="button"
                    className="button"
                    disabled={busy || !!preparing.length}
                    onClick={() => void purchase()}
                  >
                    Buy credits
                  </button>
                ))}
              {(!low || intent) && (
                <button
                  type="button"
                  className="button"
                  disabled={busy || !!preparing.length || !consent || (!intent && !ready)}
                  onClick={() => void generate(payload)}
                >
                  {busy ? 'Starting…' : intent ? 'Retry saved request' : 'Generate video'}
                </button>
              )}
            </>
          )}
          {(intent || restored) && (
            <button type="button" className="button button-secondary" disabled={busy} onClick={discard}>
              Clear draft
            </button>
          )}
        </div>
        {fallback && low && (
          <p role="status">
            Your browser couldn’t save this draft. Leave this page open and return here after checkout to
            refresh your balance.
          </p>
        )}
        {user && !low && ((!ready && !intent) || !consent) && (
          <p className="muted">{!ready && !intent ? help : 'Confirm permission to generate.'}</p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}{' '}
            <Link to="/dashboard" search={{ job: undefined }}>
              Check tasks
            </Link>
          </p>
        )}
      </>
    );
  }
  return {
    fields,
    setFields,
    photos,
    pick,
    processing,
    tier,
    setTier,
    consent,
    setConsent,
    busy,
    frozen: busy || !!intent,
    controls,
    job,
    reset,
  };
}

export function JobStarted({ job, reset }: { job: string; reset: () => void }) {
  return (
    <div role="status">
      <h2>Your video is in the works</h2>
      <div className="task-actions">
        <Link to="/dashboard" search={{ job }} className="button">
          View your task →
        </Link>
        <button type="button" className="button button-secondary" onClick={reset}>
          Start another
        </button>
      </div>
    </div>
  );
}
