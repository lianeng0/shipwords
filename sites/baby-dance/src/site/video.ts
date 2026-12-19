import site from '../../site.config';

const seconds = 5;

export const realExample = {
  '@type': 'VideoObject',
  '@id': `${site.url}/baby-dance-example#video`,
  name: 'Bonito Bonito AI baby dance: real 5-second output',
  description:
    'A real 5-second output from Baby Dance AI: 720 × 1280, 30 fps, with the song already mixed in. Verified file details on the watch page.',
  thumbnailUrl: `${site.url}/media/sample-real.jpg`,
  contentUrl: `${site.url}/media/sample-real.mp4`,
  url: `${site.url}/baby-dance-example`,
  // Only the original publication day is recorded; midnight represents that day, not an observed upload time.
  uploadDate: '2026-10-31T00:00:00+08:00',
  duration: `PT${seconds}S`,
  width: 720,
  height: 1280,
  isFamilyFriendly: true,
};

export function videoSitemap() {
  const escapeXml = (value: string) =>
    value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>${escapeXml(realExample.url)}</loc>
    <video:video>
      <video:thumbnail_loc>${escapeXml(realExample.thumbnailUrl)}</video:thumbnail_loc>
      <video:title>${escapeXml(realExample.name)}</video:title>
      <video:description>${escapeXml(realExample.description)}</video:description>
      <video:content_loc>${escapeXml(realExample.contentUrl)}</video:content_loc>
      <video:duration>${seconds}</video:duration>
      <video:publication_date>${realExample.uploadDate}</video:publication_date>
    </video:video>
  </url>
</urlset>`;
}
