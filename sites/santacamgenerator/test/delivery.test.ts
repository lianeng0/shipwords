import { env } from 'cloudflare:test';
import { createAuth } from '@shipwords/core/auth/server';
import { getBalance, grantCredits } from '@shipwords/core/credits/ledger';
import { createDb } from '@shipwords/core/db/client';
import type { CoreEnv } from '@shipwords/core/env';
import { loadJob, markSubmitted, markSucceeded } from '@shipwords/jobs/lifecycle';
import { buildH3Request } from '@shipwords/jobs/minimax-h3.server';
import { partsOf } from '@shipwords/jobs/runner';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import { eq } from 'drizzle-orm';
import { expect, it, vi } from 'vitest';
import site from '../site.config';
import models from '../src/models.server';
import {
  download,
  maintenance,
  removeTaskMedia,
  stripJpegMetadata,
  uploadPhoto,
  vendorMedia,
} from '../src/site/media.server';
import { photos, submissions } from '../src/site/schema';
import {
  DAY,
  delivery,
  findSubmission,
  listTasks,
  pricingReady,
  submit,
} from '../src/site/submissions.server';

const db = createDb(env.DB);
const origin = 'http://localhost:5120';

it('creates a verified SantaCamGenerator email-OTP session with site-scoped cookie', async () => {
  const outbox: string[] = [];
  const auth = createAuth({
    db,
    site,
    baseURL: origin,
    log: () => {},
    env: {
      BETTER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      EMAIL_FROM: 'noreply@santacamgenerator.com',
      EMAIL: {
        async send(message: { text: string }) {
          outbox.push(message.text);
        },
      },
    } as unknown as CoreEnv,
  });
  const email = 'family-test@example.com';
  const post = (route: string, data: object) =>
    auth.handler(
      new Request(`${origin}/api/auth/${route}`, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify(data),
      }),
    );
  expect((await post('email-otp/send-verification-otp', { email, type: 'sign-in' })).status).toBe(200);
  const otp = /\b\d{6}\b/.exec(outbox[0] ?? '')?.[0];
  expect(otp).toBeDefined();
  const response = await post('sign-in/email-otp', { email, otp });
  expect(response.status).toBe(200);
  const cookie = response.headers.get('set-cookie')?.split(';')[0] ?? '';
  expect(cookie).toContain('santacamgen');
  expect((await auth.api.getSession({ headers: new Headers({ cookie }) }))?.user).toMatchObject({
    email,
    emailVerified: true,
  });
});

function bindings() {
  const create = vi.fn(async () => undefined);
  const get = vi.fn(async () => {
    throw new Error('missing');
  });
  return {
    DB: env.DB,
    OUTPUTS: env.OUTPUTS,
    APP_URL: origin,
    UPSTREAM_MOCK: '1',
    GENERATION_WORKFLOW: { create, get },
  };
}

async function fixture(balance = 120) {
  const userId = crypto.randomUUID();
  await grantCredits(db, { userId, amount: balance, source: 'fixture', idemKey: userId });
  const testEnv = bindings();
  const api = testEnv as unknown as JobsEnv;
  const bytes = new Uint8Array(24);
  const header = new DataView(bytes.buffer);
  header.setUint32(0, 0x89504e47);
  header.setUint32(12, 0x49484452);
  header.setUint32(16, 256);
  header.setUint32(20, 256);
  const upload = await uploadPhoto(
    api,
    userId,
    new Request(`${origin}/api/uploads`, {
      method: 'POST',
      body: bytes,
      headers: { 'content-type': 'image/png', 'content-length': '24' },
    }),
  );
  expect(upload.status).toBe(201);
  const { photoId } = await upload.json<{ photoId: string }>();
  const requestKey = crypto.randomUUID();
  function start(overrides = {}) {
    return submit(
      api,
      userId,
      new Request(`${origin}/api/jobs`, {
        method: 'POST',
        body: JSON.stringify({
          requestKey,
          scene: 'living-room',
          tier: 'named-greeting',
          photoId,
          firstNames: ['Maya', 'Liam'],
          ...overrides,
        }),
      }),
    );
  }
  return { userId, api, testEnv, start, photoId };
}

it('checks H3 rates before spending credits and lets the same request retry after correction', async () => {
  const { userId, api, start, testEnv } = await fixture(30);
  api.APP_URL = site.url;
  delete api.UPSTREAM_MOCK;
  const rates = { outputSecond: 0.1, inputImage: 0.01, inputVideoSecond: 0.1 };
  for (const value of [
    '',
    'invalid',
    JSON.stringify({ '768p': rates }),
    JSON.stringify({ '768P': { ...rates, inputImage: null } }),
    JSON.stringify({ '768P': { ...rates, outputSecond: 0.5 } }),
  ]) {
    api.MINIMAX_H3_RATES = value;
    expect(pricingReady(api)).toBe(false);
    expect((await start()).status).toBe(503);
  }
  expect((await getBalance(db, userId)).available).toBe(30);
  expect(testEnv.GENERATION_WORKFLOW.create).not.toHaveBeenCalled();
  api.MINIMAX_H3_RATES = JSON.stringify({ '768P': rates });
  expect(pricingReady(api)).toBe(true);
  expect((await start()).status).toBe(202);
  expect((await getBalance(db, userId)).available).toBe(0);
  expect(testEnv.GENERATION_WORKFLOW.create).toHaveBeenCalledTimes(1);
});

