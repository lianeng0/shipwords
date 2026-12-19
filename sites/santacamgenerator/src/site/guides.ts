import { pageModified } from './page-dates';
import { CHILD_NAME_LIMIT, DEFAULT_TIER, SITE_LAUNCHED, STARTING_PRICE } from './santa-config';

export interface GuideTable {
  head: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface GuideSection {
  heading: string;
  paragraphs: readonly string[];
  table?: GuideTable;
  bullets?: readonly string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface SiteGuide {
  slug: string;
  kicker: string;
  title: string;
  seoTitle?: string;
  description: string;
  directAnswer: string;
  ctaPath: '/' | '/santa-doorbell-camera' | '/santa-security-camera';
  ctaLabel: string;
  ctaShowsPrice?: boolean;
  pausedCtaLabel?: string;
  publishedOn: string;
  reviewedOn: string;
  sections: readonly GuideSection[];
  faq: readonly GuideFaq[];
}

export const SITE_GUIDES: readonly SiteGuide[] = [
  {
    slug: 'how-to-make-santa-caught-on-camera-video',
    kicker: 'Step-by-step tutorial',
    title: 'How to Make a Santa Caught on Camera Video (From One Room Photo)',
    description:
      'Step-by-step guide to catching Santa on camera from a single living room or porch photo — camera angles, lighting, spoken child names, and TikTok posting tips.',
    directAnswer: `Take one wide photo of your empty living room, Christmas tree, or front porch from an upper corner or doorway, preview the camera frame for free in your browser, enter 1 to 3 children’s first names, and generate an ${DEFAULT_TIER.seconds}-second fictional Santa Cam MP4 with spoken English audio.`,
    ctaPath: '/',
    ctaLabel: 'Open Santa Cam Generator',
    publishedOn: '2026-12-08',
    reviewedOn: pageModified('/guides/how-to-make-santa-caught-on-camera-video'),
    sections: [
      {
        heading: '1. Choose a believable camera angle (no real security camera needed)',
        paragraphs: [
          'You do not need an actual home security system or doorbell subscription to make a convincing “how to catch Santa on camera” clip. A standard phone photo shot from slightly above eye level looks just like a fixed indoor cam or front-entry camera.',
          'Pick the preset that matches your shot: use Living Room / Tree for a wide view beside your fireplace or tree, Doorbell Camera for a front porch or stoop (works with a Ring-style doorbell view as well as a phone shot), or Indoor Security Cam for a high corner looking across a hallway or den.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            [
              'Camera height',
              'Eye level or higher, from a corner or doorway',
              'Low floor shots or tight close-ups',
            ],
            [
              'Floor path',
              '1–2 meters of open space beside the tree or door',
              'Furniture or toys blocking the center',
            ],
            [
              'Evening light',
              'Christmas tree lights plus one dim lamp or porch light',
              'Pitch darkness or harsh phone flash',
            ],
            ['Who is in frame', 'Empty room or porch only', 'Children, adults, pets, or mirror reflections'],
            [
              'File format',
              'Clear JPG, PNG, or WebP (up to 10 MB)',
              'Blurry screenshots or heavy watermarks',
            ],
          ],
        },
      },
      {
        heading: '2. Preview your frame for free and enter 1 to 3 first names',
        paragraphs: [
          `Drop your photo into SantaCamGenerator to test the security-camera framing locally on your device — nothing uploads until you sign in and generate. Next, enter up to three children’s first names (1–2 words, up to ${CHILD_NAME_LIMIT} characters each) in the exact order you want Santa to say them.`,
          'The studio displays Santa’s exact spoken English line on screen before you spend credits — for example, “Merry Christmas, Maya and Liam!” — so you can double-check spelling and order.',
        ],
      },
      {
        heading: '3. Generate, check audio, and share on TikTok or family chats',
        paragraphs: [
          `Each ${DEFAULT_TIER.seconds}-second clip uses ${DEFAULT_TIER.credits} credits from a one-time credit pack (no subscription, and failed generations return credits automatically). Once ready, download the watermark-free MP4 from your dashboard and watch it with sound first to make sure every name sounds crisp.`,
          'When posting your clip to TikTok, Reels, or Shorts, pair it with a natural search-style caption and turn on the platform’s AI-generated content label so viewers know it is holiday fun rather than real surveillance footage.',
        ],
        bullets: [
          'Suggested video title / caption: “Santa caught on camera in our living room 🎅” or “Santa caught on our front doorbell camera on Christmas Eve 🎄”',
          'Aligned hashtags to help families discover your clip: #santacam #santacaughtoncamera #santadoorbellcam #caughtoncamera',
          'Best reaction tip: mirror the MP4 to your living-room TV on Christmas morning with the volume up before opening presents.',
        ],
      },
    ],
    faq: [
      {
        question: 'How do you catch Santa on camera without buying a security camera?',
        answer:
          'Stand on a step stool or hold your phone high in a corner of your living room or near the front door, snap one wide evening photo of the empty space, and upload it to SantaCamGenerator to create a fixed-camera AI clip.',
      },
      {
        question: 'Can I preview my room photo before paying?',
        answer:
          'Yes. Photo selection and the on-device security-camera frame and greeting preview are completely free and stay inside your browser until you decide to generate.',
      },
      {
        question: 'Should I take a horizontal or vertical photo for TikTok?',
        answer:
          'Both work — the generator adapts to your photo’s aspect ratio. Use a vertical photo for full-screen TikTok and Reels, or a wide horizontal photo for classic living-room security-camera playback on a TV.',
      },
    ],
  },
  {
    slug: 'santa-caught-on-camera-in-real-life',
    kicker: 'AI sample & honest guide',
    title: 'Santa Caught on Camera in Real Life: Real Footage vs. AI Sample',
    seoTitle: 'Santa Caught on Camera in Real Life? Real vs. AI Footage',
    description:
      'Is the Santa footage real? See an unedited AI Santa clip, learn how it was made from 1 room photo, and preview your own Christmas Eve video free — no app.',
    directAnswer:
      'A Santa sighting on a doorbell or security camera is either staged in costume, edited with a 2D overlay, or generated with AI. The unedited AI sample on this page was made from one empty room photo — no app download needed.',
    ctaPath: '/',
    ctaLabel: 'Make Your Own Santa Cam Video',
    ctaShowsPrice: true,
    pausedCtaLabel: 'Preview Your Room Photo Free',
    publishedOn: '2026-12-08',
    reviewedOn: pageModified('/guides/santa-caught-on-camera-in-real-life'),
    sections: [
      {
        heading: 'Why “Santa caught on camera” clips look so real today',
        paragraphs: [
          'A timestamp and a fixed camera angle alone cannot tell you how a clip was made. Three common methods are a parent or neighbor in a Santa suit walking past a real camera, a 2D green-screen Santa sticker pasted on top of a photo, or a modern AI photo-to-video clip generated from an empty room photo.',
          'AI generation looks noticeably more natural than old sticker apps because Santa interacts with the room’s actual floor lighting, shadows, and Christmas tree glow — and can even speak a short English greeting using your child’s name.',
        ],
        table: {
          head: ['Method', 'How it works', 'Realism & audio', 'Transparency note'],
          rows: [
            [
              'Parent in a costume',
              'Someone dresses up and walks past a real indoor or doorbell camera',
              'Natural lighting, requires buying/storing a suit',
              'Staged family prank',
            ],
            [
              'Sticker / overlay apps',
              'Pastes a pre-recorded 2D Santa clip over a static photo',
              'Flat lighting, no personalized spoken names',
              'Composited overlay',
            ],
            [
              'AI Santa Cam (SantaCamGenerator)',
              'Generates an 8s fictional video directly from one empty room or porch photo',
              'Matches your room layout + speaks 1–3 children’s first names',
              'Fictional AI-generated video (disclose publicly)',
            ],
          ],
        },
      },
      {
        heading: 'Our clear AI-generated disclosure policy',
        paragraphs: [
          'SantaCamGenerator exists for joyful family storytelling, never to deceive strangers or pass off synthetic video as real evidence. Every sample on our site and every finished download is AI-generated holiday fiction.',
          'When sharing clips outside your immediate family — especially on TikTok, YouTube Shorts, Instagram Reels, or neighborhood forums — always enable the platform’s AI content label or mention “AI-generated” in your caption.',
        ],
      },
      {
        heading: 'Keeping family clips private and age-appropriate',
        paragraphs: [
          'Upload a photo of the empty room or front porch only — never include children, faces, house numbers, or personal mail in frame. For extra peace of mind, SantaCamGenerator strips GPS/EXIF metadata on upload, expires source photos within 24 hours, and lets you delete task media immediately from your dashboard.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is a SantaCamGenerator video real security-camera footage?',
        answer:
          'No. Every clip created on SantaCamGenerator is fictional AI-generated video produced from your room or porch photo for playful Christmas storytelling.',
      },
      {
        question: 'Do I have to label my Santa Cam video as AI on TikTok?',
        answer:
          'Yes — when posting publicly on social platforms where viewers could mistake the clip for real footage, turn on the AI-generated label or note that it was made with AI in the description.',
      },
      {
        question: 'Why do real-looking AI Santa clips work better with an empty room photo?',
        answer:
          'Starting from a clean, empty photo of your actual living room or doorway keeps your family out of the upload while preserving your real Christmas tree, fireplace, or porch layout.',
      },
    ],
  },
  {
    slug: 'christmas-eve-santa-camera',
    kicker: 'Christmas Eve checklist',
    title: 'Christmas Eve Santa Camera: A Family Filming Checklist',
    description:
      'Plan a Christmas Eve Santa video before bedtime. Check tree lighting, leave space for a gift, rehearse the spoken names and save the clip for Christmas morning.',
    publishedOn: '2026-12-12',
    reviewedOn: pageModified('/guides/christmas-eve-santa-camera'),
    directAnswer:
      'Take an empty room photo while the tree lights and a nearby lamp are on. Leave a clear path to the tree, check the names in the preview and play the saved AI clip on the device you’ll use in the morning.',
    ctaPath: '/',
    ctaLabel: 'Preview my Christmas Eve photo',
    sections: [
      {
        heading: 'Before dinner, choose the spot for the gift',
        paragraphs: [
          'Take two photos from the same doorway. In the first, frame the whole tree. In the second, tilt down until you see the edge of the rug and the floor under the branches. Pick the one where you can follow an unobstructed path from the edge of the picture to the tree.',
          'If you plan to put out a real present later, take the picture before you set it down. The generated gift can differ in size, wrapping and position. A little open floor gives the scene room to change.',
        ],
      },
      {
        heading: 'After dark, check the shadows',
        paragraphs: [
          'Turn off the flash and take a test photo with the tree lights on. If the floor disappears into shadow, bounce a lamp off the wall behind the phone. Look for reflections of people in the windows, TV and ornaments before choosing the photo.',
          'Use the free camera preview to check the crop. Evening Color, Warm Low-Light and Night-Cam IR are preview filters. They do not set the style of the finished video.',
        ],
      },
      {
        heading: 'Before bedtime, test the sound and save a copy',
        paragraphs: [
          'Check the spelling and order of the first names with a parent or guardian. The preview shows the greeting in text. If you have credits, generate the clip early enough to listen to the pronunciation and review the scene.',
          'Download the MP4 from your dashboard within seven days. Play the local copy once with the volume low, then test the TV or tablet you plan to use. Label the video as AI-generated if you share it publicly.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I make the clip without a security camera?',
        answer:
          'Yes. A phone photo taken from a high shelf or doorway works. Keep the phone level and leave people out of the frame.',
      },
      {
        question: 'Should I leave the tree lights on overnight?',
        answer:
          'You only need the lights for the photo. Once you have checked the image, you can switch them off.',
      },
    ],
  },
  {
    slug: 'photo-privacy',
    kicker: 'Privacy & safety',
    title: 'Photo Privacy, EXIF Stripping, and 24-Hour Deletion Guide',
    description:
      'How SantaCamGenerator protects room photos, porch photos, and first names: on-device previews, EXIF/GPS stripping, 24-hour photo expiry, and instant deletion.',
    directAnswer:
      'Photo previews stay entirely in your browser until you start a task, and GPS/EXIF metadata is stripped automatically before upload. Uploaded source photos expire within 24 hours, finished clips stay behind your signed-in account for seven days, and clicking Delete media in your dashboard revokes access immediately.',
    ctaPath: '/',
    ctaLabel: 'Return to Santa Cam Generator',
    publishedOn: '2026-12-08',
    reviewedOn: pageModified('/guides/photo-privacy'),
    sections: [
      {
        heading: 'Retention timeline at a glance',
        paragraphs: [
          'Every uploaded photo and finished Santa clip sits behind signed-in, owner-verified routes with private no-store headers — never in a public feed or gallery.',
        ],
        table: {
          head: ['Item', 'Access & retention window', 'Early removal'],
          rows: [
            [
              'Free on-device frame preview',
              'Stays in browser memory only; never uploaded before submit',
              'Click Remove photo',
            ],
            [
              'Uploaded room or porch photo',
              'EXIF/GPS stripped; stops being accessible within 24 hours',
              'Delete media in dashboard',
            ],
            [
              'Provider fetch link',
              'Short-lived, single-task authorization token',
              'Revoked immediately on deletion',
            ],
            [
              'Finished 8s MP4 clip',
              'Downloadable by the signed-in owner for 7 days',
              'Delete media revokes immediately',
            ],
          ],
        },
      },
      {
        heading: 'Family safety rules before you upload',
        paragraphs: [
          'Always upload a photo of the empty room or porch on its own — never upload photos of children, people, license plates, house numbers, or personal mail. Provide first names only, with parent or guardian permission.',
          'Clicking Delete media in your dashboard immediately revokes download links, blocks unsent completion emails, and schedules storage purge. Copies you have already downloaded to your device or records retained by upstream generation providers under their own policies are outside SantaCamGenerator’s direct control.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does SantaCamGenerator publish my room photo or finished Santa video?',
        answer:
          'No. Finished videos require signing into the account that created the task and are never added to a public gallery.',
      },
      {
        question: 'What happens if I preview a photo and close the tab without generating?',
        answer:
          'Nothing is uploaded when you preview a photo on-device. Even if a file uploaded before an abandoned submission, automated cleanup sweeps expired source photos within 24 hours.',
      },
    ],
  },
];

export function legacyGuideSlug(slug: string) {
  switch (slug) {
    case 'santa-caught-on-camera-real-life':
      return 'santa-caught-on-camera-in-real-life';
    case 'photo-privacy-exif-and-24-hour-deletion':
      return 'photo-privacy';
    default:
      return undefined;
  }
}

export function findGuide(slug: string): SiteGuide | undefined {
  return SITE_GUIDES.find((guide) => guide.slug === slug);
}

export function guideCtaLabel(guide: SiteGuide, checkout: boolean): string {
  if (!checkout) return guide.pausedCtaLabel ?? guide.ctaLabel;
  return guide.ctaShowsPrice ? `${guide.ctaLabel} (${STARTING_PRICE})` : guide.ctaLabel;
}

export function publishedGuides(launched = SITE_LAUNCHED): readonly SiteGuide[] {
  return launched ? SITE_GUIDES : [];
}

export function visibleGuides(): readonly SiteGuide[] {
  return SITE_GUIDES;
}
