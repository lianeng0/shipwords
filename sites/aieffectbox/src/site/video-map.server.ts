import { absoluteUrl } from '@shipwords/core/seo';
import site from '../../site.config';
import type { Effect } from './effect-draft';
import { watchPath } from './seo';

function escapeXml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
export function videoMap(catalog: readonly Effect[]) {
  const urls = catalog
    .filter((e) => e.launched)
    .flatMap(
      (effect) =>
        effect.samples?.map(
          (sample) => `<url>
<loc>${escapeXml(absoluteUrl(site, watchPath(effect, sample)))}</loc>
<video:video>
<video:thumbnail_loc>${escapeXml(absoluteUrl(site, sample.poster))}</video:thumbnail_loc>
<video:title>${escapeXml(sample.title)}</video:title>
<video:description>${escapeXml(sample.description)}</video:description>
<video:content_loc>${escapeXml(absoluteUrl(site, sample.src))}</video:content_loc>
<video:duration>${Math.round(sample.seconds)}</video:duration>
<video:publication_date>${sample.publishedOn}</video:publication_date>
</video:video></url>`,
        ) ?? [],
    );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${urls.join('\n')}</urlset>`;
}
