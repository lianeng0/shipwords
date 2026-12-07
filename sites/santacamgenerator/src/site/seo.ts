import { absoluteUrl, type LlmsPage, type PageMeta, pageHead } from '@shipwords/core/seo';
import site from '../../site.config';
import { publishedGuides } from './guides';
import { pageModified } from './page-dates';
import { DEFAULT_TIER, HERO_ILLUSTRATION, SANTA_SAMPLES, SANTA_SCENES, SITE_LAUNCHED } from './santa-config';

export const CONTACT_EMAIL = 'support@santacamgenerator.com';
export const THEME_COLOR = '#113329';
export const DEFAULT_OG_IMAGE = HERO_ILLUSTRATION.src;
export const DEFAULT_OG_ALT = HERO_ILLUSTRATION.alt;

export const siteIsLive = SITE_LAUNCHED;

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

export function softwareAppJsonLd(name: string, description: string, path: string) {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${absoluteUrl(site, path)}#app`,
    name,
    alternateName: 'SantaCamGenerator AI Santa Cam Video Generator',
    url: absoluteUrl(site, path),
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web',
    inLanguage: 'en',
    description,
    screenshot: absoluteUrl(site, DEFAULT_OG_IMAGE),
    featureList: [
      'Free on-device security-camera and doorbell framing preview before signing in',
      'Single empty room or front-porch photo input (JPG, PNG, or WebP up to 10 MB)',
      'Spoken English Christmas greeting with 1 to 3 children’s first names in order',
      `${DEFAULT_TIER.seconds}-second watermark-free MP4 clip with native spoken audio`,
      'Three camera presets: Living Room, Doorbell Camera, and Indoor Security Camera',
      'Automatic EXIF/GPS stripping, 24-hour source photo expiry, and instant dashboard deletion',
      'Automatic credit return on failed generation tasks',
    ],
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

export function buildSitemapEntries(launched = SITE_LAUNCHED) {
  if (!launched) return [];

  const paths = new Set<string>([
    '/',
    '/santa-doorbell-camera',
    '/santa-security-camera',
    '/samples',
    '/pricing',
    '/about',
    '/privacy',
    '/terms',
    '/refunds',
    '/dmca',
  ]);
  for (const guide of publishedGuides(launched)) {
    paths.add(`/guides/${guide.slug}`);
  }
  return [...paths].map((path) => ({ path, lastmod: pageModified(path) }));
}

export function buildLlmsPayload(launched = SITE_LAUNCHED): { summary: string; pages: LlmsPage[] } {
  if (!launched) {
    return {
      summary:
        'SantaCamGenerator is a browser-based AI Santa Caught on Camera video generator. Live presets, verified samples, guides, and pricing are listed here once published.',
      pages: [],
    };
  }

  const summary = [
    `SantaCamGenerator (santacamgenerator.com) turns one photo of your room or front porch (JPG, PNG, or WebP up to 10 MB) into an ${DEFAULT_TIER.seconds}-second fictional AI Santa caught on camera video with spoken English greetings for 1 to 3 children’s first names.`,
    `Camera presets: ${SANTA_SCENES.map((scene) => `${scene.label} (${scene.path})`).join(', ')}.`,
    `Free on-device camera-frame and spoken-line preview works in any browser with no app download.`,
    `Each ${DEFAULT_TIER.seconds}-second watermark-free clip uses ${DEFAULT_TIER.credits} credits. One-time credit packs (no subscription, purchased credits never expire): ${formatPackSummary()}. Failed tasks return credits automatically.`,
    'Privacy: EXIF/GPS metadata is stripped; uploaded source photos expire within 24 hours; finished clips remain downloadable behind the signed-in owner account for 7 days and can be deleted immediately from the dashboard.',
    'Disclosure: all clips are fictional AI-generated holiday videos, not real security-camera footage.',
  ].join(' ');

  const guidePages: LlmsPage[] = publishedGuides(launched).map((guide) => ({
    title: guide.title,
    path: `/guides/${guide.slug}`,
    description: guide.description,
  }));

  const pages: LlmsPage[] = [
    {
      title: 'Santa Caught on Camera Generator',
      path: '/',
      description: `Create an ${DEFAULT_TIER.seconds}-second AI Santa cam video from one photo of your room with spoken names and a free on-device framing preview.`,
    },
    {
      title: 'Santa Caught on Doorbell Camera Generator',
      path: '/santa-doorbell-camera',
      description:
        'Front-porch and entryway doorbell camera preset (works with a Ring-style doorbell view or phone photo) where Santa leaves a gift and says 1–3 names.',
    },
    {
      title: 'Santa Caught on Security Camera Generator',
      path: '/santa-security-camera',
      description:
        'High-corner indoor security camera preset for living rooms, hallways, and dens — Santa in your house video from one empty room photo.',
    },
    {
      title: 'Verified Santa Cam Samples',
      path: '/samples',
      description: `${SANTA_SAMPLES.length} unedited AI Santa camera sample videos with measured resolution, duration, frame rate, and spoken audio captions.`,
    },
    ...guidePages,
    {
      title: 'Pricing and Credit Packs',
      path: '/pricing',
      description: `One-time credit packs: ${formatPackSummary()}. Purchased credits never expire; failed tasks return credits automatically.`,
    },
    {
      title: 'About SantaCamGenerator',
      path: '/about',
      description:
        'Editorial standards, sample verification, honest AI disclosure policy, and support contact.',
    },
    {
      title: 'Privacy Policy',
      path: '/privacy',
      description:
        'How accounts, room photos, first names, EXIF stripping, 24-hour source expiry, and 7-day video retention are handled.',
    },
    {
      title: 'Refund Policy',
      path: '/refunds',
      description:
        'Automatic credit return for failed tasks and 14-day refund rules for unused credit packs.',
    },
    {
      title: 'Terms of Service',
      path: '/terms',
      description: 'Eligibility (18+), content permissions, credits, and AI output review terms.',
    },
    {
      title: 'DMCA and Takedowns',
      path: '/dmca',
      description: 'Copyright infringement notice and counter-notice procedures.',
    },
  ];

  return { summary, pages };
}
