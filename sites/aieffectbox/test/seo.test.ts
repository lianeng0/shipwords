import { sitemapXml } from '@shipwords/core/seo';
import { describe, expect, it } from 'vitest';
import { publicPages } from '../indexnow.mjs';
import site from '../site.config';
import { crawlRules, httpsRedirect } from '../src/site/crawl.server';
import { soundQrDataUrl } from '../src/site/dance-download';
import { effectCardTitle, effects, launchEffect, visibleEffectFaq } from '../src/site/effect-draft';
import { findGuide, isGuideAvailable, SITE_GUIDES } from '../src/site/guides';
import {
  articleJsonLd,
  aspectRatioLabel,
  breadcrumbJsonLd,
  buildLlmsFullTxt,
  buildLlmsPayload,
  buildLlmsTxt,
  buildSitemapEntries,
  collectionPageJsonLd,
  faqJsonLd,
  homeDescription,
  homeFaq,
  organizationJsonLd,
  perClipRange,
  siteHead,
  softwareAppJsonLd,
  videoJsonLd,
  watchDescription,
  watchPath,
} from '../src/site/seo';
import { videoMap } from '../src/site/video-map.server';
import wranglerRaw from '../wrangler.jsonc?raw';

describe('aieffectbox SEO and GEO outputs', () => {
  it('upgrades production reads without changing paths, queries or local requests', () => {
    for (const method of ['GET', 'HEAD']) {
      const url = new URL('http://aieffectbox.com//example.org/sample?a=%2F&b=2');
      const response = httpsRedirect(url, method);
      expect(response?.status).toBe(301);
      expect(response?.headers.get('location')).toBe('https://aieffectbox.com//example.org/sample?a=%2F&b=2');
    }
    expect(httpsRedirect(new URL('https://aieffectbox.com/'), 'GET')).toBeUndefined();
    expect(httpsRedirect(new URL('http://localhost:5110/'), 'GET')).toBeUndefined();
    expect(httpsRedirect(new URL('http://aieffectbox.com/api/jobs'), 'POST')).toBeUndefined();
  });

  it('allows noindex account shells and keeps private endpoints blocked', async () => {
    const rules = await (await crawlRules(true)).text();
    expect(rules).not.toMatch(/Disallow: \/(login|dashboard)/);
    for (const prefix of ['/api/', '/files/', '/vendor/', '/billing/']) {
      expect(rules).toContain(`Disallow: ${prefix}\n`);
    }
    expect(rules).toContain('Sitemap: https://aieffectbox.com/sitemap.xml');
    expect(rules).toContain('Sitemap: https://aieffectbox.com/video-sitemap.xml');
    expect(await (await crawlRules(false)).text()).toBe('User-agent: *\nDisallow: /\n');
  });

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
        '/effects/leaving-my-old-self-in-2026',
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
      expect(entry.path).not.toContain('$');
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

it('indexes the celebration and its samples together, with the correct social preview', () => {
  const effect = effects.find((entry) => entry.slug === 'he-wanna-pay-full-price')!;
  const live = { ...effect, launched: true };
  const path = `/effects/${effect.slug}`;
  const title = `${effect.name} | AIEffectBox`;
  expect(title.length).toBeLessThanOrEqual(60);
  expect(effect.description.length).toBeLessThanOrEqual(155);
  expect(buildSitemapEntries([live]).map((page) => page.path)).toEqual(
    expect.arrayContaining([path, `${path}/sample`]),
  );
  expect(buildLlmsPayload([live]).pages.map((page) => page.path)).toContain(path);
  const app = softwareAppJsonLd(live, path);
  expect(app.screenshot).toContain('he-wanna-pay-full-price.webp');
  expect(app.featureList.join(' ')).toContain('9:16 or 16:9');
  expect(app.description).toBe(effect.description);
  expect(JSON.stringify([title, app, effect.faq, effect.illustration])).not.toMatch(
    /\b(Druski|Marcello|SNL|Bubu|NBC)\b|Saturday Night Live/i,
  );
});

it('links each live video to one stable watch page and escapes XML', () => {
  const live = effects.filter((e) => e.launched);
  const xml = videoMap(effects);
  const pages = buildSitemapEntries(effects).map((p) => p.path);
  const urls = live.flatMap((e) => e.samples?.map((s) => watchPath(e, s)) ?? []);
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).toEqual(
    expect.arrayContaining([
      '/watch/leaving-my-old-self-in-2026/forest',
      '/watch/leaving-my-old-self-in-2026/dusk',
    ]),
  );
  expect(xml.match(/<video:video>/g)).toHaveLength(urls.length);
  for (const e of live)
    for (const sample of e.samples ?? []) {
      const path = watchPath(e, sample);
      expect(pages).toContain(path);
      expect(xml).toContain('<loc>https://aieffectbox.com' + path + '</loc>');
      const { uploadDate, contentUrl } = videoJsonLd(e, sample);
      expect(uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/);
      expect(Number.isFinite(Date.parse(uploadDate))).toBe(true);
      expect(xml).toContain(`<video:publication_date>${uploadDate}</video:publication_date>`);
      expect(xml).toContain(contentUrl);
      expect(videoJsonLd(e, sample).duration).toBe('PT' + sample.seconds + 'S');
    }
  expect(videoMap([])).not.toContain('<url>');
  expect(
    videoMap([{ ...launchEffect, samples: [{ ...launchEffect.samples![0]!, title: 'A & <B>' }] }]),
  ).toContain('A &amp; &lt;B&gt;');
});

it('publishes the solo v2 dance page, photo guide and three 10s samples from one photo', () => {
  const dance = effects.find((e) => e.slug === 'jt-dod-dance')!;
  const path = '/effects/jt-dod-dance';
  const urls = [
    path,
    `${path}/sample`,
    '/guides/choose-a-photo-for-jt-dod-dance',
    ...['studio', 'court', 'rooftop'].map((id) => `/watch/jt-dod-dance/${id}`),
  ];
  expect(dance.launched).toBe(true);
  expect(dance.tiers.map((t) => [t.id, t.credits, t.seconds, t.modelId])).toEqual([
    ['solo', 15, 10, 'jt-dod-dance-v2'],
  ]);
  expect(buildSitemapEntries().map((e) => e.path)).toEqual(expect.arrayContaining(urls));
  expect(buildLlmsPayload().pages.map((e) => e.path)).toEqual(expect.arrayContaining(urls));
  expect(dance.description).toContain('JT DOD dance AI trend');
  expect(softwareAppJsonLd(dance, path).featureList.join(' ')).toContain('10-second');
  expect(dance.samples?.map((s) => s.id)).toEqual(['studio', 'court', 'rooftop']);
  expect(dance.soundGuidance?.soundUrl).toBe('https://www.tiktok.com/music/-7669134591134796575');
  expect(dance.soundGuidance?.startAt).toBe('0:02');
  expect(soundQrDataUrl(dance.soundGuidance!.soundUrl)).toMatch(/^data:image\/svg\+xml;utf8,%3Csvg/);
  expect(dance.steps?.[2]).not.toMatch(/tap the sound name/i);
  expect(dance.steps?.[2]).toContain('0:02');
  const startFaq = dance.faq?.find((item) => /start the TikTok sound/i.test(item.question));
  expect(startFaq?.answer).toContain('0:02');
  expect(startFaq?.answer).toMatch(/scissors/i);
  expect(startFaq?.answer).not.toMatch(/by ear|different offsets/i);
  const policyText =
    'Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.';
  expect(dance.faq?.some((item) => item.answer.includes(policyText))).toBe(true);
});

it('publishes Stepping Into 2027 and Rainbow Breath with guides, samples, and compliant metadata', () => {
  const cases = [
    {
      slug: 'stepping-into-2027',
      modelId: 'stepping-2027-v1',
      seconds: 8,
      guide: '/guides/choose-a-photo-for-stepping-into-2027',
      samples: ['avenue-gold', 'winter-coat', 'emerald-coat'],
      featureMatch: '2027',
    },
    {
      slug: 'rainbow-breath-effect',
      modelId: 'rainbow-breath-v1',
      seconds: 6,
      guide: '/guides/choose-a-photo-for-rainbow-breath-effect',
      samples: ['cozy-bedroom', 'twilight-balcony', 'studio-portrait'],
      featureMatch: 'rainbow mist',
    },
  ] as const;
  const sitemap = buildSitemapEntries().map((entry) => entry.path);
  const llms = buildLlmsPayload().pages.map((entry) => entry.path);
  const policyText =
    'Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.';

  for (const item of cases) {
    const effect = effects.find((entry) => entry.slug === item.slug)!;
    const path = `/effects/${item.slug}`;
    expect(effect.launched).toBe(true);
    expect(`${effect.name} | AIEffectBox`.length).toBeLessThanOrEqual(60);
    expect(effect.description.length).toBeLessThanOrEqual(155);
    expect(effect.tiers.map((t) => [t.id, t.credits, t.seconds, t.modelId])).toEqual([
      ['solo', 15, item.seconds, item.modelId],
    ]);
    const urls = [
      path,
      `${path}/sample`,
      item.guide,
      ...item.samples.map((id) => `/watch/${item.slug}/${id}`),
    ];
    expect(sitemap).toEqual(expect.arrayContaining(urls));
    expect(llms).toEqual(expect.arrayContaining(urls));
    expect(softwareAppJsonLd(effect, path).featureList.join(' ').toLowerCase()).toContain(
      item.featureMatch.toLowerCase(),
    );
    expect(effect.faq?.some((faq) => faq.answer.includes(policyText))).toBe(true);
  }

  const published = effects.filter((entry) => entry.launched);
  expect(published.slice(0, 4).map((entry) => entry.slug)).toEqual([
    'leaving-my-old-self-in-2026',
    'stepping-into-2027',
    'rainbow-breath-effect',
    'jt-dod-dance',
  ]);
  const desc = homeDescription(published);
  expect(desc.length).toBeLessThanOrEqual(155);
  expect(desc).toContain(effectCardTitle(published[0]!));

  const faqAll = homeFaq(published);
  expect(faqAll.some((item) => item.answer.includes('$2.80'))).toBe(true);
  expect(faqAll.some((item) => item.answer.includes('Stepping Into 2027'))).toBe(true);
  const faqPaused = homeFaq(published.filter((entry) => entry.slug !== 'stepping-into-2027'));
  expect(faqPaused.some((item) => item.answer.includes('Stepping Into 2027'))).toBe(false);

  expect(perClipRange(15)).toBe('$2.80–$3.50 / clip');
  expect(perClipRange(30)).toBe('$5.60–$6.99 / clip');

  for (const effect of published) {
    expect(effect.cardTitle).toBeTruthy();
    expect(effect.shortInput).toBeTruthy();
    expect(effect.category).toBeTruthy();
    expect(effect.bestFor).toBeTruthy();
    expect(effect.directAnswer).toBeTruthy();
    expect(effect.featureList?.length).toBeGreaterThan(0);
    for (const sample of effect.samples ?? []) {
      if (sample.audio) expect(sample.transcript || sample.audioSummary).toBeTruthy();
      expect(watchDescription(effect, sample).length).toBeLessThanOrEqual(155);
    }
    if (effect.illustration?.src && !effect.illustration.src.startsWith('/samples/')) {
      expect(wranglerRaw).toContain(`"${effect.illustration.src}"`);
    }
  }
});

it('publishes guides hub, new trend guides, structured llms.txt, llms-full.txt, and enriched schema', async () => {
  const sitemapEntries = buildSitemapEntries(effects);
  const sitemapPaths = sitemapEntries.map((entry) => entry.path);
  const newGuidePaths = [
    '/guides',
    '/guides/choose-a-photo-for-leaving-my-old-self-in-2026',
    '/guides/he-wanna-pay-full-price-video-guide',
    '/guides/new-year-2027-ai-video-trends',
    '/guides/tiktok-ai-video-effects-from-one-photo',
  ];
  expect(sitemapPaths).toEqual(expect.arrayContaining(newGuidePaths));

  // Round-trip the real generated sitemap.xml through IndexNow's allowlist parser.
  const sitemapBody = await sitemapXml(site, sitemapEntries).text();
  expect(Object.keys(publicPages(sitemapBody))).toHaveLength(sitemapEntries.length);

  const llmsText = buildLlmsTxt(effects);
  expect(llmsText).toContain('https://aieffectbox.com/llms-full.txt');
  expect(llmsText).toContain('## Live AI video effects');
  expect(llmsText).toContain('## Photo & trend guides');
  expect(llmsText).toContain('https://aieffectbox.com/guides');
  expect(llmsText).toContain('~6.6s');
  expect(llmsText).not.toContain('/effects/photo-dance');

  const llmsFull = buildLlmsFullTxt(effects);
  expect(llmsFull).toContain('## Live effects comparison');
  expect(llmsFull).toContain('Leaving My Old Self in 2026');
  expect(llmsFull).toContain('Stepping Into 2027');
  expect(llmsFull).toContain('Captions:');
  expect(llmsFull).toContain('Audio overview:');
  expect(llmsFull).toContain('Platform sound sync:');
  expect(llmsFull).not.toMatch(/\b(Druski|Marcello|SNL|Bubu|NBC)\b|Saturday Night Live/i);

  const rules = await (await crawlRules(true)).text();
  expect(rules).toContain('User-agent: OAI-SearchBot');
  expect(rules).toContain('User-agent: PerplexityBot');
  expect(rules).toContain('https://aieffectbox.com/llms-full.txt');

  const sampleVideo = videoJsonLd(launchEffect, launchEffect.samples![0]!);
  expect(sampleVideo.encodingFormat).toBe('video/mp4');
  expect(sampleVideo.transcript).toBeTruthy();

  const fullPrice = effects.find((entry) => entry.slug === 'he-wanna-pay-full-price')!;
  expect(videoJsonLd(fullPrice, fullPrice.samples![0]!).transcript).toBeUndefined();

  expect(aspectRatioLabel(720, 1280)).toBe('9:16 vertical');
  expect(aspectRatioLabel(768, 1344)).toBe('4:7 vertical (approx. 9:16)');
  expect(aspectRatioLabel(1344, 768)).toBe('7:4 landscape (approx. 16:9)');

  const app = softwareAppJsonLd(launchEffect, `/effects/${launchEffect.slug}`);
  expect(app.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(Array.isArray(app.video)).toBe(true);

  const hubCollection = collectionPageJsonLd({
    name: 'Guides',
    description: 'Guides hub',
    path: '/guides',
    items: [{ name: 'Photo privacy', path: '/guides/photo-privacy' }],
  });
  expect(hubCollection['@type']).toBe('CollectionPage');
  expect(hubCollection.mainEntity.numberOfItems).toBe(1);
});

it('isolates paused effects across hub guides, sitemap, llms.txt, and llms-full.txt', () => {
  const live = effects.filter((entry) => entry.launched);
  const newYearGuide = findGuide('new-year-2027-ai-video-trends')!;
  const allCatalogGuide = findGuide('tiktok-ai-video-effects-from-one-photo')!;

  for (const paused of live) {
    const remaining = effects.filter((entry) => entry.slug !== paused.slug);
    const sitemapPaths = buildSitemapEntries(remaining).map((entry) => entry.path);
    const llms = buildLlmsTxt(remaining);
    const llmsFull = buildLlmsFullTxt(remaining);

    expect(sitemapPaths).not.toContain(`/effects/${paused.slug}`);
    expect(sitemapPaths).not.toContain('/guides/tiktok-ai-video-effects-from-one-photo');
    expect(isGuideAvailable(allCatalogGuide, [paused.slug])).toBe(false);
    expect(llms).not.toContain(`/effects/${paused.slug}`);
    expect(llms).not.toContain(effectCardTitle(paused));
    expect(llmsFull).not.toContain(`/effects/${paused.slug}`);
    expect(llmsFull).not.toContain(effectCardTitle(paused));

    if (paused.slug === 'leaving-my-old-self-in-2026' || paused.slug === 'stepping-into-2027') {
      expect(sitemapPaths).not.toContain('/guides/new-year-2027-ai-video-trends');
      expect(isGuideAvailable(newYearGuide, [paused.slug])).toBe(false);
    }
  }

  // Single remaining effect keeps privacy guide and drops multi-effect hub comparisons.
  const onlyOne = [launchEffect];
  const singlePaths = buildSitemapEntries(onlyOne).map((entry) => entry.path);
  expect(singlePaths).toEqual(
    expect.arrayContaining(['/', '/guides', `/effects/${launchEffect.slug}`, '/guides/photo-privacy']),
  );
  expect(singlePaths).not.toContain('/guides/new-year-2027-ai-video-trends');
  expect(singlePaths).not.toContain('/guides/tiktok-ai-video-effects-from-one-photo');

  // All paused/unlaunched produces empty crawl outputs.
  expect(buildSitemapEntries([])).toEqual([]);
  expect(buildLlmsTxt([])).not.toContain('## Live AI video effects');
  expect(buildLlmsFullTxt([])).toContain('No effects are currently published.');
});
