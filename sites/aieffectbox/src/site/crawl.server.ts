import { robotsTxt } from '@shipwords/core/seo';
import site from '../../site.config';

const productionHost = new URL(site.url).host;

export function httpsRedirect(url: URL, method: string) {
  if (url.protocol !== 'http:' || url.host !== productionHost) return;
  if (method !== 'GET' && method !== 'HEAD') return;
  const target = new URL(url);
  target.protocol = 'https:';
  return Response.redirect(target.href, 301);
}

const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Claude-SearchBot',
  'ClaudeBot',
  'Applebot',
] as const;

export async function crawlRules(live: boolean) {
  // Allow crawlers to read the noindex on the public login and dashboard shells.
  if (!live) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  const base = await robotsTxt(site, ['/api/', '/files/', '/vendor/', '/billing/']).text();
  const aiBlocks = AI_SEARCH_BOTS.map(
    (bot) =>
      `User-agent: ${bot}\nAllow: /\nDisallow: /api/\nDisallow: /files/\nDisallow: /vendor/\nDisallow: /billing/`,
  ).join('\n\n');
  const rules = [
    base.trimEnd(),
    `Sitemap: ${site.url}/video-sitemap.xml`,
    '',
    `# Machine-readable summaries for AI search: ${site.url}/llms.txt and ${site.url}/llms-full.txt`,
    aiBlocks,
    '',
  ].join('\n');
  return new Response(rules, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