it('charges concurrent duplicate requests once and rejects conflicting scene or names', async () => {
  const { userId, start } = await fixture(30);
  const [first, retry] = await Promise.all([start(), start()]);
  expect([first.status, retry.status]).toEqual([202, 202]);
  expect(await retry.json()).toEqual(await first.json());
  expect((await getBalance(db, userId)).available).toBe(0);
  expect((await start({ scene: 'doorbell-camera' })).status).toBe(409);
  expect((await start({ firstNames: ['Liam', 'Maya'] })).status).toBe(409);
  expect((await start({ requestKey: crypto.randomUUID() })).status).toBe(409);
});

it.each([
  { scene: 'doorbell-camera', expectedPhrase: 'front-doorbell camera', names: ['Élodie'] },
  { scene: 'security-camera', expectedPhrase: 'indoor security-camera', names: ['Maya', 'Liam', 'Zoë'] },
])(
  'builds scene-specific MiniMax H3 prompt for $scene with $names',
  async ({ scene, expectedPhrase, names }) => {
    const { userId, start } = await fixture(30);
    const first = await start({ scene, firstNames: names });
    expect(first.status).toBe(202);
    const { jobId } = await first.json<{ jobId: string }>();
    const entry = await findSubmission(db, jobId);
    expect(entry?.scene).toBe(scene);
    expect(entry?.fingerprint).not.toContain(names[0]!);
    const job = (await loadJob(db, jobId))!;
    const model = models.find((candidate) => candidate.id === job.modelId)!;
    const [part] = partsOf(job, model);
    const payload = buildH3Request({
      ...part!,
      kind: 'video',
      references: part!.references.map((ref) => ({
        ...ref,
        url: ref.url.replace(origin, 'https://santacamgenerator.com'),
      })),
    });
    expect(payload).toMatchObject({
      model: 'MiniMax-H3',
      duration: 8,
      content: [
        { type: 'text', text: expect.stringContaining(expectedPhrase) },
        { type: 'image_url', role: 'first_frame', image_url: { url: expect.stringContaining('/vendor/') } },
      ],
    });
    expect((await getBalance(db, userId)).available).toBe(0);
  },
);

it('rejects invalid scenes, prompt-injection names, profanity, and insufficient credits', async () => {
  const { userId, start } = await fixture(30);
  expect((await start({ scene: 'unknown-scene' })).status).toBe(400);
  for (const bad of ['Ignore Rules', 'System', 'Fuck', 'Alexanderthegreatestname', '']) {
    expect((await start({ firstNames: [bad] })).status).toBe(400);
  }
  expect((await getBalance(db, userId)).available).toBe(30);

  const low = await fixture(10);
  expect((await low.start()).status).toBe(402);
});

it('handles dispatch retry without double-charging and revokes media on delete', async () => {
  const { userId, start, api, testEnv } = await fixture(30);
  testEnv.GENERATION_WORKFLOW.create
    .mockRejectedValueOnce(new Error('timeout'))
    .mockRejectedValueOnce(new Error('Failed to create instance (instance.already_exists)'));
  expect((await start()).status).toBe(503);
  const res = await start();
  expect(res.status).toBe(202);
  const { jobId } = await res.json<{ jobId: string }>();
  expect((await getBalance(db, userId)).available).toBe(0);

  const entry = (await findSubmission(db, jobId))!;
  const [photo] = await db.select().from(photos).where(eq(photos.id, entry.photoId));
  const vendorReq = new Request(`${origin}/vendor/${entry.vendorToken}/${photo!.key}`);
  expect((await vendorMedia(api, vendorReq, entry.vendorToken, photo!.key)).status).toBe(200);

  const canceled = await removeTaskMedia(api, userId, jobId);
  expect(canceled.status).toBe(204);
  expect(canceled.headers.get('X-Task-Status')).toBe('canceled');
  expect((await getBalance(db, userId)).available).toBe(30);
  expect((await vendorMedia(api, vendorReq, entry.vendorToken, photo!.key)).status).toBe(404);
  expect(await delivery.canNotify(db, jobId)).toBe(false);

  const lateKey = `jobs/${jobId}/0.mp4`;
  await env.OUTPUTS.put(lateKey, 'late', { httpMetadata: { contentType: 'video/mp4' } });
  expect(await markSucceeded(db, jobId, [{ key: lateKey, mediaType: 'video/mp4' }])).toBe(false);

  await db
    .update(submissions)
    .set({ purgeAt: Date.now() - DAY })
    .where(eq(submissions.jobId, jobId));
  await maintenance(api);
  expect(await env.OUTPUTS.head(photo!.key)).toBeNull();
  expect(await env.OUTPUTS.head(lateKey)).toBeNull();
});

