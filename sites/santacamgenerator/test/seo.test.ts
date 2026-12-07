import { describe, expect, it } from 'vitest';
import { findGuide, SITE_GUIDES } from '../src/site/guides';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  buildLlmsPayload,
  buildSitemapEntries,
  faqJsonLd,
  organizationJsonLd,
  siteHead,
  softwareAppJsonLd,
} from '../src/site/seo';

describe('SantaCamGenerator SEO and GEO outputs', () => {
  it('omits sitemap and llms pages when unlaunched', () => {
    expect(buildSitemapEntries(false)).toEqual([]);
    const llms = buildLlmsPayload(false);
    expect(llms.pages).toEqual([]);
  });

  it('publishes all P0, P1, P2, sample, and policy routes in sitemap and llms.txt', () => {
    const entries = buildSitemapEntries(true);
    const paths = entries.map((entry) => entry.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        '/',
        '/santa-doorbell-camera',
        '/santa-security-camera',
        '/samples',
        '/pricing',
        '/about',
        '/guides/how-to-make-santa-caught-on-camera-video',
        '/guides/santa-caught-on-camera-in-real-life',
        '/guides/photo-privacy',
        '/privacy',
        '/terms',
        '/refunds',
        '/dmca',
      ]),
    );
    for (const entry of entries) {
      expect(entry.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }

    const llms = buildLlmsPayload(true);
    expect(llms.summary).toContain('SantaCamGenerator');
    expect(llms.summary).toContain('$6.99');
    expect(llms.summary).toContain('24 hours');
    expect(llms.pages.map((page) => page.path)).toEqual(
      expect.arrayContaining([
        '/',
        '/santa-doorbell-camera',
        '/santa-security-camera',
        '/samples',
        '/guides/how-to-make-santa-caught-on-camera-video',
        '/guides/santa-caught-on-camera-in-real-life',
        '/guides/photo-privacy',
        '/pricing',
        '/about',
      ]),
    );
  });

  it('has unique guide slugs, direct answers, and no trademarked Ring in guide titles', () => {
    const slugs = SITE_GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const guide of SITE_GUIDES) {
      expect(findGuide(guide.slug)).toBeDefined();
      expect(guide.directAnswer.length).toBeGreaterThan(40);
      expect(guide.sections.length).toBeGreaterThan(0);
      expect(guide.title.toLowerCase()).not.toContain('ring');
    }
  });

  it('builds canonical links, social meta, and structured JSON-LD for santacamgenerator.com', () => {
    const head = siteHead({
      title: 'Santa Caught on Camera Generator | AI Santa Cam Video — SantaCamGenerator',
      description: 'Test description',
      path: '/santa-doorbell-camera',
      ogType: 'website',
      jsonLd: [
        organizationJsonLd(),
        breadcrumbJsonLd([
          { name: 'SantaCamGenerator', path: '/' },
          { name: 'Santa Doorbell Camera', path: '/santa-doorbell-camera' },
        ]),
        softwareAppJsonLd('Santa Caught on Doorbell Camera Generator', 'Desc', '/santa-doorbell-camera'),
        articleJsonLd({
          title: 'Guide',
          description: 'Desc',
          path: '/guides/photo-privacy',
          datePublished: '2026-12-08',
          dateModified: '2026-12-08',
        }),
        faqJsonLd([{ question: 'Q?', answer: 'A.' }]),
      ],
    });

    expect(head.links).toEqual([
      { rel: 'canonical', href: 'https://santacamgenerator.com/santa-doorbell-camera' },
    ]);
    expect(head.meta).toEqual(
      expect.arrayContaining([
        { property: 'og:locale', content: 'en_US' },
        { name: 'theme-color', content: '#F6F7F9' },
      ]),
    );
    expect(head.scripts).toHaveLength(5);
    const parsed = head.scripts.map((script) => JSON.parse(script.children));
    expect(parsed.map((item) => item['@type'])).toEqual([
      'Organization',
      'BreadcrumbList',
      'SoftwareApplication',
      'Article',
      'FAQPage',
    ]);
    expect(parsed[2]['@id']).toBe('https://santacamgenerator.com/santa-doorbell-camera#app');
  });
});
