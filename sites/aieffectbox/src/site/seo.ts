import { absoluteUrl, type LlmsPage, type PageMeta, pageHead } from '@shipwords/core/seo';
import site from '../../site.config';
import { type Effect, effectCardTitle, effectDurationLabel, effects } from './effect-draft';
import { publishedGuides } from './guides';
import { pageModified } from './page-dates';

export const CONTACT_EMAIL = 'support@aieffectbox.com';

export const THEME_COLOR = '#0b1416';
export const DEFAULT_OG_IMAGE = '/brand-card.png';
export const DEFAULT_OG_ALT = 'AIEffectBox · AI video effects from your photos';

export const publishedEffects = effects.filter((effect) => effect.launched);
export const siteIsLive = publishedEffects.length > 0;

export function formatMoney(amount: number, currency = 'usd'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100);
}

export function formatPackSummary(): string {
  return site.products
    .map((pack) => `${pack.name} (${formatMoney(pack.price.amount, pack.price.currency)})`)
    .join(', ');
}

export function perClipEstimate(creditsPerClip: number, pack: (typeof site.products)[number]): string {
  const clips = pack.credits / creditsPerClip;
  if (!Number.isFinite(clips) || clips <= 0) return '';
  return `${formatMoney(Math.round(pack.price.amount / clips), pack.price.currency)} / clip`;
}

export function perClipRange(creditsPerClip: number): string {
  const values = site.products
    .map((pack) => {
      const clips = pack.credits / creditsPerClip;
      return Number.isFinite(clips) && clips > 0 ? Math.round(pack.price.amount / clips) : null;
    })
    .filter((value): value is number => value !== null);
  if (values.length === 0) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const currency = site.products[0]?.price.currency ?? 'usd';
  return min === max
    ? `${formatMoney(min, currency)} / clip`
    : `${formatMoney(min, currency)}–${formatMoney(max, currency)} / clip`;
}

export function homeDescription(list: readonly Effect[]): string {
  const fallback =
    'Turn your photos into viral AI videos with sound. Watch real samples, pick a template, and download a watermark-free MP4.';
  if (!list.length) return fallback;
  const prefix = 'AI video effects from photos: ';
  const suffix = ' & more. Real samples, no watermark, one-time credits.';
  for (const count of [3, 2, 1]) {
    const names = list.slice(0, count).map(effectCardTitle).join(', ');
    const candidate = `${prefix}${names}${suffix}`;
    if (candidate.length <= 155) return candidate;
  }
  return fallback;
}

export function homeFaq(list: readonly Effect[]) {
  const creditTiers = [
    ...new Set(
      list
        .map((e) => e.tiers[0]?.credits)
        .filter((credits): credits is number => typeof credits === 'number' && credits > 0),
    ),
  ].sort((a, b) => a - b);
  const lowestCredits = creditTiers[0];
  const minCents =
    lowestCredits === undefined
      ? null
      : Math.min(
          ...site.products.map((pack) => Math.round(pack.price.amount / (pack.credits / lowestCredits))),
        );
  const tierSummary =
    creditTiers.length > 1
      ? `Effects cost ${creditTiers.slice(0, -1).join(', ')} or ${creditTiers.at(-1)} credits each.`
      : creditTiers.length === 1
        ? `Effects cost ${creditTiers[0]} credits each.`
        : 'Each effect shows its exact credit cost before you generate.';
  const fromPrice =
    minCents !== null && lowestCredits !== undefined
      ? ` (from ${formatMoney(minCents, site.products[0]?.price.currency ?? 'usd')} per ${lowestCredits}-credit clip)`
      : '';
  const names = list.map(effectCardTitle);
  const liveListText =
    names.length > 1
      ? `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`
      : (names[0] ?? 'every live effect on AIEffectBox');

  return [
    {
      question: 'Do I need to record a video or write prompts?',
      answer:
        'No. Choose an effect and upload the photo it asks for (JPG, PNG, or WebP up to 10 MB). Each template handles lighting, motion, and sound automatically.',
    },
    {
      question: 'What does an AI video cost?',
      answer: `${tierSummary} One-time packs are ${formatPackSummary()}${fromPrice}. Purchased credits never expire, and failed tasks return credits automatically.`,
    },
    ...(names.length
      ? [
          {
            question: 'Which effects are included?',
            answer: `Your credits work across every live effect on AIEffectBox—currently ${liveListText}.`,
          },
        ]
      : []),
    {
      question: 'Where do my photos go?',
      answer:
        'Previews stay on your device until you submit. Uploaded photos expire within 24 hours. Finished videos stay private to your account for seven days and can be deleted immediately.',
    },
    {
      question: 'Are there watermarks on finished videos?',
      answer:
        'No. Finished clips download without visible watermarks. Only upload photos you have permission to use and disclose that your clip is AI-generated when sharing.',
    },
  ];
}

