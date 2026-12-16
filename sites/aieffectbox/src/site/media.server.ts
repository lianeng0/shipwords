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
import { castKeys, paused } from './cast.server';
import { findEffect, fullPriceEffect, PHOTO_FORMATS, PHOTO_MAX_BYTES } from './effect-draft';
import { photos, submissions } from './schema';
import {
  commerceEnabled,
  DAY,
  DOWNLOAD_DAYS,
  dispatchPending,
  findSubmission,
  localTest,
  MINUTE,
} from './submissions.server';

const PRIVATE_HEADERS = { 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' };
const missing = () => errorResponse(404, 'not_found');
const REF_KEY = /^vendor_[a-f0-9]{32}$/;
const JOB_ID = /^job_[a-f0-9]{32}$/;
const SWEEP_RETRY = 10 * MINUTE;

/** Verify the actual file signature instead of trusting the declared Content-Type header. */
export function detectImageMime(buffer: ArrayBuffer): string | null {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  if (bytes.length < 24) return null;
  if (view.getUint32(0) === 0x89504e47 && view.getUint32(12) === 0x49484452) return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (view.getUint32(0) === 0x52494646 && view.getUint32(8) === 0x57454250) return 'image/webp';
  return null;
}

/**
 * Strip JPEG metadata segments (APP1 EXIF/GPS/XMP, APP2-APP15, COM) while preserving image data and JFIF APP0.
 * Protects family room photos from leaking GPS coordinates or camera metadata to upstream providers.
 */
export function stripJpegMetadata(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return buffer;
  const view = new DataView(buffer);
  const chunks: Uint8Array[] = [bytes.subarray(0, 2)];
  let offset = 2;

  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) return buffer;
    let markerOffset = offset + 1;
    while (markerOffset < bytes.length && bytes[markerOffset] === 0xff) markerOffset++;
    if (markerOffset >= bytes.length) return buffer;
    const marker = bytes[markerOffset]!;

    // Start of Scan (SOS) or End of Image (EOI): copy the remainder verbatim.
    if (marker === 0xda || marker === 0xd9) {
      chunks.push(bytes.subarray(offset));
      break;
    }
    // Standalone markers carry no length field.
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      chunks.push(bytes.subarray(offset, markerOffset + 1));
      offset = markerOffset + 1;
      continue;
    }
    if (markerOffset + 2 >= bytes.length) return buffer;
    const segmentLength = view.getUint16(markerOffset + 1);
    const nextOffset = markerOffset + 1 + segmentLength;
    if (segmentLength < 2 || nextOffset > bytes.length) return buffer;

    // Drop APP1..APP15 (EXIF/GPS/XMP/IPTC/ICC) and COM (0xFE); keep APP0 (JFIF) and all decoding tables/SOF.
    const isMetadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadata) {
      chunks.push(bytes.subarray(offset, nextOffset));
    }
    offset = nextOffset;
  }

  const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const output = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.byteLength;
  }
  return output.buffer;
}

