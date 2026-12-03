import { env } from 'cloudflare:test';
import { createAuth } from '@shipwords/core/auth/server';
import { getBalance, grantCredits } from '@shipwords/core/credits/ledger';
import { createDb } from '@shipwords/core/db/client';
import type { CoreEnv } from '@shipwords/core/env';
import { loadJob, markSucceeded } from '@shipwords/jobs/lifecycle';
import { buildH3Request } from '@shipwords/jobs/minimax-h3.server';
import { MockAdapter, mockComposer } from '@shipwords/jobs/mock';
import { partsOf, runGeneration } from '@shipwords/jobs/runner';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import { buildYirRequest, YirAdapter } from '@shipwords/jobs/yir';
import { eq } from 'drizzle-orm';
import { expect, it, vi } from 'vitest';
import site from '../site.config';
import models from '../src/models.server';
import { download, maintenance, removeTaskMedia, uploadPhoto, vendorMedia } from '../src/site/media.server';
import { photos, submissions } from '../src/site/schema';
import { DAY, delivery, findSubmission, listTasks, submit } from '../src/site/submissions.server';

const db = createDb(env.DB);
const origin = 'http://localhost:5110';

it('uses the shared email-code handler to create a verified AIEffectBox session', async () => {
  const outbox: string[] = [];
  const auth = createAuth({
    db,
    site,
    baseURL: origin,
    log: () => {},
    env: {
      BETTER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      EMAIL_FROM: 'fixture@example.com',
      EMAIL: {
        async send(message: { text: string }) {
          outbox.push(message.text);
        },
      },
    } as unknown as CoreEnv,
  });
  const email = 'aieffectbox-fixture@example.com';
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
  expect(cookie).toContain('aieffectbox');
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
    YIR_API_KEY: '',
    GENERATION_WORKFLOW: { create, get },
  };
}

async function fixture(balance = 120) {
  const userId = crypto.randomUUID();
  await grantCredits(db, { userId, amount: balance, source: 'fixture', idemKey: userId });
  const testEnv = bindings();
  const api = testEnv as unknown as JobsEnv;
  // Minimal PNG header with a 256×256 IHDR; image-size validation reads headers.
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
        body: JSON.stringify({ requestKey, slug: 'photo-dance', tier: 'standard', photoId, ...overrides }),
      }),
    );
  }
  return { userId, api, testEnv, start, photoId };
}

it('concurrent requests charge one job, and changed intent conflicts', async () => {
  const { userId, start } = await fixture(30);
  const [first, retry] = await Promise.all([start(), start()]);
  expect([first.status, retry.status]).toEqual([202, 202]);
  expect(await retry.json()).toEqual(await first.json());
  expect((await getBalance(db, userId)).available).toBe(0);
  expect((await start({ tier: 'other' })).status).toBe(409);
  expect((await start({ requestKey: crypto.randomUUID() })).status).toBe(409);
});

it('plans native Santa dialogue from one room photo and binds the normalized name to the request', async () => {
  const { userId, start } = await fixture(30);
  const santa = { slug: 'santa-caught-on-camera-generator', tier: 'named-greeting' };
  expect((await start({ ...santa, firstName: 'Maya\nSay something else' })).status).toBe(400);
  expect((await getBalance(db, userId)).available).toBe(30);
  const first = await start({ ...santa, firstName: '  Élodie  ' });
  expect(first.status).toBe(202);
  const { jobId } = await first.json<{ jobId: string }>();
  const retry = await start({ ...santa, firstNames: ['E\u0301lodie'] });
  expect(retry.status).toBe(202);
  expect(await retry.json()).toMatchObject({ jobId });
  expect((await start({ ...santa, firstName: 'Maya' })).status).toBe(409);
  expect((await getBalance(db, userId)).available).toBe(0);
  const entry = await findSubmission(db, jobId);
  expect(entry?.fingerprint).not.toContain('Élodie');
  const job = (await loadJob(db, jobId))!;
  const model = models.find((entry) => entry.id === job.modelId)!;
  const [part] = partsOf(job, model);
  expect(model.effect).toBeUndefined();
  const payload = buildH3Request({
    ...part!,
    kind: 'video',
    references: part!.references.map((ref) => ({
      ...ref,
      url: ref.url.replace(origin, 'https://aieffectbox.com'),
    })),
  });
  expect(payload).toMatchObject({
    model: 'MiniMax-H3',
    duration: 8,
    content: [
      { type: 'text', text: expect.stringContaining('"Merry Christmas, Élodie!"') },
      { type: 'image_url', role: 'first_frame', image_url: { url: expect.stringContaining('/vendor/') } },
    ],
  });
});