export interface SitePageMeta extends PageMeta {
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  ogDescription?: string;
  ogType?: 'website' | 'article';
}

export function siteHead(page: SitePageMeta) {
  const resolvedImage = page.image ?? absoluteUrl(site, DEFAULT_OG_IMAGE);
  const imageAlt = page.imageAlt ?? DEFAULT_OG_ALT;
  const base = pageHead(site, {
    ...page,
    image: resolvedImage,
  });

  const meta = base.meta.map((entry) =>
    page.ogDescription && entry.property === 'og:description'
      ? { ...entry, content: page.ogDescription }
      : page.ogType && entry.property === 'og:type'
        ? { ...entry, content: page.ogType }
        : entry,
  );

  return {
    ...base,
    meta: [
      ...meta,
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:image:alt', content: imageAlt },
      ...(page.imageWidth ? [{ property: 'og:image:width', content: String(page.imageWidth) }] : []),
      ...(page.imageHeight ? [{ property: 'og:image:height', content: String(page.imageHeight) }] : []),
      { name: 'twitter:title', content: page.title },
      { name: 'twitter:description', content: page.description },
      { name: 'theme-color', content: THEME_COLOR },
    ],
  };
}

export const officialProfiles: readonly string[] = [];
export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': `${site.url}/about#organization`,
    name: site.name,
    url: site.url,
    description:
      'Web-based photo-to-video AI effects studio with verified samples, one-time credits that never expire, watermark-free MP4 downloads, and 24-hour source photo expiry.',
    logo: absoluteUrl(site, '/brand-icon.png'),
    ...(officialProfiles.length ? { sameAs: officialProfiles } : {}),
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      availableLanguage: ['English'],
    },
  };
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: site.url,
    description:
      'Turn everyday photos into short viral AI videos with sound—no subscription, no watermark, and automatic credit returns on failed tasks.',
    inLanguage: 'en',
    publisher: { '@id': `${site.url}/about#organization` },
  };
}

export function offersJsonLd(url = `${site.url}/pricing`) {
  return site.products.map((product) => ({
    '@type': 'Offer',
    name: product.name,
    price: (product.price.amount / 100).toFixed(2),
    priceCurrency: product.price.currency.toUpperCase(),
    url,
    availability: siteIsLive ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
  }));
}

export function breadcrumbJsonLd(items: readonly { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(site, item.path),
    })),
  };
}

export function faqJsonLd(items: readonly { question: string; answer: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

function stepHeadline(text: string, index: number): string {
  const firstSentence = text.split(/[.!?—]/)[0]?.trim();
  if (firstSentence && firstSentence.length >= 6 && firstSentence.length <= 72) return firstSentence;
  return `Step ${index + 1}`;
}

export function howToJsonLd(name: string, steps: readonly string[], image?: string) {
  return {
    '@type': 'HowTo',
    name,
    totalTime: 'PT3M',
    ...(image ? { image } : {}),
    step: steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: stepHeadline(text, index),
      text,
    })),
  };
}

export function softwareAppJsonLd(effect: Effect, path: string) {
  const featureList = effect.featureList ?? [
    'Single portrait photo input (JPG, PNG, or WebP up to 10 MB)',
    '720 × 1280 vertical 30 fps MP4 delivery',
    'Automatic source photo expiry within 24 hours and instant dashboard deletion',
    'Automatic credit return on failed generation tasks',
  ];

  return {
    '@type': 'SoftwareApplication',
    '@id': `${absoluteUrl(site, path)}#app`,
    name: effect.name,
    alternateName: `${site.name} ${effect.name}`,
    url: absoluteUrl(site, path),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web',
    inLanguage: 'en',
    description: effect.description,
    dateModified: pageModified(path),
    screenshot: effect.illustration
      ? absoluteUrl(site, effect.illustration.src)
      : absoluteUrl(site, DEFAULT_OG_IMAGE),
    featureList,
    offers: offersJsonLd(),
    ...(effect.launched && effect.samples?.length
      ? { video: effect.samples.map((sample) => videoJsonLd(effect, sample)) }
      : {}),
    publisher: { '@id': `${site.url}/about#organization` },
  };
}