export async function uploadPhoto(env: JobsEnv, userId: string, request: Request) {
  if (!commerceEnabled(env)) return missing();
  const db = createDb(env.DB);
  const declaredType = request.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
  const length = Number(request.headers.get('content-length') ?? '0');
  const cast = declaredType === 'multipart/form-data';
  if (cast && ((!fullPriceEffect.launched && !localTest(env)) || (await paused(env)))) return missing();
  if (!cast && !PHOTO_FORMATS.includes(declaredType))
    return errorResponse(415, 'unsupported_type', 'Choose a JPG, PNG or WebP.');
  if (length <= 0 || length > (cast ? 3 * PHOTO_MAX_BYTES + 8192 : PHOTO_MAX_BYTES))
    return errorResponse(413, 'too_large', 'Choose a photo up to 10 MB.');
  const ip = clientIp(request.headers);
  const window = dayWindow();
  const allowed = await consumeQuota(db, [
    { key: `photo:user:${userId}`, window, limit: 40 },
    ...(ip ? [{ key: `photo:ip:${ipBucket(ip)}`, window, limit: 80 }] : []),
  ]);
  if (!allowed) return errorResponse(429, 'upload_limit', 'You reached the daily upload limit.');
  if (cast) {
    const form = await request.formData().catch(() => null);
    const files = form?.getAll('cast') ?? [];
    if (form?.get('consent') !== 'yes' || files.length < 2 || files.length > 3)
      return errorResponse(400, 'invalid_cast', 'Confirm permission and select two or three photos.');
    const id = newId('photo');
    const key = `photos/${id}/cast-${files.length}`;
    const keys = castKeys(key);
    const now = Date.now();
    await db
      .insert(photos)
      .values({ id, userId, key, expiresAt: now + DAY, purgeAt: now + DAY - 30 * MINUTE });
    for (const [index, file] of files.entries()) {
      if (typeof file === 'string' || !file.size || file.size > PHOTO_MAX_BYTES)
        return errorResponse(400, 'invalid_cast', 'Each photo must be under 10 MB.');
      const raw = await file.arrayBuffer();
      if (detectImageMime(raw) !== 'image/jpeg')
        return errorResponse(415, 'invalid_cast', 'Choose a valid photo.');
      const bytes = stripJpegMetadata(raw);
      const size = imageSize(bytes);
      if (!size || Math.min(size.width, size.height) < 160)
        return errorResponse(422, 'invalid_cast', 'Each photo must be at least 160 pixels on each side.');
      await env.OUTPUTS.put(keys[index]!, bytes, { httpMetadata: { contentType: 'image/jpeg' } });
    }
    await db.update(photos).set({ ready: true }).where(eq(photos.id, id));
    return json({ photoId: id }, { status: 201 });
  }
  const rawBytes = await request.arrayBuffer();
  if (rawBytes.byteLength === 0 || rawBytes.byteLength > PHOTO_MAX_BYTES)
    return errorResponse(413, 'too_large', 'Choose a photo up to 10 MB.');
  const actualType = detectImageMime(rawBytes);
  if (!actualType || actualType !== declaredType)
    return errorResponse(415, 'unsupported_type', 'Choose a valid JPG, PNG or WebP photo.');
  const bytes = actualType === 'image/jpeg' ? stripJpegMetadata(rawBytes) : rawBytes;
  const image = imageSize(bytes);
  if (!image || Math.min(image.width, image.height) < 160)
    return errorResponse(422, 'invalid_photo', 'Choose a readable photo at least 160 pixels wide and high.');

  const now = Date.now();
  const id = newId('photo');
  const ext = actualType === 'image/png' ? 'png' : actualType === 'image/webp' ? 'webp' : 'jpg';
  const key = `photos/${id}.${ext}`;
  // Save the cleanup record first. Even an interrupted upload leaves a discoverable object key.
  await db.insert(photos).values({ id, userId, key, expiresAt: now + DAY, purgeAt: now + DAY - 30 * MINUTE });
  await env.OUTPUTS.put(key, bytes, { httpMetadata: { contentType: actualType } });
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
  const photo =
    row.photo.ready &&
    !row.photo.retired &&
    row.photo.purgeAt > now &&
    (row.photo.key === key || castKeys(row.photo.key).includes(key));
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
  if (job?.status !== 'succeeded' || !job.finishedAt || job.finishedAt + DOWNLOAD_DAYS * DAY <= Date.now())
    return missing();
  const index = Number(rawIndex);
  const stored = job.outputsJson ? (JSON.parse(job.outputsJson) as StoredOutput[]) : [];
  const output = stored[index];
  if (!output?.key.startsWith(`jobs/${jobId}/`)) return missing();
  const guidance = findEffect(entry.slug)?.soundGuidance;
  const filename = index === 1 && guidance ? guidance.silentFilename : `aieffectbox-${index + 1}.mp4`;
  return (
    (await r2Response(env.OUTPUTS, output.key, request, {
      ...PRIVATE_HEADERS,
      'content-type': 'video/mp4',
      'content-disposition': `${new URL(request.url).searchParams.get('play') === '1' ? 'inline' : 'attachment'}; filename="${filename}"`,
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
      // Only cancel and refund jobs that are still queued (not yet accepted & billed by upstream).
      // Submitted jobs still have access revoked immediately, notifications blocked, and outputs scheduled for purge;
      // credits return only if the upstream generation itself fails.
      db
        .update(jobs)
        .set({ status: 'canceled', errorCode: 'media_deleted', finishedAt: now })
        .where(and(eq(jobs.id, jobId), eq(jobs.status, 'queued'))),
    ]);
  }
  const job = await loadJob(db, jobId);
  if (job?.status === 'canceled') {
    try {
      const instance = await env.GENERATION_WORKFLOW.get(jobId);
      if ('terminate' in instance && typeof instance.terminate === 'function') {
        await instance.terminate();
      }
    } catch {
      // Workflow may not exist or already finished; status guard prevents late completion.
    }
    await settleFailure(db, job);
  }
  return new Response(null, { status: 204, headers: PRIVATE_HEADERS });
}

async function sweepPhotos(env: JobsEnv, db: Db, now: number) {
  const rows = await db
    .select({
      photo: photos,
      activeVendor: submissions.vendorExpiresAt,
      deletedAt: submissions.deletedAt,
      jobStatus: jobs.status,
    })
    .from(photos)
    .leftJoin(submissions, eq(submissions.photoId, photos.id))
    .leftJoin(jobs, eq(jobs.id, submissions.jobId))
    .where(lte(photos.purgeAt, now))
    .orderBy(photos.purgeAt)
    .limit(100);
  await Promise.all(
    rows.map(async ({ photo: row, activeVendor, deletedAt, jobStatus }) => {
      if (
        deletedAt === null &&
        activeVendor !== null &&
        activeVendor > now &&
        (jobStatus === 'queued' || jobStatus === 'submitted')
      ) {
        return;
      }
      try {
        const keys = castKeys(row.key);
        await env.OUTPUTS.delete(keys.length ? keys : [row.key]);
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
