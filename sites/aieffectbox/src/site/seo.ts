import { absoluteUrl, type LlmsPage, type PageMeta, pageHead } from '@shipwords/core/seo';
import site from '../../site.config';
import { type Effect, effects } from './effect-draft';
import { publishedGuides } from './guides';
import { pageModified } from './page-dates';

export const CONTACT_EMAIL = 'support@aieffectbox.com';

export const THEME_COLOR = '#0b1416';
export const DEFAULT_OG_IMAGE = '/santa-camera.webp';
export const DEFAULT_OG_ALT =
  'Illustrated Christmas Eve security-camera view of Santa placing a present under a lit tree';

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

export interface SitePageMeta extends PageMeta {
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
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
    page.ogType && entry.property === 'og:type' ? { ...entry, content: page.ogType } : entry,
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

export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': `${site.url}/about#organization`,
    name: site.name,
    url: site.url,
    logo: absoluteUrl(site, '/logo.svg'),
    email: CONTACT_EMAIL,
  };
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    url: site.url,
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

export function howToJsonLd(name: string, steps: readonly string[], image?: string) {
  return {
    '@type': 'HowTo',
    name,
    ...(image ? { image } : {}),
    step: steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `Step ${index + 1}`,
      text,
    })),
  };
}

export function softwareAppJsonLd(effect: Effect, path: string) {
  const tier = effect.tiers[0];
  const featureList = effect.namedGreeting
    ? [
        'Single room photo input (JPG, PNG, or WebP up to 10 MB)',
        'Spoken English Christmas greeting with 1 to 3 first names',
        `${tier?.seconds ?? 8}-second security-camera style video with native audio`,
        'Automatic source photo expiry within 24 hours and instant dashboard deletion',
        'Automatic credit return on failed generation tasks',
      ]
    : [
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
    screenshot: effect.illustration
      ? absoluteUrl(site, effect.illustration.src)
      : absoluteUrl(site, DEFAULT_OG_IMAGE),
    featureList,
    offers: offersJsonLd(),
    publisher: { '@id': `${site.url}/about#organization` },
  };
}

export function articleJsonLd(article: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  image?: string;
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
    image: article.image ?? absoluteUrl(site, DEFAULT_OG_IMAGE),
    author: organizationJsonLd(),
    publisher: organizationJsonLd(),
  };
}

export function buildSitemapEntries(catalog = effects) {
  const published = catalog.filter((effect) => effect.launched);
  if (published.length === 0) return [];

  const paths = new Set<string>(['/', '/pricing', '/about']);
  for (const effect of published) {
    paths.add(`/effects/${effect.slug}`);
    if (effect.samples?.length) paths.add(`/effects/${effect.slug}/sample`);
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
      .map((tier) => `${tier.name} (${tier.seconds}s, ${tier.credits} credits)`)
      .join('; ');
    return `${effect.name}: ${effect.description} Options: ${tierInfo}.`;
  });

  const summary = [
    'AIEffectBox turns a single uploaded photo (JPG, PNG, or WebP up to 10 MB) into a short AI video clip through your browser.',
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
    ...published.map((effect) => ({
      title: effect.name,
      path: `/effects/${effect.slug}`,
      description: [
        effect.description,
        ...effect.tiers.map((tier) => `${tier.name}: ${tier.seconds}s, ${tier.credits} credits.`),
      ].join(' '),
    })),
    ...published.flatMap((effect) =>
      effect.samples?.length
        ? [
            {
              title: `${effect.name} verified samples`,
              path: `/effects/${effect.slug}/sample`,
              description: `Unedited sample videos and measured file specifications for ${effect.name}.`,
            },
          ]
        : [],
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
        'How accounts, room photos, first names, 24-hour source expiry, and 7-day video retention are handled.',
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