export function collectionPageJsonLd(page: {
  name: string;
  description: string;
  path: string;
  items: readonly { name: string; path: string }[];
}) {
  const url = absoluteUrl(site, page.path);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: page.name,
    description: page.description,
    url,
    inLanguage: 'en',
    isPartOf: { '@id': `${site.url}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: page.items.length,
      itemListElement: page.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: absoluteUrl(site, item.path),
      })),
    },
  };
}

export function articleJsonLd(article: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  image?: string;
  section?: string;
  aboutPath?: string;
}) {
  return {
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    url: absoluteUrl(site, article.path),
    mainEntityOfPage: absoluteUrl(site, article.path),
    inLanguage: 'en',
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    ...(article.section ? { articleSection: article.section } : {}),
    ...(article.aboutPath ? { about: { '@id': `${absoluteUrl(site, article.aboutPath)}#app` } } : {}),
    image: article.image ?? absoluteUrl(site, DEFAULT_OG_IMAGE),
    author: organizationJsonLd(),
    publisher: organizationJsonLd(),
  };
}

export function buildSitemapEntries(catalog = effects) {
  const published = catalog.filter((effect) => effect.launched);
  if (published.length === 0) return [];

  const paths = new Set<string>(['/', '/guides', '/pricing', '/about']);
  for (const effect of published) {
    paths.add(`/effects/${effect.slug}`);
    if (effect.samples?.length) paths.add(`/effects/${effect.slug}/sample`);
    for (const sample of effect.samples ?? []) paths.add(watchPath(effect, sample));
    if (effect.guide) paths.add(`/guides/${effect.guide.slug}`);
  }
  for (const guide of publishedGuides(catalog)) {
    paths.add(`/guides/${guide.slug}`);
  }
  for (const legal of ['/privacy', '/terms', '/refunds', '/dmca']) {
    paths.add(legal);
  }

  return [...paths].map((path) => ({ path, lastmod: pageModified(path) }));
}

