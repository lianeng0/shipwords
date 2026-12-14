import { expect, it, vi } from 'vitest';
import { isVideoUploadDate, pageHead } from '../src/seo';
import type { SiteConfig } from '../src/site';

it('requires a real date and a complete time with a timezone for video uploads', () => {
  for (const value of ['2024-02-29T12:00:00Z', '2026-12-06T00:00:00+08:00', '2025-01-31T23:59:59.123-05:00'])
    expect(isVideoUploadDate(value)).toBe(true);
  for (const value of [
    undefined,
    null,
    123,
    '2026-12-06',
    '2026-12-06T00:00:00',
    '2026-02-29T00:00:00Z',
    '2026-13-01T00:00:00Z',
    '2026-12-06T25:00:00Z',
    '2026-12-06T00:00:00+08:60',
  ])
    expect(isVideoUploadDate(value)).toBe(false);
});

it('omits invalid videos without removing sibling scripts, nested graph nodes or article dates', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    const valid = { '@type': 'VideoObject', uploadDate: '2026-12-06T01:02:03+08:00' };
    const invalid = { '@type': ['VideoObject', 'CreativeWork'], uploadDate: '2026-12-06' };
    const article = { '@type': 'Article', datePublished: '2026-12-06' };
    const head = pageHead({ url: 'https://example.com' } as SiteConfig, {
      title: 'Test',
      path: '/',
      description: 'Test',
      jsonLd: [
        invalid,
        valid,
        { '@graph': [invalid, valid, { ...article, video: { '@type': 'VideoObject' } }] },
      ],
    });
    const scripts = head.scripts.map((s) => JSON.parse(s.children));
    expect(scripts).toHaveLength(2);
    expect(scripts[0]).toMatchObject(valid);
    expect(scripts[1]['@graph']).toEqual([valid, article]);
    expect(warn).toHaveBeenCalledTimes(3);
  } finally {
    warn.mockRestore();
  }
});
