import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { DEFAULT_TIER, SITE_LAUNCHED } from '~/site/santa-config';
import { SceneLandingView, type ScenePageContent } from '~/site/scene-page';
import { breadcrumbJsonLd, faqJsonLd, siteHead, siteIsLive, softwareAppJsonLd } from '~/site/seo';
import site from '../../site.config';

const DOORBELL_CONTENT: ScenePageContent = {
  sceneId: 'doorbell-camera',
  path: '/santa-doorbell-camera',
  kicker: 'Doorbell camera preset',
  h1: 'Santa Caught on Doorbell Camera Generator',
  lead: `Turn one photo of your front porch, doorstep, or entryway into an ${DEFAULT_TIER.seconds}-second AI Santa doorbell camera video — works with a Ring-style doorbell view or a simple phone photo, with Santa speaking 1 to 3 children’s first names.`,
  breadcrumbLabel: 'Santa Doorbell Camera',
  framingTitle: 'How to frame a front-porch doorbell photo',
  framingIntro:
    'A realistic Santa on doorbell camera clip starts with a clean, slightly wide angle of your porch or entryway. Works with a Ring-style doorbell view screenshot or a regular phone photo taken near doorbell height.',
  framingRows: [
    [
      'Camera height',
      'Chest-to-shoulder height beside the front door frame',
      'Ground-level angle or pointing straight down at the mat',
    ],
    [
      'Porch space',
      'Clear doormat or stoop space where Santa can set a present',
      'Large packages or bikes blocking the whole entry',
    ],
    [
      'Porch lighting',
      'Warm porch sconce or holiday door lights turned on',
      'Pitch-black yard with zero porch illumination',
    ],
    [
      'Privacy check',
      'Empty porch; keep house numbers, license plates, and people out of frame',
      'Kids, neighbors, car plates, or visible address plaques',
    ],
  ],
  otherScenePath: '/santa-security-camera',
  otherSceneTitle: 'Santa Caught on Security Camera',
  otherSceneDesc:
    'Prefer an indoor living-room, fireplace, or hallway camera angle? Switch to our Indoor Security Camera preset.',
  faqTitle: 'Santa Doorbell Camera FAQ',
  faq: [
    {
      question: 'Does this work with a Ring-style doorbell camera photo?',
      answer:
        'Yes. You can upload a still frame saved from a Ring-style doorbell view or simply snap a wide photo of your front porch on your phone (JPG, PNG, or WebP up to 10 MB).',
    },
    {
      question: 'What happens in a Santa on doorbell camera video?',
      answer: `Keeping your exact porch and doorway steady, Santa steps into the doorbell view, sets a wrapped present beside your door, looks toward the lens, and says “Merry Christmas” followed by 1 to 3 children’s first names in an ${DEFAULT_TIER.seconds}-second clip.`,
    },
    {
      question: 'Should I hide my house number or street before uploading?',
      answer:
        'Yes — for family privacy, frame your front porch without visible street numbers, car license plates, or people. Location/EXIF metadata is stripped automatically and source photos expire within 24 hours.',
    },
    {
      question: 'Is the Santa caught on doorbell camera video real footage?',
      answer:
        'No. It is a fictional AI-generated holiday video made for family fun. When posting publicly (such as with #santadoorbellcam on TikTok), label it as AI-generated.',
    },
  ],
};

export const Route = createFileRoute('/santa-doorbell-camera')({
  loader: async () => {
    const { test, checkout } = await getAvailability();
    const available = SITE_LAUNCHED || test;
    return { available, test, checkout };
  },
  head: ({ loaderData }) => {
    const title = 'Santa Doorbell Camera Video Generator — SantaCamGenerator';
    const description = `Create a Santa caught on doorbell camera AI video from one front-porch or entryway photo. Speaks 1–3 children’s names in an ${DEFAULT_TIER.seconds}s MP4 with free on-device preview.`;
    return siteHead({
      title,
      description,
      path: '/santa-doorbell-camera',
      image: absoluteUrl(site, '/samples/santa-entryway.webp'),
      imageAlt: 'Verified AI sample of Santa caught on a front-entryway doorbell camera',
      imageWidth: 1344,
      imageHeight: 768,
      noindex: !siteIsLive,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: DOORBELL_CONTENT.breadcrumbLabel, path: '/santa-doorbell-camera' },
        ]),
        ...(siteIsLive
          ? [
              softwareAppJsonLd(
                'Santa Caught on Doorbell Camera Generator',
                description,
                '/santa-doorbell-camera',
                loaderData?.checkout,
              ),
              faqJsonLd(DOORBELL_CONTENT.faq),
            ]
          : []),
      ],
    });
  },
  component: DoorbellCameraPage,
});

function DoorbellCameraPage() {
  const { available, test, checkout } = Route.useLoaderData();
  return (
    <SceneLandingView content={DOORBELL_CONTENT} available={available} test={test} checkout={checkout} />
  );
}