export function buildLlmsPayload(catalog = effects): { summary: string; pages: LlmsPage[] } {
  const published = catalog.filter((effect) => effect.launched);
  if (published.length === 0) {
    return {
      summary:
        'AIEffectBox is a photo-to-video effects web app. Published effects, verified samples, guides, and pricing are listed here once live.',
      pages: [],
    };
  }

  const effectSummaries = published.map((effect) => {
    const tierInfo = effect.tiers
      .map(
        (tier) =>
          `${tier.name} (${effect.tiers.length === 1 ? effectDurationLabel(effect) : `${tier.seconds}s`}, ${tier.credits} credits)`,
      )
      .join('; ');
    return `${effect.name}: ${effect.description} Options: ${tierInfo}.`;
  });

  const summary = [
    'AIEffectBox lets you preview photos locally in your browser and submit JPG, PNG, or WebP uploads (up to 10 MB) to our video generation service for short AI clips.',
    ...effectSummaries,
    `One-time credit packs (no subscription, purchased credits never expire): ${formatPackSummary()}.`,
    'Failed generation tasks return their credits automatically to the account balance.',
    'Privacy: photo previews stay on-device until submission; uploaded source photos expire within 24 hours; finished videos stay downloadable behind the signed-in owner account for 7 days and can be deleted immediately from the dashboard.',
    'Clips are fictional AI-generated videos and should be disclosed as AI-generated when shared publicly.',
  ].join(' ');

  const guidePages: LlmsPage[] = publishedGuides(catalog).map((guide) => ({
    title: guide.title,
    path: `/guides/${guide.slug}`,
    description: guide.description,
  }));

  const pages: LlmsPage[] = [
    {
      title: 'AIEffectBox home',
      path: '/',
      description:
        'Overview of available photo-to-video effects, how it works, product specifications, and FAQ.',
    },
    {
      title: 'AI video guides & photo tips',
      path: '/guides',
      description:
        'Complete library of photo framing checklists, New Year 2027 trend comparisons, TikTok sound sync instructions, and privacy guides.',
    },
    ...published.map((effect) => ({
      title: effect.name,
      path: `/effects/${effect.slug}`,
      description: [
        effect.description,
        ...effect.tiers.map(
          (tier) =>
            `${tier.name}: ${effect.tiers.length === 1 ? effectDurationLabel(effect) : `${tier.seconds}s`}, ${tier.credits} credits. By pack: ${site.products.map((pack) => perClipEstimate(tier.credits, pack)).join(', ')}.`,
        ),
      ].join(' '),
    })),
    ...published.flatMap((effect) =>
      effect.samples?.length
        ? [
            {
              title: `${effect.name} verified samples`,
              path: `/effects/${effect.slug}/sample`,
              description: `Verified sample videos and measured file specifications for ${effect.name}.`,
            },
          ]
        : [],
    ),
    ...published.flatMap(
      (effect) =>
        effect.samples?.map((sample) => ({
          title: sample.title,
          path: watchPath(effect, sample),
          description: sample.description,
        })) ?? [],
    ),
    ...guidePages,
    {
      title: 'Pricing and credit packs',
      path: '/pricing',
      description: `One-time credit packs: ${formatPackSummary()}. Purchased credits never expire; failed tasks return credits automatically.`,
    },
    {
      title: 'About AIEffectBox',
      path: '/about',
      description:
        'What AIEffectBox builds, how specifications and samples are verified, AI disclosure policy, and support contact.',
    },
    {
      title: 'Privacy policy',
      path: '/privacy',
      description:
        'How accounts, adult portraits/selfies, room, dance and cast photos, captions, first names, 24-hour source expiry, and 7-day video retention are handled.',
    },
    {
      title: 'Refund policy',
      path: '/refunds',
      description:
        'Automatic credit return for failed tasks and 14-day refund rules for unused credit packs.',
    },
    {
      title: 'Terms of service',
      path: '/terms',
      description: 'Eligibility (18+), content permissions, credits, and AI output review terms.',
    },
    {
      title: 'DMCA and takedowns',
      path: '/dmca',
      description: 'Copyright infringement notice and counter-notice procedures.',
    },
  ];

  return { summary, pages };
}

export function buildLlmsTxt(catalog = effects): string {
  const { summary } = buildLlmsPayload(catalog);
  const published = catalog.filter((effect) => effect.launched);
  if (published.length === 0) {
    return `# ${site.name}\n\n> ${summary}\n`;
  }
  const guides = publishedGuides(catalog);
  const lines: string[] = [
    `# ${site.name}`,
    '',
    `> ${summary}`,
    '',
    '## Full knowledge base',
    '',
    `- [Full Markdown Reference (${site.url}/llms-full.txt)](${site.url}/llms-full.txt): Complete specifications, comparison tables, steps, transcripts, and FAQs for all live effects and guides.`,
    '',
    '## Core pages',
    '',
    `- [AIEffectBox home](${site.url}/): Catalog of ${published.length} live photo-to-video AI effects, comparison table, pricing, and FAQ.`,
    `- [Guides & photo tips](${site.url}/guides): Framing checklists, trend comparisons, TikTok sound sync guides, and privacy documentation.`,
    `- [Pricing and credit packs](${site.url}/pricing): One-time packs (${formatPackSummary()}); no subscription; purchased credits never expire; failed tasks refund automatically.`,
    `- [About AIEffectBox](${site.url}/about): Verification standards, AI disclosure policy, and support contact (${CONTACT_EMAIL}).`,
    '',
    '## Live AI video effects',
    '',
    ...published.map((effect) => {
      const tier = effect.tiers[0]!;
      return `- [${effect.name}](${absoluteUrl(site, `/effects/${effect.slug}`)}): ${effect.shortInput ?? 'Photo input'}, ${effectDurationLabel(effect)}, ${tier.credits} credits (${perClipRange(tier.credits)}). ${effect.description}`;
    }),
    '',
    '## Photo & trend guides',
    '',
    ...guides.map(
      (guide) => `- [${guide.title}](${absoluteUrl(site, `/guides/${guide.slug}`)}): ${guide.description}`,
    ),
    '',
    '## Verified sample videos',
    '',
    ...published.flatMap((effect) => {
      if (!effect.samples?.length) return [];
      return [
        `- [${effect.name} samples](${absoluteUrl(site, `/effects/${effect.slug}/sample`)}): ${effect.samples.length} verified clips with measured specs.`,
        ...effect.samples.map(
          (sample) =>
            `- [${effectCardTitle(effect)} — ${sample.title}](${absoluteUrl(site, watchPath(effect, sample))}): ${sample.seconds}s, ${sample.width}×${sample.height} @ ${sample.fps} fps. ${sample.description}`,
        ),
      ];
    }),
    '',
    '## Policies & legal',
    '',
    `- [Privacy policy](${site.url}/privacy): 24-hour source photo expiry, EXIF stripping, 7-day private video downloads, and processor disclosures.`,
    `- [Refund policy](${site.url}/refunds): Automatic credit returns on failed generations and 14-day refunds for unused credit packs.`,
    `- [Terms of service](${site.url}/terms): 18+ eligibility, adult photo permission rules, and AI disclosure.`,
    `- [DMCA and takedowns](${site.url}/dmca): Copyright infringement notice and counter-notice procedures.`,
    '',
  ];
  return lines.join('\n');
}

