import type { SiteConfig } from './site';

// Builders for page head, sitemap, robots and llms.txt. Sites decide the content; this only guarantees the format.

export interface PageMeta {
  title: string;
  description: string;
  /** Site-relative path starting with /. */
  path: string;
  image?: string;
  noindex?: boolean;
  /** The page's JSON-LD object, e.g. WebApplication or FAQPage. */
  jsonLd?: Record<string, unknown>[];
}

export function absoluteUrl(site: SiteConfig, path: string) {
  return `${site.url}${path === '/' ? '' : path}`;
}

/** ISO 8601 publication time with an explicit offset. Date.parse alone normalizes February 30. */
export function isVideoUploadDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const timestamp =
    /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
  const day = value.slice(0, 10);
  return (
    timestamp.test(value) && Number.isFinite(Date.parse(value)) && new Date(day).toISOString().startsWith(day)
  );
}

function invalidVideo(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false;
  const data = node as Record<string, unknown>;
  const type = data['@type'];
  const video = Array.isArray(type) ? type.includes('VideoObject') : type === 'VideoObject';
  return video && !isVideoUploadDate(data.uploadDate);
}

// Keep unrelated nodes in graphs and lists even if a video fails validation.
function serializeJsonLd(data: Record<string, unknown>, path: string) {
  function keep(node: unknown) {
    if (!invalidVideo(node)) return true;
    console.warn('Skipping VideoObject with missing or invalid uploadDate on', path);
    return false;
  }
  return JSON.stringify({ '@context': 'https://schema.org', ...data }, (_, value) =>
    Array.isArray(value) ? value.filter(keep) : keep(value) ? value : undefined,
  );
}

/** Returns the meta, links and scripts that TanStack Router head() expects. */
export function pageHead(site: SiteConfig, page: PageMeta) {
  const url = absoluteUrl(site, page.path);
  const meta: Record<string, string>[] = [
    { title: page.title },
    { name: 'description', content: page.description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: site.name },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: page.image ? 'summary_large_image' : 'summary' },
  ];
  if (page.image) {
    meta.push({ property: 'og:image', content: page.image }, { name: 'twitter:image', content: page.image });
  }
  // Explicit index directives on every indexable page: max-image-preview:large is what lets Google show a full-size
  // thumbnail in mobile results, and it is not the default.
  if (page.noindex) meta.push({ name: 'robots', content: 'noindex, nofollow' });
  else
    meta.push({
      name: 'robots',
      content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    });
  return {
    meta,
    links: [{ rel: 'canonical', href: url }],
    scripts: (page.jsonLd ?? []).flatMap((data) => {
      const children = serializeJsonLd(data, page.path);
      return children ? [{ type: 'application/ld+json', children }] : [];
    }),
  };
}

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const textHeaders = (type: string) => ({
  'content-type': `${type}; charset=utf-8`,
  'cache-control': 'public, max-age=3600',
});

export function sitemapXml(site: SiteConfig, entries: SitemapEntry[]): Response {
  const urls = entries.map((entry) => {
    const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : '';
    return `  <url><loc>${escapeXml(absoluteUrl(site, entry.path))}</loc>${lastmod}</url>`;
  });
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n');
  return new Response(body, { headers: textHeaders('application/xml') });
}

export function robotsTxt(site: SiteConfig, disallow: string[] = []): Response {
  const lines = [
    'User-agent: *',
    'Allow: /',
    ...disallow.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${site.url}/sitemap.xml`,
  ];
  return new Response(`${lines.join('\n')}\n`, { headers: textHeaders('text/plain') });
}

export interface LlmsPage {
  title: string;
  path: string;
  description: string;
}

/** llms.txt: a site summary for AI search; format at https://llmstxt.org. */
export function llmsTxt(site: SiteConfig, summary: string, pages: LlmsPage[]): Response {
  const body = [
    `# ${site.name}`,
    '',
    `> ${summary}`,
    '',
    '## Pages',
    '',
    ...pages.map((page) => `- [${page.title}](${absoluteUrl(site, page.path)}): ${page.description}`),
    '',
  ].join('\n');
  return new Response(body, { headers: textHeaders('text/plain') });
}
