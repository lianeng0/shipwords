import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const origin = 'https://aieffectbox.com';
const key = 'fb27f33e99b7477495fdfe5a557e017c';
const cache = new URL('./.wrangler/indexnow-last.json', import.meta.url);
export function publicPages(xml) {
  const entries = {};
  for (const [, url, modified] of xml.matchAll(
    /<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>\s*<\/url>/g,
  )) {
    const page = new URL(url);
    if (
      page.origin !== origin ||
      page.username ||
      page.password ||
      page.search ||
      page.hash ||
      !/^\/(?:about|pricing|terms|privacy|refunds|dmca|guides(?:\/[\w-]+)?|effects\/[\w-]+(?:\/sample)?|watch\/[\w-]+\/[\w-]+)?$/.test(
        page.pathname,
      )
    )
      throw Error('Unexpected sitemap URL');
    entries[page.href] = modified;
  }
  if (!entries[`${origin}/`] || Object.keys(entries).length !== (xml.match(/<url>/g) ?? []).length)
    throw Error('Invalid or empty production sitemap');
  return entries;
}

export function changes(entries, previous, extraPaths = []) {
  const changed = new Set(Object.keys(entries).filter((url) => entries[url] !== previous[url]));
  for (const raw of extraPaths) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const target = new URL(
      trimmed.startsWith('http') ? trimmed : `${origin}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`,
    ).href;
    if (!Object.hasOwn(entries, target)) throw Error(`URL is not in production sitemap: ${raw}`);
    changed.add(target);
  }
  return [...changed];
}

function parseExtraPaths(argv) {
  const index = argv.indexOf('--urls');
  if (index === -1) return [];
  const raw = argv[index + 1];
  if (!raw || raw.startsWith('--'))
    throw Error('Pass comma-separated paths after --urls (e.g. --urls /,/pricing)');
  return raw.split(',');
}

async function get(path) {
  const response = await fetch(`${origin}${path}`, { redirect: 'error', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error(`Production check failed ${response.status}`);
  return response.text();
}

async function main() {
  const entries = publicPages(await get('/sitemap.xml'));
  const previous = await readFile(cache, 'utf8')
    .then(JSON.parse)
    .catch((error) => {
      if (error.code === 'ENOENT') return {};
      throw error;
    });
  const urlList = changes(entries, previous, parseExtraPaths(process.argv.slice(2)));
  console.log('IndexNow changed pages', urlList);
  if (!process.argv.includes('--submit') || !urlList.length) return;
  if ((await get(`/${key}.txt`)).trim() !== key) throw Error('IndexNow key mismatch');
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, urlList }),
    signal: AbortSignal.timeout(45000),
  });
  if (![200, 202].includes(response.status))
    throw Error(`IndexNow ${response.status} ${(await response.text()).slice(0, 180)}`);
  console.log('IndexNow', response.status, urlList.length);
  await mkdir(new URL('.', cache), { recursive: true });
  await writeFile(cache, JSON.stringify(entries));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