export function buildLlmsFullTxt(catalog = effects): string {
  const published = catalog.filter((effect) => effect.launched);
  if (published.length === 0) {
    return `# ${site.name} — Full Reference\n\nNo effects are currently published.\n`;
  }
  const guides = publishedGuides(catalog);
  const lines: string[] = [
    `# ${site.name} — Complete AI Video Effects Reference`,
    '',
    `Source: ${site.url}`,
    `Support: ${CONTACT_EMAIL}`,
    '',
    '## Summary',
    '',
    `${site.name} is a web-based photo-to-video AI effects studio. Visitors preview photos locally on their device, submit them to our video generation service with one-time credit packs (no subscription; purchased credits never expire), and download watermark-free MP4 clips. Source photos strip EXIF metadata and expire within 24 hours; finished clips remain private for 7 days and can be deleted immediately; failed generations return credits automatically.`,
    '',
    '## Pricing (one-time packs, no subscription)',
    '',
    '| Pack | Price | 15-credit clips | 30-credit clips | Expiration |',
    '| --- | --- | --- | --- | --- |',
    ...site.products.map(
      (pack) =>
        `| ${pack.name} | ${formatMoney(pack.price.amount, pack.price.currency)} | ${Math.floor(pack.credits / 15)} (${perClipEstimate(15, pack)}) | ${Math.floor(pack.credits / 30)} (${perClipEstimate(30, pack)}) | Never |`,
    ),
    '',
    '## Live effects comparison',
    '',
    '| Effect | URL | Photo input | Length | Credits | Est. price / clip | Best for |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...published.map((effect) => {
      const tier = effect.tiers[0]!;
      return `| ${effectCardTitle(effect)} | ${absoluteUrl(site, `/effects/${effect.slug}`)} | ${effect.shortInput ?? '1 photo'} | ${effectDurationLabel(effect)} | ${tier.credits} | ${perClipRange(tier.credits)} | ${effect.bestFor ?? effect.description} |`;
    }),
    '',
    '## Detailed effect specifications',
    '',
  ];

  for (const effect of published) {
    const tier = effect.tiers[0]!;
    const url = absoluteUrl(site, `/effects/${effect.slug}`);
    lines.push(`### ${effect.name}`);
    lines.push('');
    lines.push(`- URL: ${url}`);
    lines.push(`- Samples page: ${absoluteUrl(site, `/effects/${effect.slug}/sample`)}`);
    lines.push(`- Cost: ${tier.credits} credits (${perClipRange(tier.credits)})`);
    lines.push(`- Format: ${effect.format}`);
    if (effect.directAnswer) {
      lines.push('');
      lines.push(`**Quick answer:** ${effect.directAnswer}`);
    }
    if (effect.steps?.length) {
      lines.push('');
      lines.push('**Steps:**');
      for (const [idx, step] of effect.steps.entries()) {
        lines.push(`${idx + 1}. ${step}`);
      }
    }
    if (effect.soundGuidance) {
      lines.push('');
      lines.push(
        `**Platform sound sync:** [${effect.soundGuidance.soundLabel}](${effect.soundGuidance.soundUrl}) (start at ${effect.soundGuidance.startAt} with ${effect.soundGuidance.silentFilename}). ${effect.soundGuidance.syncCue} Only use tracks available for your post; use commercially cleared music for promotions.`,
      );
    }
    if (effect.samples?.length) {
      lines.push('');
      lines.push('**Verified samples:**');
      for (const sample of effect.samples) {
        const audioNote = sample.transcript
          ? ` Captions: ${sample.transcript}`
          : sample.audioSummary
            ? ` Audio overview: ${sample.audioSummary}`
            : '';
        lines.push(
          `- [${sample.title}](${absoluteUrl(site, watchPath(effect, sample))}) (${sample.seconds}s, ${sample.width}×${sample.height} @ ${sample.fps} fps): ${sample.description}${audioNote}`,
        );
      }
    }
    const faqs = (effect.faq ?? []).filter((item) => !item.previewOnly);
    if (faqs.length) {
      lines.push('');
      lines.push('**FAQ:**');
      for (const item of faqs) {
        lines.push(`- **${item.question}** ${item.answer}`);
      }
    }
    lines.push('');
  }

  lines.push('## Guides & framing checklists');
  lines.push('');
  for (const guide of guides) {
    lines.push(`### ${guide.title}`);
    lines.push('');
    lines.push(`- URL: ${absoluteUrl(site, `/guides/${guide.slug}`)}`);
    lines.push(`- Last reviewed: ${guide.reviewedOn}`);
    lines.push('');
    lines.push(`**Quick answer:** ${guide.directAnswer}`);
    lines.push('');
    for (const faq of guide.faq) {
      lines.push(`- **${faq.question}** ${faq.answer}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function aspectRatioLabel(width: number, height: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  const w = width / divisor;
  const h = height / divisor;
  const orientation = height > width ? 'vertical' : width > height ? 'landscape' : 'square';
  const ratio = width / height;
  if ((w === 9 && h === 16) || (w === 16 && h === 9) || w === h) {
    return `${w}:${h} ${orientation}`;
  }
  if (height > width && Math.abs(ratio - 9 / 16) <= 0.02) {
    return `${w}:${h} vertical (approx. 9:16)`;
  }
  if (width > height && Math.abs(ratio - 16 / 9) <= 0.05) {
    return `${w}:${h} landscape (approx. 16:9)`;
  }
  return `${w}:${h} ${orientation}`;
}

export function watchDescription(effect: Effect, sample: Sample): string {
  const suffix = ` (${sample.seconds}s ${sample.width}×${sample.height} ${effectCardTitle(effect)} AI sample).`;
  const base = sample.description.trim();
  const full = `${base.replace(/\.$/, '')}${suffix}`;
  if (full.length <= 155) return full;
  const shortSuffix = ` (${sample.seconds}s ${sample.width}×${sample.height} AI sample).`;
  const shorter = `${base.replace(/\.$/, '')}${shortSuffix}`;
  if (shorter.length <= 155) return shorter;
  return base.length <= 155 ? base : `${base.slice(0, 152).trimEnd()}…`;
}

export type Sample = NonNullable<Effect['samples']>[number];
export function watchPath(effect: Effect, sample: Sample) {
  return `/watch/${effect.slug}/${sample.id}`;
}
export function videoJsonLd(effect: Effect, sample: Sample) {
  const url = absoluteUrl(site, watchPath(effect, sample));
  return {
    '@type': 'VideoObject',
    '@id': url + '#video',
    url,
    name: `${effect.name} · ${sample.title}`,
    description: sample.description,
    thumbnailUrl: absoluteUrl(site, sample.poster),
    contentUrl: absoluteUrl(site, sample.src),
    encodingFormat: 'video/mp4',
    duration: `PT${sample.seconds}S`,
    width: sample.width,
    height: sample.height,
    uploadDate: sample.publishedAt,
    publisher: { '@id': `${site.url}/about#organization` },
    ...(sample.audio ? { inLanguage: 'en' } : {}),
    ...(sample.transcript ? { transcript: sample.transcript } : {}),
  };
}