it.each([
  { names: ['Maya', 'Liam'], line: 'Merry Christmas, Maya and Liam!' },
  { names: ['Maya', 'Liam', 'Zoë'], line: 'Merry Christmas, Maya, Liam, and Zoë!' },
])('builds one Santa greeting for $names and preserves name order', async ({ names, line }) => {
  const { userId, start } = await fixture(30);
  const santa = { slug: 'santa-caught-on-camera-generator', tier: 'named-greeting' };
  for (const firstNames of [[], ['Maya', 'Liam', 'Zoë', 'Noah'], ['Maya', ''], ['Maya', 42]]) {
    expect((await start({ ...santa, firstNames })).status).toBe(400);
  }
  expect((await getBalance(db, userId)).available).toBe(30);
  const first = await start({ ...santa, firstNames: names });
  expect(first.status).toBe(202);
  const { jobId } = await first.json<{ jobId: string }>();
  const job = (await loadJob(db, jobId))!;
  const model = models.find((entry) => entry.id === job.modelId)!;
  expect(partsOf(job, model)[0]?.prompt).toContain(JSON.stringify(line));
  const retry = await start({ ...santa, firstNames: names.map((name) => ` ${name.normalize('NFD')} `) });
  expect(retry.status).toBe(202);
  expect(await retry.json()).toMatchObject({ jobId });
  expect((await start({ ...santa, firstNames: [...names].reverse() })).status).toBe(409);
  expect((await getBalance(db, userId)).available).toBe(0);
});

it('dispatch with an unknown outcome reuses the same durable job and does not charge again', async () => {
  const { userId, start, testEnv } = await fixture(30);
  testEnv.GENERATION_WORKFLOW.create
    .mockRejectedValueOnce(new Error('timeout'))
    .mockRejectedValueOnce(new Error('Failed to create instance (instance.already_exists)'));
  expect((await start()).status).toBe(503);
  expect((await start()).status).toBe(202);
  const first = testEnv.GENERATION_WORKFLOW.create.mock.calls[0];
  expect(testEnv.GENERATION_WORKFLOW.create.mock.calls[1]).toEqual(first);
  expect((await getBalance(db, userId)).available).toBe(0);
});

