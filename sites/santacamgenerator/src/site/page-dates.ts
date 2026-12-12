// Record substantive page updates individually so sitemap lastmod and review dates stay accurate.
const MODIFIED: Record<string, string> = {
  '/': '2026-12-12',
  '/santa-doorbell-camera': '2026-12-12',
  '/santa-security-camera': '2026-12-12',
  '/samples': '2026-12-12',
  '/guides/christmas-eve-santa-camera': '2026-12-12',
  '/personalized-santa-video': '2026-12-12',
  '/catch-santa-in-my-house': '2026-12-12',
  '/samples/living-room': '2026-12-12',
  '/samples/doorbell-camera': '2026-12-12',
  '/samples/security-camera': '2026-12-12',
  '/pricing': '2026-12-12',
  '/about': '2026-12-08',
  '/guides/how-to-make-santa-caught-on-camera-video': '2026-12-12',
  '/guides/santa-caught-on-camera-in-real-life': '2026-12-12',
  '/guides/photo-privacy': '2026-12-08',
  '/privacy': '2026-12-08',
  '/terms': '2026-12-08',
  '/refunds': '2026-12-08',
  '/dmca': '2026-12-08',
};

export const SITE_UPDATED = '2026-12-12';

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
