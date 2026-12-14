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

export async function crawlRules(live: boolean) {
  // Allow crawlers to read the noindex on the public login and dashboard shells.
  const rules = live
    ? (await robotsTxt(site, ['/api/', '/files/', '/vendor/', '/billing/']).text()) +
      `Sitemap: ${site.url}/video-sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(rules, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
