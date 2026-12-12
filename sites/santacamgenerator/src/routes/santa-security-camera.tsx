import { absoluteUrl } from '@shipwords/core/seo';
import { createFileRoute } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { DEFAULT_TIER, SITE_LAUNCHED } from '~/site/santa-config';
import { SceneLandingView, type ScenePageContent } from '~/site/scene-page';
import { breadcrumbJsonLd, faqJsonLd, siteHead, siteIsLive, softwareAppJsonLd } from '~/site/seo';
import site from '../../site.config';

const SECURITY_CONTENT: ScenePageContent = {
  sceneId: 'security-camera',
  path: '/santa-security-camera',
  kicker: 'Indoor security camera preset',
  h1: 'Santa Caught on Security Camera Generator',
  lead: `Make a realistic Santa in my house video from one high-corner photo of your living room, fireplace, or hallway — an ${DEFAULT_TIER.seconds}-second indoor security-camera AI clip where Santa leaves a gift and says 1 to 3 children’s first names.`,
  breadcrumbLabel: 'Santa Security Camera',
  framingTitle: 'How to frame a Santa cam video of your house',
  framingIntro:
    'Indoor security cameras sit high in a corner looking diagonally across the room. Matching that perspective with your phone gives the most believable “Santa on security camera” look without needing a real camera system.',
  framingRows: [
    [
      'Camera position',
      'High corner or upper doorway looking down toward the tree or hearth',
      'Low sofa-height shot or extreme close-up',
    ],
    [
      'Walkway space',
      'Clear 1–2 meter floor path between entry and Christmas tree',
      'Furniture or clutter blocking the center of frame',
    ],
    [
      'Room lighting',
      'Lit Christmas tree plus one soft table lamp or hallway glow',
      'Pitch-black room or harsh direct camera flash',
    ],
    [
      'Privacy check',
      'Empty room only; keep mirrors, photos, and people out of frame',
      'Children, adults, pets, or reflective glass showing the photographer',
    ],
  ],
  otherScenePath: '/santa-doorbell-camera',
  otherSceneTitle: 'Santa Caught on Doorbell Camera',
  otherSceneDesc:
    'Want Santa arriving on your front porch or entryway instead? Switch to our Doorbell Camera preset.',
  faqTitle: 'Santa on Security Camera FAQ',
  faq: [
    {
      question: 'Do I need an actual home security camera to make a Santa in my house video?',
      answer:
        'No. Simply hold your phone near an upper corner of your living room or hallway and take one wide still photo (JPG, PNG, or WebP up to 10 MB). You can also upload a still snapshot from an indoor home camera.',
    },
    {
      question: 'Will Santa appear inside my exact room layout?',
      answer:
        'Yes. The generator uses your room photo as the fixed first frame and preserves your Christmas tree, fireplace, furniture, and room lighting while animating Santa entering, placing a present, and speaking your child’s name.',
    },
    {
      question: 'How many children’s names can Santa say on the security camera clip?',
      answer:
        'Up to three first names in the order you enter them, spoken aloud in English — for example, “Merry Christmas, Clay, Noah, and Leo!”',
    },
    {
      question: 'How long are my house photo and finished video stored?',
      answer:
        'Photos are previewed locally on your device first, EXIF/GPS metadata is stripped on upload, source photos expire within 24 hours, and you can delete task media immediately from your dashboard.',
    },
  ],
};

export const Route = createFileRoute('/santa-security-camera')({
  loader: async () => {
    const { test, checkout } = await getAvailability();
    const available = SITE_LAUNCHED || test;
    return { available, test, checkout };
  },
  head: ({ loaderData }) => {
    const title = 'Santa on Security Camera Video Generator — SantaCamGenerator';
    const description = `Create a Santa caught on security camera video of your house from one empty room photo. ${DEFAULT_TIER.seconds}s AI MP4 with spoken children’s names and free on-device frame preview.`;
    return siteHead({
      title,
      description,
      path: '/santa-security-camera',
      image: absoluteUrl(site, '/samples/santa-living-room.webp'),
      imageAlt: 'Verified AI sample of Santa caught on an indoor home security camera',
      imageWidth: 1344,
      imageHeight: 768,
      noindex: !siteIsLive,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: SECURITY_CONTENT.breadcrumbLabel, path: '/santa-security-camera' },
        ]),
        ...(siteIsLive
          ? [
              softwareAppJsonLd(
                'Santa Caught on Security Camera Generator',
                description,
                '/santa-security-camera',
                loaderData?.checkout,
              ),
              faqJsonLd(SECURITY_CONTENT.faq),
            ]
          : []),
      ],
    });
  },
  component: SecurityCameraPage,
});

function SecurityCameraPage() {
  const { available, test, checkout } = Route.useLoaderData();
  return (
    <SceneLandingView content={SECURITY_CONTENT} available={available} test={test} checkout={checkout} />
  );
}
