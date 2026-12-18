import type { AccountData } from '@shipwords/core/react/account';
import type { CreditPackProduct as CreditPack } from '@shipwords/core/site';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export type PreviewLook = 'color' | 'lowlight' | 'nightvision';

export interface LocalStudioDraft {
  draftId: string | null;
  sceneId: string;
  nameInputs: string[];
  previewLook: PreviewLook;
  consent: boolean;
  savedAt: number;
}

const DRAFT_KEY = 'santacamgenerator:studio-form:v1';
const PHOTO_DB = 'santacamgenerator-local-preview';
const PHOTO_STORE = 'photos';
const PHOTO_KEY = 'pending-room-photo';
const LOCAL_DRAFT_TTL_MS = 2 * 60 * 60 * 1000;

// A lost response may hide an accepted job. Only discard definite input rejections.
export function editableRejection(code?: string) {
  return code === 'invalid_first_name' || code === 'photo_expired' || code === 'photo_already_used';
}

export function creditShortfall(available: number, required: number): number {
  return Math.max(0, required - Math.max(0, available));
}

/** Pick the lowest-friction one-time pack that covers the shortfall (or the smallest pack if none covers it). */
export function recommendedCreditPack(
  packs: readonly CreditPack[],
  shortfall: number,
): CreditPack | undefined {
  if (packs.length === 0) return undefined;
  const sorted = [...packs].sort((a, b) => a.credits - b.credits);
  return sorted.find((pack) => pack.credits >= Math.max(1, shortfall)) ?? sorted[sorted.length - 1];
}

/** Build a safe same-origin return path back to the current generator page after Stripe checkout. */
export function studioReturnPath(pathname: string, fallbackPath: string): string {
  const base = pathname?.startsWith('/') && !pathname.startsWith('//') ? pathname : fallbackPath;
  const clean = base.split('?')[0]?.split('#')[0] || fallbackPath;
  return `${clean}?resume=1#generator`;
}

export interface StudioReadinessInput {
  hasPhoto: boolean;
  hasDraft: boolean;
  nameReady: boolean;
  consent: boolean;
}

/** Returns concrete missing steps so a disabled Generate button is never unexplained. */
export function missingGenerateSteps(input: StudioReadinessInput): string[] {
  const missing: string[] = [];
  if (!input.hasDraft && !input.hasPhoto) missing.push('choose a room or porch photo (Step 2)');
  if (!input.nameReady) missing.push('enter at least one child’s first name (Step 3)');
  if (!input.hasDraft && !input.consent) missing.push('check the permission box above');
  return missing;
}

export function formatMissingSteps(steps: readonly string[]): string {
  if (steps.length === 0) return '';
  if (steps.length === 1) return `To generate, ${steps[0]}.`;
  if (steps.length === 2) return `To generate, ${steps[0]} and ${steps[1]}.`;
  return `To generate, ${steps.slice(0, -1).join(', ')}, and ${steps[steps.length - 1]}.`;
}

export function saveLocalStudioDraft(draft: Omit<LocalStudioDraft, 'savedAt'>): void {
  try {
    const payload: LocalStudioDraft = { ...draft, savedAt: Date.now() };
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage restrictions.
  }
}

