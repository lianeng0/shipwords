export type Intent = { photoId: string; requestKey: string };
export type StudioDraft<T> = { fields: T; photos: (File | null)[]; tier: string; intent?: Intent };
const prefix = 'aeb:studio:';
const ttl = 30 * 60_000;
function key(user: string, slug: string) {
  return prefix + JSON.stringify([user, slug]);
}

export function clearDraft(user: string, slug: string) {
  try {
    sessionStorage.removeItem(key(user, slug));
  } catch {
    /* Storage may be disabled. */
  }
}

export function pruneDrafts(signOut = false) {
  try {
    for (const id of Object.keys(sessionStorage)) {
      if (!id.startsWith(prefix)) continue;
      try {
        if (signOut || !(JSON.parse(sessionStorage.getItem(id) ?? 'null').until > Date.now()))
          sessionStorage.removeItem(id);
      } catch {
        sessionStorage.removeItem(id);
      }
    }
  } catch {
    /* Private browsing can block storage. */
  }
}

async function encode(file: File | null) {
  if (!file) return null;
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Only persist selected photos for an explicit checkout. After upload a reference is enough.
export async function saveDraft<T>(user: string, slug: string, draft: StudioDraft<T>) {
  const photos = await Promise.all(draft.photos.map((file) => encode(draft.intent ? null : file)));
  sessionStorage.setItem(key(user, slug), JSON.stringify({ ...draft, photos, until: Date.now() + ttl }));
}

export function restoreDraft<T>(user: string, slug: string): StudioDraft<T> | null {
  try {
    const raw = sessionStorage.getItem(key(user, slug));
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!(data.until > Date.now())) throw Error();
    const photos = data.photos.map((value: string | null) => {
      if (!value) return null;
      const [header, encoded] = value.split(',');
      if (header !== 'data:image/jpeg;base64' || !encoded) throw Error();
      return new File([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))], 'preview.jpg', {
        type: 'image/jpeg',
      });
    });
    return { ...data, photos };
  } catch {
    clearDraft(user, slug);
    return null;
  }
}
