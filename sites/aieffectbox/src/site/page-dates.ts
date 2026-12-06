// Record substantive page updates individually so sitemap lastmod and review dates stay accurate.
const MODIFIED: Record<string, string> = {
  '/': '2026-12-06',
  '/about': '2026-12-06',
  '/pricing': '2026-12-06',
  '/effects/santa-caught-on-camera-generator': '2026-12-06',
  '/effects/photo-dance': '2026-12-02',
  '/guides/santa-camera-room-photo': '2026-12-06',
  '/guides/santa-caught-on-camera-guide': '2026-12-06',
  '/guides/photo-privacy': '2026-12-06',
  '/guides/choose-a-photo-for-photo-dance': '2026-12-02',
  '/privacy': '2026-12-06',
  '/terms': '2026-12-03',
  '/refunds': '2026-12-03',
  '/dmca': '2026-12-03',
};

export const SITE_UPDATED = '2026-12-06';

export function pageModified(path: string): string {
  return MODIFIED[path] ?? SITE_UPDATED;
}

export function formatReviewDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
