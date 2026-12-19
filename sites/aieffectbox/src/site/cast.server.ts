import type { JobsEnv } from '@shipwords/jobs/workflow';
import { effects, FULL_PRICE, validCaption } from './effect-draft';

type Storage = Pick<JobsEnv, 'OUTPUTS'>;
export async function paused(env: Storage, slug: string = FULL_PRICE) {
  try {
    return Boolean(await env.OUTPUTS.head('private/disabled/' + slug));
  } catch {
    return true;
  }
}
export async function disabledEffects(env: Storage) {
  try {
    const { objects, truncated } = await env.OUTPUTS.list({ prefix: 'private/disabled/' });
    if (!truncated)
      return effects
        .filter((e) => objects.some((item) => item.key === 'private/disabled/' + e.slug))
        .map((e) => e.slug);
    const checks = await Promise.all(
      effects.map(async (effect) => ((await paused(env, effect.slug)) ? effect.slug : null)),
    );
    return checks.filter((slug): slug is string => slug !== null);
  } catch {
    return effects.map((e) => e.slug);
  }
}
export async function activeCatalog(env: Storage) {
  const disabled = await disabledEffects(env);
  return effects.filter((e) => !disabled.includes(e.slug));
}
export async function publicMedia(request: Request, env: Storage & { ASSETS: Fetcher }) {
  const url = new URL(request.url);
  let path: string;
  try {
    path = decodeURIComponent(url.pathname);
  } catch {
    return new Response(null, { status: 404 });
  }
  const owner = effects.find(
    (e) =>
      e.illustration?.src === path ||
      e.illustration?.card?.small === path ||
      e.illustration?.card?.large === path ||
      e.samples?.some((s) => s.src === path || s.poster === path || (s.audio && s.captions === path)),
  );
  if (!owner?.launched || (await paused(env, owner.slug)))
    return new Response(null, {
      status: 404,
      headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
    });
  const response = await env.ASSETS.fetch(request);
  const result = new Response(response.body, response);
  result.headers.set('cache-control', 'private, max-age=0, must-revalidate');
  result.headers.set('x-content-type-options', 'nosniff');
  return result;
}

// One upload record owns every object in the cast. A failed upload is swept as a unit too.
export function castKeys(key: string) {
  const n = /^photos\/photo_[a-f0-9]{32}\/cast-([23])$/.exec(key)?.[1];
  return n ? Array.from({ length: Number(n) }, (_, i) => `${key}/${i}.jpg`) : [];
}
export function castOptions(body: { pets?: unknown; consent?: unknown; caption?: unknown; ratio?: unknown }) {
  if (
    typeof body.pets !== 'boolean' ||
    body.consent !== true ||
    (body.ratio !== '9:16' && body.ratio !== '16:9')
  )
    return null;
  const caption = body.caption ?? '';
  if (typeof caption !== 'string' || !validCaption(caption)) return null;
  return { pets: body.pets, caption: caption.trim(), ratio: body.ratio };
}
