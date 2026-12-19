import { describe, expect, it } from 'vitest';
import { crawlRules, httpsRedirect } from '../src/site/crawl.server';
import { findGuide, guideCtaLabel, legacyGuideSlug, SITE_GUIDES, visibleGuides } from '../src/site/guides';
import { SANTA_SAMPLES, SANTA_SCENES, sampleWatchCopy } from '../src/site/santa-config';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  buildLlmsPayload,
  buildSitemapEntries,
  buildVideoSitemap,
  faqJsonLd,
  homeSeo,
  organizationJsonLd,
  STARTING_PRICE,
  sampleListJsonLd,
  sampleVideo,
  siteHead,
  softwareAppJsonLd,
  videoIdeas,
} from '../src/site/seo';

describe('SantaCamGenerator SEO and GEO outputs', () => {
  it('upgrades production reads without changing paths, queries or local requests', () => {
    for (const method of ['GET', 'HEAD']) {
      const url = new URL('http://santacamgenerator.com//example.org/sample?a=%2F&b=2');
      const response = httpsRedirect(url, method);
      expect(response?.status).toBe(301);
      expect(response?.headers.get('location')).toBe(
        'https://santacamgenerator.com//example.org/sample?a=%2F&b=2',
      );
    }
    expect(httpsRedirect(new URL('https://santacamgenerator.com/'), 'GET')).toBeUndefined();
    expect(httpsRedirect(new URL('http://localhost:5110/'), 'GET')).toBeUndefined();
    expect(httpsRedirect(new URL('http://santacamgenerator.com/api/jobs'), 'POST')).toBeUndefined();
  });

  it('allows noindex account shells and keeps private endpoints blocked', async () => {
    const rules = await (await crawlRules(true)).text();
    expect(rules).not.toMatch(/Disallow: \/(login|dashboard)/);
    for (const prefix of ['/api/', '/files/', '/vendor/', '/billing/']) {
      expect(rules).toContain(`Disallow: ${prefix}\n`);
    }
    expect(rules).toContain('Sitemap: https://santacamgenerator.com/sitemap.xml');
    expect(rules).toContain('Sitemap: https://santacamgenerator.com/video-sitemap.xml');
    expect(await (await crawlRules(false)).text()).toBe('User-agent: *\nDisallow: /\n');
  });

  it('omits sitemap and llms pages when unlaunched', () => {
    expect(buildSitemapEntries(false)).toEqual([]);
    const llms = buildLlmsPayload(false);
    expect(llms.pages).toEqual([]);
  });

  it('publishes all P0, P1, P2, sample, and policy routes in sitemap and llms.txt', () => {
    const entries = buildSitemapEntries(true);
    const paths = entries.map((entry) => entry.path);
    for (const path of paths) expect(path).not.toContain('$');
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
        '/guides/christmas-eve-santa-camera',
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

    const llms = buildLlmsPayload(true, true);
    expect(llms.summary).toContain('SantaCamGenerator');
    expect(llms.summary).toContain('$4.99');
    expect(llms.summary).toContain('24 hours');
    expect(llms.pages.map((page) => page.path)).toEqual(
      expect.arrayContaining([
        '/',
        '/santa-doorbell-camera',
        '/santa-security-camera',
        '/samples',
        '/guides/how-to-make-santa-caught-on-camera-video',
        '/guides/santa-caught-on-camera-in-real-life',
        '/guides/christmas-eve-santa-camera',
        '/guides/photo-privacy',
        '/pricing',
        '/about',
      ]),
    );
  });

  it('redirects only the two known legacy guide slugs to published pages', () => {
    for (const [oldSlug, target] of [
      ['santa-caught-on-camera-real-life', 'santa-caught-on-camera-in-real-life'],
      ['photo-privacy-exif-and-24-hour-deletion', 'photo-privacy'],
    ] as const) {
      expect(legacyGuideSlug(oldSlug)).toBe(target);
      expect(findGuide(target)?.slug).toBe(target);
      expect(legacyGuideSlug(target)).toBeUndefined();
    }
    expect(legacyGuideSlug('missing')).toBeUndefined();
  });

  it('keeps the llms summary and all page entries aligned with checkout', () => {
    for (const enabled of [true, false]) {
      const { summary, pages } = buildLlmsPayload(true, enabled);
      expect(summary).toContain('free on-device');
      for (const text of [summary, pages.find((p) => p.path === '/pricing')?.description]) {
        expect(text).toContain(enabled ? STARTING_PRICE : 'purchases are paused');
        expect(text).not.toContain(enabled ? 'purchases are paused' : STARTING_PRICE);
      }
      if (!enabled) {
        for (const page of pages) {
          expect(page.description).not.toContain(STARTING_PRICE);
        }
      }
    }
  });

  it('links the sample list to the individual videos with spoken transcripts', () => {
    const list = sampleListJsonLd();
    expect(list['@type']).toBe('ItemList');
    expect(JSON.stringify(list)).not.toContain('VideoObject');
    expect(list.itemListElement).toHaveLength(SANTA_SAMPLES.length);
    SANTA_SAMPLES.forEach((sample, i) => {
      const video = sampleVideo(sample);
      expect(list.itemListElement[i]).toMatchObject({ position: i + 1, url: video.url });
      expect(video['@type']).toBe('VideoObject');
      expect(video.uploadDate).toBe(sample.publishedAt);
      expect(video.uploadDate).toBe('2026-12-06T00:00:00+08:00');
      expect(video.transcript).toMatch(/^Merry Christmas, .+!$/);
    });
  });

  it('lists each video on its own watch page and keeps both discovery feeds in sync', () => {
    const paths = buildSitemapEntries().map((entry) => entry.path);
    const pages = buildLlmsPayload().pages.map((page) => page.path);
    expect(paths.sort()).toEqual(pages.sort());
    expect(paths).toEqual(expect.arrayContaining(['/personalized-santa-video', '/catch-santa-in-my-house']));
    const xml = buildVideoSitemap();
    expect(buildVideoSitemap(false)).not.toContain('<video:video>');
    expect(xml.match(/<video:video>/g)).toHaveLength(3);
    for (const { sceneId: scene, publishedAt } of SANTA_SAMPLES) {
      const entry = xml.split('<url>').find((block) => block.includes(`/samples/${scene}</loc>`));
      expect(entry).toContain(`<video:publication_date>${publishedAt}</video:publication_date>`);
      expect(entry).toContain('<video:family_friendly>yes</video:family_friendly>');
      expect(paths).toContain(`/samples/${scene}`);
      expect(xml).toContain(`<loc>https://santacamgenerator.com/samples/${scene}</loc>`);
    }
  });

  it('only advertises available credit packs when checkout is enabled', () => {
    for (const enabled of [false, true]) {
      const app = softwareAppJsonLd('Santa Cam', 'Video', '/', enabled);
      expect(app.offers.map((offer) => offer.price)).toEqual(['4.99', '8.99', '14.99']);
      for (const offer of app.offers) {
        expect(offer.availability).toBe(
          enabled ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        );
      }
    }
  });

  it('has unique guide slugs, direct answers, and no trademarked Ring in guide titles', () => {
    const slugs = SITE_GUIDES.map((guide) => guide.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const guide of SITE_GUIDES) {
      expect(findGuide(guide.slug)).toBeDefined();
      expect(guide.directAnswer.length).toBeGreaterThan(40);
      expect(guide.sections.length).toBeGreaterThan(0);
      expect(guide.title.toLowerCase()).not.toContain('ring');
      expect((guide.seoTitle ?? '').toLowerCase()).not.toContain('ring');
    }
  });

  it('keeps priority page titles <= 60 chars and descriptions <= 155 chars', () => {
    for (const checkout of [true, false]) {
      const home = homeSeo(checkout);
      expect(home.title.length).toBeLessThanOrEqual(60);
      expect(home.description.length).toBeLessThanOrEqual(155);
      expect(home.title.toLowerCase()).toContain('santa cam');
      if (checkout) expect(home.description).toContain(STARTING_PRICE);
      else expect(home.description).not.toContain(STARTING_PRICE);
    }

    const realLifeGuide = findGuide('santa-caught-on-camera-in-real-life');
    expect(realLifeGuide?.seoTitle).toBeDefined();
    expect(realLifeGuide!.seoTitle!.length).toBeLessThanOrEqual(60);
    expect(realLifeGuide!.description.length).toBeLessThanOrEqual(155);
    expect(realLifeGuide!.seoTitle!.toLowerCase()).toContain('footage');
    expect(realLifeGuide!.title.toLowerCase()).toContain('footage');
    expect(realLifeGuide!.description.toLowerCase()).toContain('1 room photo');
    expect(realLifeGuide!.description.toLowerCase()).toContain('no app');
    expect(guideCtaLabel(realLifeGuide!, true)).toContain(STARTING_PRICE);
    expect(guideCtaLabel(realLifeGuide!, false)).toBe('Preview Your Room Photo Free');
    for (const guide of visibleGuides()) {
      expect(guideCtaLabel(guide, false)).not.toContain(STARTING_PRICE);
    }

    expect(videoIdeas.house.title.length).toBeLessThanOrEqual(60);
    expect(videoIdeas.house.description.length).toBeLessThanOrEqual(155);
    expect(videoIdeas.house.title.toLowerCase()).toContain('catch santa in my house');
    expect(videoIdeas.house.title.toLowerCase()).toContain('no app');
    expect(videoIdeas.house.title.toLowerCase()).not.toContain('alternative');
    const houseDescLead = videoIdeas.house.description.slice(0, 120).toLowerCase();
    expect(houseDescLead).toContain('free browser preview');
    expect(houseDescLead).toContain('no app');
    expect(houseDescLead).toContain('8s');
    expect(houseDescLead).toContain('child’s name');
  });

  it('provides checkout-aware watch-page CTAs and target anchor text for each sample scene', () => {
    for (const scene of SANTA_SCENES) {
      const open = sampleWatchCopy(scene.id, true);
      const paused = sampleWatchCopy(scene.id, false);
      expect(open.trustNote).toContain(STARTING_PRICE);
      expect(paused.trustNote).not.toContain(STARTING_PRICE);
      expect(open.ctaLabel).not.toBe(paused.ctaLabel);
      expect(paused.ctaLabel.toLowerCase()).toContain('preview');
      expect(paused.ctaLabel.toLowerCase()).toContain('free');
      expect(paused.note.toLowerCase()).toContain('preview');
      expect(paused.note.toLowerCase()).not.toContain('create');
    }

    const security = sampleWatchCopy('security-camera', true);
    expect(security.ctaLabel.toLowerCase()).toContain('santa security camera');
    expect(security.generatorAnchor.toLowerCase()).toBe('santa security camera generator');
    expect(security.secondaryPath).toBe('/catch-santa-in-my-house');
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
        { name: 'theme-color', content: '#113329' },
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
