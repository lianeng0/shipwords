import { createDb, type Db, newId } from '@shipwords/core/db/client';
import { creditLedger } from '@shipwords/core/db/schema';
import { clientIp, errorResponse, ipBucket, json } from '@shipwords/core/http';
import { consumeQuota, dayWindow } from '@shipwords/core/quota/counters';
import { imageSize } from '@shipwords/jobs/image-size';
import { loadJob, markFailed, type StoredOutput, settleFailure } from '@shipwords/jobs/lifecycle';
import { r2Response } from '@shipwords/jobs/r2-range';
import { jobs } from '@shipwords/jobs/schema';
import type { JobsEnv } from '@shipwords/jobs/workflow';
import { and, eq, gt, inArray, isNull, lte, or, sql } from 'drizzle-orm';
import { PHOTO_FORMATS, PHOTO_MAX_BYTES } from './effect-draft';
import { photos, submissions } from './schema';
import {
  commerceEnabled,
  DAY,
  DOWNLOAD_DAYS,
  dispatchPending,
  findSubmission,
  MINUTE,
} from './submissions.server';

const PRIVATE_HEADERS = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };
const missing = () => errorResponse(404, 'not_found');
const REF_KEY = /^vendor_[a-f0-9]{32}$/;
const JOB_ID = /^job_[a-f0-9]{32}$/;
const SWEEP_RETRY = 10 * MINUTE;

export async function uploadPhoto(env: JobsEnv, userId: string, request: Request) {
  if (!commerceEnabled(env)) return missing();
  const db = createDb(env.DB);
  const type = request.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
  const length = Number(request.headers.get('content-length') ?? '0');
  if (!PHOTO_FORMATS.includes(type))
    return errorResponse(415, 'unsupported_type', 'Choose a JPG, PNG or WebP.');
  if (length <= 0 || length > PHOTO_MAX_BYTES)
    return errorResponse(413, 'too_large', 'Choose a photo up to 10 MB.');
  const ip = clientIp(request.headers);
  const window = dayWindow();
  const allowed = await consumeQuota(db, [
    { key: `photo:user:${userId}`, window, limit: 40 },
    ...(ip ? [{ key: `photo:ip:${ipBucket(ip)}`, window, limit: 80 }] : []),
  ]);
  if (!allowed) return errorResponse(429, 'upload_limit', 'You reached the daily upload limit.');
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > PHOTO_MAX_BYTES)
    return errorResponse(413, 'too_large', 'Choose a photo up to 10 MB.');
  const image = imageSize(bytes);
  if (!image || Math.min(image.width, image.height) < 160)
    return errorResponse(422, 'invalid_photo', 'Choose a readable photo at least 160 pixels wide and high.');

  const now = Date.now();
  const id = newId('photo');
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const key = `photos/${id}.${ext}`;
  // Save the cleanup record first. Even an interrupted upload leaves a discoverable object key.
  await db.insert(photos).values({ id, userId, key, expiresAt: now + DAY, purgeAt: now + DAY - 30 * MINUTE });
  await env.OUTPUTS.put(key, bytes, { httpMetadata: { contentType: type } });
  await db.update(photos).set({ ready: true }).where(eq(photos.id, id));
  return json({ photoId: id }, { status: 201 });
}

export async function vendorMedia(env: JobsEnv, request: Request, token: string, key: string) {
  if (!REF_KEY.test(token) || key.includes('..') || !/^[a-zA-Z0-9_/.-]+$/.test(key)) return missing();
  const db = createDb(env.DB);
  const [row] = await db
    .select({ entry: submissions, photo: photos, status: jobs.status })
    .from(submissions)
    .innerJoin(photos, eq(photos.id, submissions.photoId))
    .innerJoin(jobs, eq(jobs.id, submissions.jobId))
    .where(eq(submissions.vendorToken, token))
    .limit(1);
  const now = Date.now();
  if (
    !row ||
    row.entry.deletedAt !== null ||
    row.entry.vendorExpiresAt <= now ||
    (row.status !== 'queued' && row.status !== 'submitted')
  )
    return missing();
  const photo = row.photo.ready && !row.photo.retired && row.photo.expiresAt > now && row.photo.key === key;
  const asset = key.startsWith(`assets/aieffectbox/${row.entry.slug}/`);
  const repair = key.startsWith(`jobs/${row.entry.jobId}/repair-`) && key.endsWith('.mp4');
  if (!photo && !asset && !repair) return missing();
  return (await r2Response(env.OUTPUTS, key, request, PRIVATE_HEADERS)) ?? missing();
}

