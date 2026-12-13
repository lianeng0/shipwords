import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effects } from '../src/site/effect-draft';
import { previewSize } from '../src/site/photo-preview';
import { clearDraft, pruneDrafts, restoreDraft, saveDraft } from '../src/site/studio-draft';

beforeEach(() => {
  const values: Record<string, string> = {};
  vi.stubGlobal(
    'sessionStorage',
    Object.assign(values, {
      getItem: (key: string) => values[key] ?? null,
      setItem: (key: string, value: string) => {
        values[key] = value;
      },
      removeItem: (key: string) => {
        delete values[key];
      },
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('fits both orientations without enlarging small photos and rejects too-small sides', () => {
  expect(previewSize(4032, 3024)).toEqual({ width: 2048, height: 1536 });
  expect(previewSize(3024, 4032)).toEqual({ height: 2048, width: 1536 });
  expect(previewSize(160, 160)).toEqual({ height: 160, width: 160 });
  expect(previewSize(159, 200)).toBeNull();
  expect(previewSize(200, 9000)).toBeNull();
});
const draft = {
  tier: 'celebration',
  photos: [null, null, null],
  fields: { caption: 'Test', pets: true, ratio: '16:9' },
  intent: { requestKey: 'unique', photoId: 'photo' },
};
it('isolates saved retries by account and effect and expires them', async () => {
  const now = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(now);
  await saveDraft('one', 'cast', draft);
  expect(restoreDraft('two', 'cast')).toBeNull();
  expect(restoreDraft('one', 'santa')).toBeNull();
  expect(restoreDraft('one', 'cast')).toMatchObject(draft);
  vi.spyOn(Date, 'now').mockReturnValue(now + 1800000);
  expect(restoreDraft('one', 'cast')).toBeNull();
});
it('clears drafts after submission or sign-out without touching other storage', async () => {
  sessionStorage.setItem('preference', 'keep');
  await saveDraft('one', 'cast', draft);
  await saveDraft('one', 'other', draft);
  clearDraft('one', 'cast');
  expect(restoreDraft('one', 'cast')).toBeNull();
  expect(restoreDraft('one', 'other')).toMatchObject(draft);
  pruneDrafts(true);
  expect(restoreDraft('one', 'other')).toBeNull();
  expect(sessionStorage.getItem('preference')).toBe('keep');
});
it('publishes descriptive sample metadata and facts for each live effect', () => {
  for (const effect of effects.filter((e) => e.launched)) {
    expect(effect.facts.length).toBeGreaterThan(0);
    expect(new Set(effect.samples?.map((sample) => sample.description)).size).toBe(effect.samples?.length);
    expect(effect.illustration?.alt).toBeTruthy();
  }
});
