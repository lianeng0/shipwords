// Record substantive page updates individually so sitemap lastmod and review dates stay accurate.
const MODIFIED: Record<string, string> = {
  '/': '2026-12-29',
  '/guides': '2026-12-29',
  '/effects/leaving-my-old-self-in-2026': '2026-12-29',
  '/effects/leaving-my-old-self-in-2026/sample': '2026-12-29',
  '/guides/choose-a-photo-for-leaving-my-old-self-in-2026': '2026-12-29',
  '/guides/he-wanna-pay-full-price-video-guide': '2026-12-29',
  '/guides/new-year-2027-ai-video-trends': '2026-12-29',
  '/guides/tiktok-ai-video-effects-from-one-photo': '2026-12-29',
  '/effects/stepping-into-2027': '2026-12-29',
  '/effects/stepping-into-2027/sample': '2026-12-29',
  '/guides/choose-a-photo-for-stepping-into-2027': '2026-12-19',
  '/effects/rainbow-breath-effect': '2026-12-29',
  '/effects/rainbow-breath-effect/sample': '2026-12-29',
  '/guides/choose-a-photo-for-rainbow-breath-effect': '2026-12-19',
  '/effects/jt-dod-dance': '2026-12-29',
  '/effects/jt-dod-dance/sample': '2026-12-29',
  '/guides/choose-a-photo-for-jt-dod-dance': '2026-12-17',
  '/effects/he-wanna-pay-full-price': '2026-12-29',
  '/effects/he-wanna-pay-full-price/sample': '2026-12-29',
  '/effects/santa-caught-on-camera-generator': '2026-12-29',
  '/effects/santa-caught-on-camera-generator/sample': '2026-12-29',
  '/about': '2026-12-29',
  '/pricing': '2026-12-29',
  '/effects/photo-dance': '2026-12-02',
  '/guides/santa-camera-room-photo': '2026-12-06',
  '/guides/santa-caught-on-camera-guide': '2026-12-13',
  '/guides/photo-privacy': '2026-12-29',
  '/guides/choose-a-photo-for-photo-dance': '2026-12-02',
  '/privacy': '2026-12-29',
  '/terms': '2026-12-13',
  '/refunds': '2026-12-03',
  '/dmca': '2026-12-03',
};

export const SITE_UPDATED = '2026-12-29';

export function pageModified(path: string): string {
  const watch = /^\/watch\/([^/]+)\//.exec(path);
  return MODIFIED[path] ?? (watch ? MODIFIED[`/effects/${watch[1]}/sample`] : undefined) ?? SITE_UPDATED;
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
