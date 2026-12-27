import { InsufficientCreditsError, spendCredits } from '@shipwords/core/credits/ledger';
import { createDb, type Db, newId } from '@shipwords/core/db/client';
import { creditLedger } from '@shipwords/core/db/schema';
import { errorResponse, json, readJson } from '@shipwords/core/http';
import { loadJob, markFailed, type StoredOutput, spendKey } from '@shipwords/jobs/lifecycle';
import { checkH3Budget } from '@shipwords/jobs/minimax-h3.server';
import { mockMode } from '@shipwords/jobs/mock';
import { effectParts, type ModelDefinition, referenceRoleOf } from '@shipwords/jobs/models';
import { type JobRow, jobs } from '@shipwords/jobs/schema';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import { and, desc, eq, isNull, lte, sql } from 'drizzle-orm';
import site from '../../site.config';
import models from '../models.server';
import { castKeys, castOptions, paused } from './cast.server';
import { celebrationPrompt } from './celebration.server';
import { childFirstNames, effects, FULL_PRICE, findEffect, JT_DOD } from './effect-draft';
import { photoReferencePrompt } from './effects.server';
import { dancePrompt, duoPrompt } from './jt-dod.server';
import { isBlockedSantaName, santaPrompt } from './santa-greeting.server';
import { photos, submissions } from './schema';

export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
export const DOWNLOAD_DAYS = 7;
const DISPATCH_TIMEOUT = 15 * MINUTE;

export function localTest(env: Pick<JobsEnv, 'APP_URL' | 'UPSTREAM_MOCK'>): boolean {
  if (!mockMode(env) || !env.APP_URL) return false;
  return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(env.APP_URL).hostname);
}

export function commerceEnabled(env: Pick<JobsEnv, 'APP_URL' | 'UPSTREAM_MOCK'>): boolean {
  return effects.some((effect) => effect.launched) || localTest(env);
}

const h3Resolution = '768P';

function pricingReady(env: JobsEnv, model: ModelDefinition, seconds: number, photos = model.maxReferences) {
  if (model.upstream !== 'minimax-h3' || localTest(env)) return true;
  try {
    if (!model.maxCost) throw new Error('Missing H3 cost cap');
    checkH3Budget(
      { maxCost: model.maxCost, references: Array(photos).fill({ role: referenceRoleOf(model) }) },
      { duration: seconds, resolution: h3Resolution },
      env.MINIMAX_H3_RATES,
    );
    return true;
  } catch (error) {
    console.error(
      'AIEffectBox: H3 pricing unavailable',
      model.id,
      error instanceof Error ? error.message : 'unknown',
    );
    return false;
  }
}

// Credits work across effects. Check the largest supported photo set for every launched tier before selling a pack.
export function catalogPricingReady(env: JobsEnv) {
  return effects.every(
    (effect) =>
      !effect.launched ||
      effect.tiers.every((tier) => {
        const model = models.find((candidate) => candidate.id === tier.modelId);
        return model && pricingReady(env, model, tier.seconds);
      }),
  );
}

export const baseUrl = (env: Pick<JobsEnv, 'APP_URL'>) => (env.APP_URL ?? site.url).replace(/\/$/, '');

export async function findSubmission(db: Db, jobId: string) {
  const [entry] = await db.select().from(submissions).where(eq(submissions.jobId, jobId)).limit(1);
  return entry;
}