export function loadLocalStudioDraft(): LocalStudioDraft | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalStudioDraft>;
    if (typeof parsed.savedAt !== 'number' || Date.now() - parsed.savedAt > LOCAL_DRAFT_TTL_MS) {
      sessionStorage.removeItem(DRAFT_KEY);
      return null;
    }
    if (typeof parsed.sceneId !== 'string' || !Array.isArray(parsed.nameInputs)) return null;
    const previewLook: PreviewLook =
      parsed.previewLook === 'lowlight' || parsed.previewLook === 'nightvision'
        ? parsed.previewLook
        : 'color';
    return {
      draftId: typeof parsed.draftId === 'string' && parsed.draftId ? parsed.draftId : null,
      sceneId: parsed.sceneId,
      nameInputs: parsed.nameInputs.filter((value): value is string => typeof value === 'string'),
      previewLook,
      consent: Boolean(parsed.consent),
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function clearLocalStudioDraft(): void {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

function openPhotoDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(PHOTO_DB, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          db.createObjectStore(PHOTO_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Keeps the chosen photo strictly on-device across Stripe checkout redirect; never uploads. */
export async function saveLocalPendingPhoto(draftId: string, file: File): Promise<void> {
  const db = await openPhotoDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put({ draftId, file, savedAt: Date.now() }, PHOTO_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

type PendingPhoto = { draftId?: unknown; file?: unknown; savedAt?: unknown };

export async function loadLocalPendingPhoto(draftId: string): Promise<File | null> {
  const db = await openPhotoDb();
  if (!db) return null;
  const record = await new Promise<PendingPhoto | null>((resolve) => {
    try {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const request = tx.objectStore(PHOTO_STORE).get(PHOTO_KEY);
      request.onsuccess = () => resolve((request.result as PendingPhoto | undefined) ?? null);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  db.close();
  if (record?.draftId !== draftId) return null;
  if (
    !record ||
    !(record.file instanceof Blob) ||
    typeof record.savedAt !== 'number' ||
    Date.now() - record.savedAt > LOCAL_DRAFT_TTL_MS
  ) {
    void clearLocalPendingPhoto(draftId);
    return null;
  }
  if (record.file instanceof File) return record.file;
  return new File([record.file], 'room-photo.jpg', { type: record.file.type || 'image/jpeg' });
}

export async function clearLocalPendingPhoto(draftId: string): Promise<void> {
  const db = await openPhotoDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE);
      const request = store.get(PHOTO_KEY);
      request.onsuccess = () => {
        if ((request.result as PendingPhoto | undefined)?.draftId === draftId) {
          store.delete(PHOTO_KEY);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
  db.close();
}

const ACCOUNT_REFRESH_EVENT = 'santacamgenerator:account-refresh';

export function notifyAccountRefresh(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ACCOUNT_REFRESH_EVENT));
  }
}

/**
 * Fetches /api/billing/me only when a signed-in viewerId is present, avoiding 401 noise for guests,
 * and automatically refreshes when signing in/out or returning to the tab after payment.
 */
export function useAccountSource(viewerId: string | undefined) {
  const request = useRef<AbortController | null>(null);
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(Boolean(viewerId));

  const refresh = useCallback(async () => {
    request.current?.abort();
    if (!viewerId) {
      setData(null);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    try {
      const response = await fetch('/api/billing/me', { signal: controller.signal });
      const next = response.ok ? ((await response.json()) as AccountData) : null;
      if (!controller.signal.aborted) setData(next?.user.id === viewerId ? next : null);
    } catch {
      // Keep previous balance snapshot on transient network hiccups.
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [viewerId]);

  useEffect(() => {
    setData(null);
    void refresh();
    return () => request.current?.abort();
  }, [refresh]);

  useEffect(() => {
    if (!viewerId) return;
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    const onRefresh = () => {
      void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(ACCOUNT_REFRESH_EVENT, onRefresh);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener(ACCOUNT_REFRESH_EVENT, onRefresh);
    };
  }, [viewerId, refresh]);

  return {
    data: viewerId && data?.user.id === viewerId ? data : null,
    loading: viewerId ? loading : false,
    refresh,
  };
}

export const ViewerAccountContext = createContext<ReturnType<typeof useAccountSource> | null>(null);

export function useViewerAccount(viewerId: string | undefined) {
  const account = useContext(ViewerAccountContext);
  if (!account) throw new Error('Viewer account provider missing');
  // The session can change before every consumer re-renders.
  return { ...account, data: viewerId && account.data?.user.id === viewerId ? account.data : null };
}
