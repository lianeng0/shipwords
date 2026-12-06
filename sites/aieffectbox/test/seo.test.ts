import { describe, expect, it } from 'vitest';
import { effects, launchEffect, visibleEffectFaq } from '../src/site/effect-draft';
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

describe('aieffectbox SEO and GEO outputs', () => {
  it('keeps unpublished effects and guides out of sitemap and llms.txt before launch', () => {
    const unlaunchedCatalog = effects.map((effect) => ({ ...effect, launched: false }));
    expect(buildSitemapEntries(unlaunchedCatalog)).toEqual([]);
    const llms = buildLlmsPayload(unlaunchedCatalog);
    expect(llms.pages).toEqual([]);
    expect(llms.summary).not.toContain('photo-dance');
  });

  it('publishes sitemap with ISO lastmod and rich llms.txt once an effect is launched', () => {
    const entries = buildSitemapEntries(effects);
    const paths = entries.map((entry) => entry.path);
    expect(paths).toEqual(
      expect.arrayContaining([
        '/',
        '/pricing',
        '/about',
        '/effects/santa-caught-on-camera-generator',
        '/effects/santa-caught-on-camera-generator/sample',
        '/guides/santa-camera-room-photo',
        '/guides/santa-caught-on-camera-guide',
        '/guides/photo-privacy',
        '/privacy',
        '/terms',
        '/refunds',
        '/dmca',
      ]),
    );
    expect(paths).not.toContain('/effects/photo-dance');
    expect(paths).not.toContain('/guides/choose-a-photo-for-photo-dance');
    for (const entry of entries) {
      expect(entry.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }

    const llms = buildLlmsPayload(effects);
    expect(llms.summary).toContain('Santa Caught on Camera Generator');
    expect(llms.summary).toContain('$6.99');
    expect(llms.summary).toContain('24 hours');
    expect(llms.pages.map((page) => page.path)).toEqual(
      expect.arrayContaining([
        '/',
        '/effects/santa-caught-on-camera-generator',
        '/effects/santa-caught-on-camera-generator/sample',
        '/guides/santa-camera-room-photo',
        '/guides/santa-caught-on-camera-guide',
        '/guides/photo-privacy',
        '/pricing',
        '/about',
        '/privacy',
        '/refunds',
        '/terms',
        '/dmca',
      ]),
    );
    expect(llms.pages.map((page) => page.path)).not.toContain('/effects/photo-dance');
  });

  it('registers every effect guide slug with unique slugs and direct answers', () => {
    const slugs = SITE_GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const effect of effects) {
      if (effect.guide) expect(findGuide(effect.guide.slug)).toBeDefined();
    }
    for (const guide of SITE_GUIDES) {
      expect(guide.directAnswer.length).toBeGreaterThan(40);
      expect(guide.sections.length).toBeGreaterThan(0);
    }
  });

  it('builds complete social meta, canonical links, and structured JSON-LD', () => {
    const head = siteHead({
      title: 'Test | AIEffectBox',
      description: 'Test description',
      path: '/about',
      ogType: 'article',
      jsonLd: [
        organizationJsonLd(),
        breadcrumbJsonLd([
          { name: 'AIEffectBox', path: '/' },
          { name: 'About', path: '/about' },
        ]),
        softwareAppJsonLd(launchEffect, `/effects/${launchEffect.slug}`),
        articleJsonLd({
          title: 'Guide',
          description: 'Desc',
          path: '/guides/photo-privacy',
          datePublished: '2026-12-03',
          dateModified: '2026-12-06',
        }),
        faqJsonLd([{ question: 'Q?', answer: 'A.' }]),
      ],
    });

    expect(head.links).toEqual([{ rel: 'canonical', href: 'https://aieffectbox.com/about' }]);
    expect(head.meta).toEqual(
      expect.arrayContaining([
        { property: 'og:type', content: 'article' },
        { property: 'og:locale', content: 'en_US' },
        { name: 'twitter:title', content: 'Test | AIEffectBox' },
        { name: 'theme-color', content: '#0b1416' },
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
    expect(parsed[2]['@id']).toBe('https://aieffectbox.com/effects/santa-caught-on-camera-generator#app');
  });

  it('omits preview-only FAQ items once an effect is launched', () => {
    const previewFaq = visibleEffectFaq({ ...launchEffect, launched: false });
    expect(previewFaq.some((item) => /in preview/i.test(item.answer))).toBe(true);
    const liveFaq = visibleEffectFaq(launchEffect);
    expect(liveFaq.some((item) => /in preview/i.test(item.answer))).toBe(false);
    expect(liveFaq.length).toBeGreaterThan(0);
  });
});