async function hash(input: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function vendorPath(origin: string, token: string, key: string) {
  return `${origin}/vendor/${token}/${key}`;
}

export const delivery = {
  async fileUrl(db: Db, jobId: string, origin: string) {
    const entry = await findSubmission(db, jobId);
    if (!entry) throw new Error('Missing generation request');
    return (key: string) => vendorPath(origin, entry.vendorToken, key);
  },
  resultUrl: (origin: string, jobId: string) => `${origin}/dashboard?job=${jobId}`,
  async canNotify(db: Db, jobId: string) {
    const entry = await findSubmission(db, jobId);
    return !!entry && entry.deletedAt === null;
  },
};

export async function ensureDispatch(env: JobsEnv, db: Db, job: JobRow) {
  if (job.status !== 'queued') return true;
  // Look up slug from the submission row (not active tier.modelId) so pausing an effect
  // also blocks queued jobs that belong to a retired model version (e.g. v1 during a v2 cutover).
  const entry = await findSubmission(db, job.id);
  const slug =
    entry?.slug ?? effects.find((effect) => effect.tiers.some((t) => t.modelId === job.modelId))?.slug;
  if (slug && (await paused(env, slug))) return false;
  try {
    await env.GENERATION_WORKFLOW.create({ id: job.id, params: { jobId: job.id } });
  } catch (error) {
    if (
      error instanceof Error &&
      /\(instance\.already_exists\)|workflow instance .+ already exists/i.test(error.message)
    ) {
      // Same durable ID. A previous request may have created the instance before losing its response.
    } else {
      try {
        const instance = await env.GENERATION_WORKFLOW.get(job.id);
        await instance.status();
      } catch {
        if (Date.now() - job.createdAt >= DISPATCH_TIMEOUT) {
          await markFailed(db, job.id, 'failed', 'dispatch_timeout', 'generation could not be dispatched');
          await db.update(submissions).set({ dispatchedAt: Date.now() }).where(eq(submissions.jobId, job.id));
        }
        return false;
      }
    }
  }
  await db.update(submissions).set({ dispatchedAt: Date.now() }).where(eq(submissions.jobId, job.id));
  return true;
}

export async function submit(env: JobsEnv, userId: string, request: Request) {
  const body = await readJson<{
    slug?: string;
    tier?: string;
    photoId?: string;
    requestKey?: string;
    pets?: unknown;
    ratio?: unknown;
    caption?: unknown;
    consent?: unknown;
    firstName?: unknown;
    firstNames?: unknown;
  }>(request);
  if (
    !body ||
    typeof body.slug !== 'string' ||
    typeof body.tier !== 'string' ||
    typeof body.photoId !== 'string' ||
    !/^photo_[a-f0-9]{32}$/.test(body.photoId) ||
    typeof body.requestKey !== 'string' ||
    !/^[a-f0-9-]{36}$/i.test(body.requestKey)
  ) {
    return errorResponse(400, 'invalid_request', 'Choose a photo and a video option.');
  }
  const db = createDb(env.DB);
  const effect = findEffect(body.slug);
  const cast = body.slug === FULL_PRICE;
  if (effect && (await paused(env, effect.slug)))
    return errorResponse(404, 'unavailable_effect', 'This effect is paused.');
  const dance = body.slug === JT_DOD;
  if (effect?.requireAdultConsent && body.consent !== true)
    return errorResponse(400, 'consent_required', 'Confirm permission to animate this adult photo.');
  const options = cast ? castOptions(body) : null;
  if (cast && !options)
    return errorResponse(
      400,
      'invalid_cast',
      'Confirm photo permission, select a format and use a short plain-text caption.',
    );
  const firstNames = effect?.namedGreeting
    ? childFirstNames(
        body.firstName === undefined
          ? body.firstNames
          : body.firstNames === undefined
            ? [body.firstName]
            : null,
      )
    : null;
  if (effect?.namedGreeting && (!firstNames || firstNames.some(isBlockedSantaName)))
    return errorResponse(
      400,
      'invalid_first_name',
      'Enter one to three standard first names (1–2 words, up to 20 characters each).',
    );
  const digest = await hash(JSON.stringify([userId, body.requestKey.toLowerCase()]));
  const jobId = `job_${digest.slice(0, 32)}`;
  const intent = [body.slug, body.tier, body.photoId];
  const fingerprint = options
    ? await hash(JSON.stringify([jobId, ...intent, options]))
    : firstNames
      ? await hash(JSON.stringify([jobId, ...intent, firstNames.length === 1 ? firstNames[0] : firstNames]))
      : JSON.stringify(intent);
  async function respond() {
    const entry = await findSubmission(db, jobId);
    if (!entry) return null;
    if (entry.fingerprint !== fingerprint)
      return errorResponse(409, 'request_conflict', 'This request was already used for a different video.');
    const job = await loadJob(db, jobId);
    if (!job) throw new Error('Missing generation job');
    if (entry.dispatchedAt === null && entry.deletedAt === null && !(await ensureDispatch(env, db, job))) {
      return errorResponse(503, 'dispatch_pending', 'Your request was saved. Retry to resume the same task.');
    }
    return json({ jobId, status: job.status }, { status: 202 });
  }
  const previous = await respond();
  if (previous) return previous;

  const tier = effect?.tiers.find((candidate) => candidate.id === body.tier);
  const model = models.find((candidate) => candidate.id === tier?.modelId);
  if (!effect || !tier || !model || (!effect.launched && !localTest(env)))
    return errorResponse(404, 'unavailable_effect', 'This effect is not available yet.');

  const now = Date.now();
  const [photo] = await db
    .select()
    .from(photos)
    .where(and(eq(photos.id, body.photoId), eq(photos.userId, userId)));
  if (!photo?.ready || photo.retired || photo.purgeAt <= now + 60 * MINUTE) {
    return errorResponse(400, 'photo_expired', 'Choose a new photo before starting this task.');
  }
  const vendorToken = newId('vendor');
  const toVendor = (key: string) => vendorPath(baseUrl(env), vendorToken, key);
  const keys = castKeys(photo.key);
  if (cast !== Boolean(keys.length))
    return errorResponse(400, 'wrong_photos', 'Select the photos again for this effect.');
  const soloPhotoPrompt =
    !model.effect && !options && !dance && !firstNames ? photoReferencePrompt(effect.slug) : null;
  const parts = model.effect
    ? effectParts(
        model,
        { portrait: photo.id },
        (ref) => (ref === photo.id ? toVendor(photo.key) : null),
        toVendor,
      )
    : options
      ? [
          {
            id: 'main',
            upstreamModel: model.upstreamModel,
            maxCost: model.maxCost,
            prompt: celebrationPrompt(keys.length === 3, options.caption, options.pets),
            references: keys.map((key) => ({ url: toVendor(key), role: 'reference_image' })),
            parameters: {
              duration: tier.seconds,
              resolution: h3Resolution,
              ratio: options.ratio,
            },
          },
        ]
      : dance
        ? [
            {
              id: 'main',
              upstreamModel: model.upstreamModel,
              maxCost: model.maxCost,
              prompt: tier.id === 'duo' ? duoPrompt : dancePrompt,
              references: [{ url: toVendor(photo.key), role: 'reference_image' }],
              parameters: { duration: tier.seconds, resolution: h3Resolution, ratio: '9:16' },
            },
          ]
        : firstNames
          ? [
              {
                id: 'main',
                upstreamModel: model.upstreamModel,
                maxCost: model.maxCost,
                prompt: santaPrompt(firstNames),
                references: [{ url: toVendor(photo.key), role: 'first_frame' }],
                parameters: { duration: tier.seconds, resolution: h3Resolution, ratio: 'adaptive' },
              },
            ]
          : soloPhotoPrompt
            ? [
                {
                  id: 'main',
                  upstreamModel: model.upstreamModel,
                  maxCost: model.maxCost,
                  prompt: soloPhotoPrompt,
                  references: [{ url: toVendor(photo.key), role: 'reference_image' }],
                  parameters: { duration: tier.seconds, resolution: h3Resolution, ratio: '9:16' },
                },
              ]
            : null;
  if (!parts) return errorResponse(400, 'invalid_photo', 'The photo could not be used for this effect.');
  if (!pricingReady(env, model, tier.seconds, keys.length || 1)) {
    return errorResponse(
      503,
      'generation_unavailable',
      'This effect is temporarily unavailable. No credits were spent.',
    );
  }

  try {
    await spendCredits(db, { userId, amount: tier.credits, idemKey: spendKey(jobId), ref: jobId }, [
      db.insert(jobs).values({
        id: jobId,
        userId,
        modelId: model.id,
        kind: 'video',
        prompt: '',
        inputJson: JSON.stringify({ parts }),
        costCredits: tier.credits,
        upstream: model.upstream,
      }),
      db.insert(submissions).values({
        jobId,
        userId,
        photoId: photo.id,
        fingerprint,
        slug: effect.slug,
        tier: tier.id,
        version: tier.version,
        seconds: tier.seconds,
        vendorToken,
        vendorExpiresAt: Math.min(photo.purgeAt, now + 60 * MINUTE),
      }),
    ]);
  } catch (error) {
    const existing = await respond();
    if (existing) return existing;
    const [used] = await db
      .select({ jobId: submissions.jobId })
      .from(submissions)
      .where(eq(submissions.photoId, photo.id));
    if (used) return errorResponse(409, 'photo_already_used', 'Select the photo again for a new task.');
    if (error instanceof InsufficientCreditsError)
      return errorResponse(402, 'insufficient_credits', 'You need more credits to start this task.');
    throw error;
  }
  if (options || effect.requireAdultConsent)
    console.info(
      JSON.stringify({
        event: options ? 'cast_consent' : 'adult_consent',
        at: now,
        userId,
        slug: effect.slug,
        jobId,
        version: tier.version,
      }),
    );
  return (await respond()) ?? errorResponse(503, 'dispatch_pending', 'Retry to resume the same request.');
}

export async function dispatchPending(env: JobsEnv, db: Db) {
  const rows = await db
    .select({ job: jobs })
    .from(submissions)
    .innerJoin(jobs, eq(jobs.id, submissions.jobId))
    .where(
      and(
        isNull(submissions.dispatchedAt),
        isNull(submissions.deletedAt),
        eq(jobs.status, 'queued'),
        lte(jobs.createdAt, Date.now() - MINUTE),
      ),
    )
    .orderBy(jobs.createdAt)
    .limit(30);
  await Promise.allSettled(rows.map(({ job }) => ensureDispatch(env, db, job)));
}

export async function listTasks(env: JobsEnv, userId: string) {
  const db = createDb(env.DB);
  const rows = await db
    .select({ job: jobs, entry: submissions, refunded: creditLedger.delta })
    .from(submissions)
    .innerJoin(jobs, eq(jobs.id, submissions.jobId))
    .leftJoin(creditLedger, eq(creditLedger.idemKey, sql`'refund:job:' || ${jobs.id}`))
    .where(eq(submissions.userId, userId))
    .orderBy(desc(jobs.createdAt))
    .limit(30);
  const tasks = rows.map(({ job, entry, refunded }) => {
    const downloadUntil =
      job.finishedAt && job.status === 'succeeded' ? job.finishedAt + DOWNLOAD_DAYS * DAY : null;
    const downloadable = entry.deletedAt === null && downloadUntil !== null && downloadUntil > Date.now();
    const outputs = downloadable && job.outputsJson ? (JSON.parse(job.outputsJson) as StoredOutput[]) : [];
    return {
      id: job.id,
      slug: entry.slug,
      tier: entry.tier,
      seconds: entry.seconds,
      version: entry.version,
      status: job.status,
      costCredits: job.costCredits,
      refundedCredits: refunded ?? 0,
      createdAt: job.createdAt,
      deleted: entry.deletedAt !== null,
      downloadUntil,
      downloads: outputs.map((_, index) => `/files/${job.id}/${index}`),
    };
  });
  return json({ tasks });
}