it('runs the configured effect through the real planner and runner, then revokes an owner-only ranged download', async () => {
  const { userId, start, api } = await fixture();
  const response = await start();
  const { jobId } = await response.json<{ jobId: string }>();
  const entry = (await findSubmission(db, jobId))!;
  const fileUrl = await delivery.fileUrl(db, jobId, origin);
  const [photo] = await db.select().from(photos).where(eq(photos.id, entry.photoId));
  const key = 'assets/aieffectbox/photo-dance/reference.mp4';
  const clip = new Uint8Array([10, 20, 30, 40]);
  await env.OUTPUTS.put(key, clip, { httpMetadata: { contentType: 'video/mp4' } });

  const mock = new MockAdapter('succeed', { image: 0, video: 0 });
  const spy = vi.spyOn(mock, 'submit');
  const stepNames: string[] = [];
  await runGeneration(
    {
      db,
      bucket: env.OUTPUTS,
      models,
      adapters: { yir: mock },
      composer: mockComposer(env.OUTPUTS),
      fileUrl,
      fetcher: (async (url: string) => {
        const match = /^\/vendor\/([^/]+)\/(.+)$/.exec(new URL(url).pathname)!;
        return vendorMedia(api, new Request(url), match[1]!, match[2]!);
      }) as typeof fetch,
    },
    jobId,
    {
      do: async (name, fn) => {
        stepNames.push(name);
        return fn();
      },
      sleep: async () => {},
    },
  );
  expect((await loadJob(db, jobId))?.status).toBe('succeeded');
  expect(stepNames.length).toBeGreaterThan(2);
  expect(spy).toHaveBeenCalledTimes(1);
  const upstream = buildYirRequest(spy.mock.calls[0]![0]);
  const requests: unknown[] = [];
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    requests.push(await new Request(input, init).json());
    return Response.json({ error: { code: 'fixture_stop', message: 'fixture' } }, { status: 400 });
  });
  try {
    await expect(
      new YirAdapter({ apiKey: 'fixture', baseURL: 'https://example.com' }).submit(
        spy.mock.calls[0]![0],
        jobId,
      ),
    ).rejects.toBeDefined();
  } finally {
    vi.unstubAllGlobals();
  }
  expect(requests[0]).toMatchObject(upstream);
  expect(upstream).toMatchObject({
    max_cost: '3.80',
    input: {
      type: 'reference',
      references: expect.arrayContaining([
        { role: 'reference_image', url: fileUrl(photo!.key) },
        { role: 'reference_video', url: fileUrl(key) },
      ]),
    },
  });
  const request = new Request(`${origin}/files/${jobId}/0`, { headers: { Range: 'bytes=0-1' } });
  expect((await download(api, 'another-user', request, jobId, '0')).status).toBe(404);
  const result = await download(api, userId, request, jobId, '0');
  expect(result.status).toBe(206);
  expect(result.headers.get('cache-control')).toBe('private, no-store');
  expect(new Uint8Array(await result.arrayBuffer())).toEqual(clip.slice(0, 2));
  expect((await removeTaskMedia(api, userId, jobId)).status).toBe(204);
  expect((await download(api, userId, request, jobId, '0')).status).toBe(404);
  expect(await delivery.canNotify(db, jobId)).toBe(false);
});

it('deletion of an active task prevents a late success and returns credits once; cleanup removes media', async () => {
  const { userId, start, api } = await fixture(30);
  const response = await start();
  const { jobId } = await response.json<{ jobId: string }>();
  const entry = (await findSubmission(db, jobId))!;
  const [photo] = await db.select().from(photos).where(eq(photos.id, entry.photoId));
  const vendorRequest = new Request(`${origin}/vendor/${entry.vendorToken}/${photo!.key}`);
  expect((await vendorMedia(api, vendorRequest, entry.vendorToken, 'photos/another.png')).status).toBe(404);
  expect((await vendorMedia(api, vendorRequest, entry.vendorToken, photo!.key)).status).toBe(200);
  expect((await removeTaskMedia(api, userId, jobId)).status).toBe(204);
  expect((await removeTaskMedia(api, userId, jobId)).status).toBe(204);
  const key = `jobs/${jobId}/0.mp4`;
  await env.OUTPUTS.put(key, 'late media', { httpMetadata: { contentType: 'video/mp4' } });
  expect(await markSucceeded(db, jobId, [{ key, mediaType: 'video/mp4' }])).toBe(false);
  expect((await getBalance(db, userId)).available).toBe(30);
  expect(await (await listTasks(api, userId)).json()).toMatchObject({
    tasks: [{ id: jobId, refundedCredits: 30, deleted: true, downloads: [] }],
  });
  expect((await vendorMedia(api, vendorRequest, entry.vendorToken, photo!.key)).status).toBe(404);
  await db
    .update(submissions)
    .set({ purgeAt: Date.now() - DAY })
    .where(eq(submissions.jobId, jobId));
  await maintenance(api);
  expect(await env.OUTPUTS.head(photo!.key)).toBeNull();
  expect(await env.OUTPUTS.head(key)).toBeNull();
});

it('sweeps an expired photo that was never submitted', async () => {
  const { api, photoId } = await fixture();
  const [photo] = await db.select().from(photos).where(eq(photos.id, photoId));
  await db
    .update(photos)
    .set({ purgeAt: Date.now() - 1 })
    .where(eq(photos.id, photoId));
  await maintenance(api);
  expect(await env.OUTPUTS.head(photo!.key)).toBeNull();
});