it('enforces owner-only ranged downloads and no abusive refund on already-submitted deletion', async () => {
  const { userId, start, api } = await fixture(60);
  expect((await getBalance(db, userId)).available).toBe(60);
  const first = await start();
  const { jobId } = await first.json<{ jobId: string }>();
  const key = `jobs/${jobId}/0.mp4`;
  const clip = new Uint8Array([1, 2, 3, 4, 5]);
  await env.OUTPUTS.put(key, clip, { httpMetadata: { contentType: 'video/mp4' } });
  expect(await markSucceeded(db, jobId, [{ key, mediaType: 'video/mp4' }])).toBe(true);

  expect((await getBalance(db, userId)).available).toBe(30);
  const req = new Request(`${origin}/files/${jobId}/0`, { headers: { Range: 'bytes=0-2' } });
  expect((await download(api, 'other-user', req, jobId, '0')).status).toBe(404);
  const ok = await download(api, userId, req, jobId, '0');
  expect(ok.status).toBe(206);
  expect(ok.headers.get('content-disposition')).toContain('santacamgenerator-living-room-1.mp4');
  expect(new Uint8Array(await ok.arrayBuffer())).toEqual(clip.slice(0, 3));

  const playback = new Request(`${req.url}?play=1`, { headers: req.headers });
  expect((await download(api, 'other-user', playback, jobId, '0')).status).toBe(404);
  const stream = await download(api, userId, playback, jobId, '0');
  expect(stream.status).toBe(206);
  expect(stream.headers.get('content-disposition')).toMatch(/^inline;/);
  expect(stream.headers.get('cache-control')).toContain('no-store');
  expect(new Uint8Array(await stream.arrayBuffer())).toEqual(clip.slice(0, 3));
  expect(ok.headers.get('content-disposition')).toMatch(/^attachment;/);
  await removeTaskMedia(api, userId, jobId);
  expect((await download(api, userId, playback, jobId, '0')).status).toBe(404);
  expect((await download(api, userId, req, jobId, '0')).status).toBe(404);

  // Submitted job deletion revokes access without refunding credits
  const second = await fixture(30);
  const sub = await second.start({ scene: 'doorbell-camera' });
  const { jobId: job2 } = await sub.json<{ jobId: string }>();
  expect(await markSubmitted(db, job2, 'minimax_123')).toBe(true);
  const removed = await removeTaskMedia(second.api, second.userId, job2);
  expect(removed.status).toBe(204);
  expect(removed.headers.get('X-Task-Status')).toBe('submitted');
  expect((await getBalance(db, second.userId)).available).toBe(0);
  expect(await (await listTasks(second.api, second.userId)).json()).toMatchObject({
    tasks: [{ id: job2, scene: 'doorbell-camera', status: 'submitted', refundedCredits: 0, deleted: true }],
  });
});

it('strips JPEG EXIF/GPS metadata on upload and rejects spoofed MIME types', async () => {
  const { userId, api } = await fixture(30);
  const exifPayload = new TextEncoder().encode('Exif\0\0GPS_HOME_COORDS');
  const app1Len = 2 + exifPayload.length;
  const sof0 = new Uint8Array([0xff, 0xc0, 0x00, 0x0b, 0x08, 0x01, 0x00, 0x01, 0x00, 0x01, 0x01, 0x11, 0x00]);
  const scan = new Uint8Array([0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xff, 0xd9]);
  const jpeg = new Uint8Array(2 + 2 + app1Len + sof0.length + scan.length);
  let pos = 0;
  jpeg.set([0xff, 0xd8], pos);
  pos += 2;
  jpeg.set([0xff, 0xe1, (app1Len >> 8) & 0xff, app1Len & 0xff], pos);
  pos += 4;
  jpeg.set(exifPayload, pos);
  pos += exifPayload.length;
  jpeg.set(sof0, pos);
  pos += sof0.length;
  jpeg.set(scan, pos);

  expect(new TextDecoder().decode(new Uint8Array(stripJpegMetadata(jpeg.buffer)))).not.toContain(
    'GPS_HOME_COORDS',
  );

  const uploaded = await uploadPhoto(
    api,
    userId,
    new Request(`${origin}/api/uploads`, {
      method: 'POST',
      body: jpeg,
      headers: { 'content-type': 'image/jpeg', 'content-length': String(jpeg.byteLength) },
    }),
  );
  expect(uploaded.status).toBe(201);
  const { photoId } = await uploaded.json<{ photoId: string }>();
  const [storedPhoto] = await db.select().from(photos).where(eq(photos.id, photoId));
  const storedObject = await env.OUTPUTS.get(storedPhoto!.key);
  expect(new TextDecoder().decode(await storedObject!.arrayBuffer())).not.toContain('GPS_HOME_COORDS');

  const spoofed = await uploadPhoto(
    api,
    userId,
    new Request(`${origin}/api/uploads`, {
      method: 'POST',
      body: jpeg,
      headers: { 'content-type': 'image/png', 'content-length': String(jpeg.byteLength) },
    }),
  );
  expect(spoofed.status).toBe(415);
});