export async function download(
  env: JobsEnv,
  userId: string,
  request: Request,
  jobId: string,
  rawIndex: string,
) {
  if (!JOB_ID.test(jobId) || !/^\d{1,2}$/.test(rawIndex)) return missing();
  const db = createDb(env.DB);
  const entry = await findSubmission(db, jobId);
  if (!entry || entry.userId !== userId || entry.deletedAt !== null) return missing();
  const job = await loadJob(db, jobId);
  if (
    !job ||
    job.status !== 'succeeded' ||
    !job.finishedAt ||
    job.finishedAt + DOWNLOAD_DAYS * DAY <= Date.now()
  )
    return missing();
  const stored = job.outputsJson ? (JSON.parse(job.outputsJson) as StoredOutput[]) : [];
  const output = stored[Number(rawIndex)];
  if (!output?.key.startsWith(`jobs/${jobId}/`)) return missing();
  return (
    (await r2Response(env.OUTPUTS, output.key, request, {
      ...PRIVATE_HEADERS,
      'content-disposition': `attachment; filename="aieffectbox-${Number(rawIndex) + 1}.mp4"`,
    })) ?? missing()
  );
}

export async function removeTaskMedia(env: JobsEnv, userId: string, jobId: string) {
  if (!JOB_ID.test(jobId)) return missing();
  const db = createDb(env.DB);
  const entry = await findSubmission(db, jobId);
  if (!entry || entry.userId !== userId) return missing();
  if (entry.deletedAt === null) {
    const now = Date.now();
    await db.batch([
      db
        .update(submissions)
        .set({ deletedAt: now, purgeAt: now + 90 * MINUTE })
        .where(and(eq(submissions.jobId, jobId), isNull(submissions.deletedAt))),
      db
        .update(photos)
        .set({ retired: true, purgeAt: now })
        .where(and(eq(photos.id, entry.photoId), eq(photos.retired, false))),
      db
        .update(jobs)
        .set({ status: 'canceled', errorCode: 'media_deleted', finishedAt: now })
        .where(and(eq(jobs.id, jobId), inArray(jobs.status, ['queued', 'submitted']))),
    ]);
  }
  const job = await loadJob(db, jobId);
  if (job) await settleFailure(db, job);
  return new Response(null, { status: 204, headers: PRIVATE_HEADERS });
}

async function sweepPhotos(env: JobsEnv, db: Db, now: number) {
  const rows = await db
    .select()
    .from(photos)
    .where(lte(photos.purgeAt, now))
    .orderBy(photos.purgeAt)
    .limit(100);
  await Promise.all(
    rows.map(async (row) => {
      try {
        await env.OUTPUTS.delete(row.key);
        await db.delete(photos).where(eq(photos.id, row.id));
      } catch {
        await db
          .update(photos)
          .set({ retired: true, purgeAt: now + SWEEP_RETRY })
          .where(eq(photos.id, row.id));
        console.error('AIEffectBox photo cleanup will retry', { photoId: row.id });
      }
    }),
  );
}

async function sweepOutputs(env: JobsEnv, db: Db, now: number) {
  const rows = await db
    .select({ job: jobs, entry: submissions })
    .from(submissions)
    .innerJoin(jobs, eq(jobs.id, submissions.jobId))
    .where(
      and(
        isNull(submissions.purgedAt),
        or(
          lte(submissions.purgeAt, now),
          and(
            isNull(submissions.purgeAt),
            eq(jobs.status, 'succeeded'),
            lte(jobs.finishedAt, now - DOWNLOAD_DAYS * DAY),
          ),
          and(
            isNull(submissions.purgeAt),
            inArray(jobs.status, ['failed', 'canceled']),
            lte(jobs.finishedAt, now - 90 * MINUTE),
          ),
        ),
      ),
    )
    .orderBy(jobs.finishedAt)
    .limit(50);
  await Promise.all(
    rows.map(async ({ job }) => {
      try {
        const page = await env.OUTPUTS.list({ prefix: `jobs/${job.id}/`, limit: 100 });
        if (page.objects.length) await env.OUTPUTS.delete(page.objects.map((object) => object.key));
        if (!page.truncated) {
          await db.batch([
            db.update(jobs).set({ inputJson: '{}', outputsJson: null }).where(eq(jobs.id, job.id)),
            db.update(submissions).set({ purgedAt: now }).where(eq(submissions.jobId, job.id)),
          ]);
        }
      } catch {
        console.error('AIEffectBox result cleanup will retry', { jobId: job.id });
      }
    }),
  );
}

export async function maintenance(env: JobsEnv) {
  const db = createDb(env.DB);
  const now = Date.now();
  await dispatchPending(env, db);
  const stale = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(and(inArray(jobs.status, ['queued', 'submitted']), lte(jobs.createdAt, now - 75 * MINUTE)))
    .limit(50);
  await Promise.allSettled(
    stale.map(({ id }) => markFailed(db, id, 'failed', 'stale', 'generation did not finish')),
  );
  const unsettled = await db
    .select({ job: jobs })
    .from(jobs)
    .leftJoin(creditLedger, eq(creditLedger.idemKey, sql`'refund:job:' || ${jobs.id}`))
    .where(
      and(inArray(jobs.status, ['failed', 'canceled']), gt(jobs.costCredits, 0), isNull(creditLedger.id)),
    )
    .orderBy(jobs.finishedAt)
    .limit(50);
  await Promise.allSettled(unsettled.map(({ job }) => settleFailure(db, job)));
  await Promise.all([sweepPhotos(env, db, now), sweepOutputs(env, db, now)]);
}
