import { CHILD_NAME_LIMIT, effects, launchEffect } from './effect-draft';
import { pageModified } from './page-dates';

const launchTier = launchEffect.tiers[0];
const launchSeconds = launchTier?.seconds ?? 8;
const launchCredits = launchTier?.credits ?? 30;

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
  description: string;
  directAnswer: string;
  effectSlug: string;
  publishedOn: string;
  reviewedOn: string;
  sections: readonly GuideSection[];
  faq: readonly GuideFaq[];
}

const primarySlug = (effects.find((entry) => entry.launched) ?? launchEffect).slug;

export const SITE_GUIDES: readonly SiteGuide[] = [
  {
    slug: 'santa-camera-room-photo',
    kicker: 'Framing guide',
    title: 'How to take a photo for a Santa camera clip',
    description:
      'Camera angle, room lighting, and framing tips so one still photo produces a believable Christmas Eve Santa security-camera video.',
    directAnswer:
      'Stand near an upper corner or doorway and shoot a wide, steady photo of your empty living room with a clear floor path beside the Christmas tree or fireplace. Keep the tree lights or one soft lamp on, leave people and mirrors out of frame, and upload a JPG, PNG, or WebP file up to 10 MB.',
    effectSlug: 'santa-caught-on-camera-generator',
    publishedOn: '2026-12-03',
    reviewedOn: pageModified('/guides/santa-camera-room-photo'),
    sections: [
      {
        heading: 'Pick a high, wide corner angle',
        paragraphs: [
          'Real indoor security cameras sit slightly above eye level in a corner or near a doorway. Taking your room photo from a high corner creates natural floor depth and gives Santa room to enter and place a gift without crowding the frame.',
          'Hold the phone steady and avoid extreme portrait zoom. Include the floor in front of the Christmas tree, hearth, or front entry so the gift lands cleanly in view.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Camera angle', 'Corner or doorway, eye level or higher', 'Low floor angle or tight close-up'],
            [
              'Floor space',
              'Open 1–2 meter path near tree or hearth',
              'Cluttered foreground blocking the tree',
            ],
            ['Lighting', 'Tree lights plus one soft nearby lamp', 'Pitch-black room or harsh camera flash'],
            ['Subjects in frame', 'Empty room only', 'Children, adults, pets, or family mirrors'],
            ['File format', 'Clear JPG, PNG, or WebP (≤ 10 MB)', 'Blurry screenshots or heavy watermarks'],
          ],
        },
      },
      {
        heading: 'Keep evening light warm and readable',
        paragraphs: [
          'Turn off bright overhead ceiling lights if you want a late-night Christmas Eve look, but leave the Christmas tree lights and one dim hallway or table lamp glowing. Complete darkness hides room edges and makes motion look muddy.',
          'Before uploading, glance around the frame for mail, school badges, house numbers, or reflective glass showing someone holding the phone.',
        ],
      },
      {
        heading: 'Test the crop on your device first',
        paragraphs: [
          'The photo picker on the Santa Caught on Camera Generator previews your image locally in your browser. Nothing is uploaded until you sign in and start a generation task, so you can compare two or three angles freely.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I shoot the room photo on my phone instead of a real security camera?',
        answer:
          'Yes. Any phone photo in JPG, PNG, or WebP up to 10 MB works well, especially when shot from a high corner with warm evening lighting.',
      },
      {
        question: 'Should my child be in the room photo?',
        answer:
          'No. Always use a still photo of the empty room on its own. Keep children, adults, reflections, and personal details out of the image.',
      },
      {
        question: 'Landscape or vertical phone photo?',
        answer:
          'A wide horizontal photo usually gives the clearest doorway-to-tree path for a home-camera look, though any sharp room photo up to 10 MB is accepted.',
      },
    ],
  },
  {
    slug: 'santa-caught-on-camera-guide',
    kicker: 'Effect overview',
    title: 'Santa Camera Guide: Names, Audio & Privacy',
    description:
      'Everything to know before generating a personalized Santa security-camera clip: 1 to 3 spoken first names, clip length, credits, and honest AI disclosure.',
    directAnswer: `AIEffectBox’s ${launchEffect.name} turns one room photo into a ${launchSeconds}-second fictional Christmas Eve clip with spoken English audio. You enter one to three children’s first names, preview the exact greeting line on screen before generating, and download the finished clip from your dashboard for seven days.`,
    effectSlug: 'santa-caught-on-camera-generator',
    publishedOn: '2026-12-06',
    reviewedOn: pageModified('/guides/santa-caught-on-camera-guide'),
    sections: [
      {
        heading: 'How the spoken greeting formats 1 to 3 names',
        paragraphs: [
          `Enter first names only — up to three names, 1–2 words and up to ${CHILD_NAME_LIMIT} characters each — in the exact order you want Santa to say them. The generator builds one short spoken English line and displays it on the page before you start a task.`,
        ],
        table: {
          head: ['Names entered', 'Spoken greeting line'],
          rows: [
            ['1 child (Maya)', '“Merry Christmas, Maya!”'],
            ['2 children (Maya, Liam)', '“Merry Christmas, Maya and Liam!”'],
            ['3 children (Maya, Liam, Zoë)', '“Merry Christmas, Maya, Liam, and Zoë!”'],
          ],
        },
      },
      {
        heading: 'Credits, failed tasks, and review before sharing',
        paragraphs: [
          `Each Santa clip uses ${launchCredits} credits from a one-time credit pack. Purchased credits never expire and work across effects on AIEffectBox. If a generation task fails, the ${launchCredits} credits return automatically to your account balance.`,
          'Because AI video and speech synthesis can occasionally slip on unusual spellings or room geometry, watch the finished clip with sound before showing it to your family or sharing it online.',
        ],
      },
      {
        heading: 'Share responsibly as AI-generated holiday fiction',
        paragraphs: [
          'The clip is designed as playful Christmas Eve storytelling, not genuine surveillance footage. When posting publicly on social media or group chats where viewers might mistake it for a real home-camera recording, label it clearly as AI-generated.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can Santa speak languages other than English?',
        answer:
          'Right now the spoken greeting is delivered in English. Accented Latin letters in first names (such as Élodie or Zoë) are supported.',
      },
      {
        question: 'Are the children’s names sent to the video provider?',
        answer:
          'Yes. When you start a Santa clip, your room photo and the first names you entered are sent to the configured video generation service to produce the spoken greeting. Enter first names only—never surnames or contact details.',
      },
      {
        question: 'What happens if a name is mispronounced or a render fails?',
        answer:
          'Tasks that end in technical failure return their credits automatically. For completed clips, review the result before sharing; unused credit pack refunds follow our refund policy.',
      },
    ],
  },
  {
    slug: 'photo-privacy',
    kicker: 'Privacy & safety',
    title: 'Photo privacy and 24-hour deletion guide',
    description:
      'How AIEffectBox handles room and cast photos, captions, first names, 24-hour source expiry, 7-day video downloads, and instant dashboard deletion.',
    directAnswer:
      'Photo previews stay entirely on your device until you start a task. Once uploaded, source photos expire from AIEffectBox within 24 hours, finished videos remain downloadable behind your signed-in account for seven days, and clicking Delete media in your dashboard revokes access immediately.',
    effectSlug: primarySlug,
    publishedOn: '2026-12-03',
    reviewedOn: pageModified('/guides/photo-privacy'),
    sections: [
      {
        heading: 'Retention timeline at a glance',
        paragraphs: [
          'Every photo and finished clip is kept behind signed-in, owner-checked routes with private no-store headers—never in a public gallery.',
        ],
        table: {
          head: ['Item', 'Access & retention window', 'Early removal'],
          rows: [
            [
              'Local photo preview',
              'On this device until you generate. A checkout draft can be restored in this tab for 30 minutes.',
              'Click Remove photo',
            ],
            [
              'Uploaded source photo',
              'Stops being accessible within 24 hours of upload',
              'Delete media in dashboard',
            ],
            [
              'Provider fetch link',
              'Short-lived, task-scoped authorization token',
              'Revoked on task deletion',
            ],
            [
              'Finished video download',
              'Available to the signed-in owner for 7 days',
              'Delete media revokes immediately',
            ],
          ],
        },
      },
      {
        heading: 'Permissions and family safety rules',
        paragraphs: [
          'Only upload photos you have permission to use. For the Santa Caught on Camera Generator, upload a photo of the room by itself—never a child’s photo—and enter only first names with parent or guardian permission.',
          'For single-photo adult portrait effects (Stepping Into 2027, Rainbow Breath, JT DOD Dance), upload one photo of yourself or an adult who gave permission—never celebrities, public figures, or anyone under 18. For phone-store celebrations, use two or three photos with permission from everyone pictured. We record consent with the account, time, and template. Single-photo portrait effects and phone-store celebrations send your photos to MiniMax H3; JT DOD Dance sends your photo through Yir to Kling 4.0 Flash.',
          'Captions and names are cleared when task media is purged. See our privacy policy for the timing. Clear a restored draft or sign out to remove saved checkout data.',
        ],
      },
      {
        heading: 'Deleting media before expiry',
        paragraphs: [
          'Open your Dashboard and click Delete media on any task to immediately revoke download links, block completion emails, and schedule storage removal. Tasks still waiting in the queue are canceled and refunded automatically; tasks already generating with the upstream provider remove access immediately and return credits only if generation fails.',
          'Photo location/EXIF metadata is stripped on-device and server-side on upload. Copies you have already downloaded to your device or records held by third-party generation providers under their own policies are outside AIEffectBox’s direct control.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does AIEffectBox publish my photo or finished video?',
        answer:
          'No. Downloads require signing into the account that created the task and are never published to a public feed.',
      },
      {
        question: 'What happens if I upload a photo and close the tab without generating?',
        answer:
          'Selecting a photo only previews it locally. Even if an upload started before a failed or abandoned submission, our background cleanup sweeps expired source photos within 24 hours.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-photo-dance',
    kicker: 'Portrait guide',
    title: 'How to choose a photo for Photo Dance',
    description:
      'Lighting, framing, and file guidelines for creating a 720 × 1280 vertical dance video from a single portrait photo.',
    directAnswer:
      'Choose a sharp, front-facing JPG, PNG, or WebP portrait (up to 10 MB) showing one clearly lit person with even lighting on both sides of the face and an uncluttered background.',
    effectSlug: 'photo-dance',
    publishedOn: '2026-12-02',
    reviewedOn: pageModified('/guides/choose-a-photo-for-photo-dance'),
    sections: [
      {
        heading: 'Portrait checklist',
        paragraphs: [
          'Start with a sharp portrait of one person facing the camera. Make sure the face is clearly visible, unobstructed by sunglasses or hands, and lit evenly on both sides.',
          'Choose a JPG, PNG, or WebP file up to 10 MB. Use the on-device preview to check framing before starting a video.',
        ],
        table: {
          head: ['Check', 'Recommended', 'Avoid'],
          rows: [
            ['People in frame', 'One centered person', 'Group photos or background crowds'],
            ['Face visibility', 'Front-facing, clear features', 'Heavy side profile or sunglasses'],
            ['Lighting', 'Even indoor or daylight', 'Strong backlight or deep shadows'],
            ['Output format', '720 × 1280 vertical MP4, 30 fps', 'Heavily compressed thumbnails'],
          ],
        },
      },
    ],
    faq: [
      {
        question: 'What file types work for Photo Dance?',
        answer: 'JPG, PNG, and WebP images up to 10 MB.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-jt-dod-dance',
    kicker: 'Photo guide',
    title: 'How to take a photo for JT DOD Dance AI',
    description:
      'Framing, lighting, and TikTok sound-sync tips for turning one full-body adult photo into a 10-second vertical JT DOD dance video.',
    directAnswer:
      'Use one bright, front-facing full-body JPG, PNG, or WebP photo (up to 10 MB) of a single adult standing head to shoes with clear space above the head, floor visible under both shoes, and arms separated slightly from the torso. Every task includes both an original beat MP4 and a silent MP4 (jt-dod-silent.mp4) ready for TikTok.',
    effectSlug: 'jt-dod-dance',
    publishedOn: '2026-12-17',
    reviewedOn: pageModified('/guides/choose-a-photo-for-jt-dod-dance'),
    sections: [
      {
        heading: 'Full-body framing checklist',
        paragraphs: [
          'The 10-second JT DOD routine includes springy hops, high knee lifts, a parallel diagonal arm sweep, and a deep wide squat bounce. Leaving headroom above the dancer and open floor around both shoes keeps every move cleanly inside the 720 × 1280 vertical frame.',
          'Both indoor studios and wider outdoor settings work well as long as the camera faces the person directly and lighting is even across the face and outfit.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One centered adult', 'Group shots or overlapping bystanders'],
            ['Framing', 'Full body head to shoes with headroom', 'Waist-up crops or cut-off feet'],
            ['Pose', 'Standing front-facing, hands visible', 'Crossed arms, sitting, or side profile'],
            ['Lighting', 'Even daylight or indoor studio light', 'Heavy backlight or motion blur'],
            [
              'Output files',
              '10s 720 × 1280 @ 24 fps beat + silent MP4',
              'Low-res screenshots with watermarks',
            ],
          ],
        },
      },
      {
        heading: 'Adding the sound in TikTok',
        paragraphs: [
          'Because copyrighted recordings are not bundled into the download, AIEffectBox delivers two files per task: a ready-to-share MP4 with an original instrumental beat, plus jt-dod-silent.mp4 with zero audio track.',
          'To pair the clip with the viral TikTok sound available for your post, open our direct TikTok DOD sound link (or scan the QR code on desktop), tap Use this sound, upload jt-dod-silent.mp4, use TikTok’s scissors tool to start the sound at 0:02 (2 seconds) so the first strong downbeat aligns with the opening step and knee lift, and enable the AI-generated label before posting.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does the photo need to show shoes?',
        answer:
          'Yes. A full-body shot from head to shoes gives the cleanest hops, high knees, and wide squat finish.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'What if the portrait check rejects my clip?',
        answer:
          'Every render passes an automated portrait swap check before delivery. If a swap fails, all 15 credits return automatically to your balance.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-stepping-into-2027',
    kicker: 'Photo guide',
    title: 'How to choose a photo for Stepping Into 2027 AI',
    description:
      'Framing, lighting, and wardrobe tips for turning one adult photo into an 8-second Burn 2026 / Stepping Into 2027 New Year AI video.',
    directAnswer:
      'Use one sharp, front-facing portrait or three-quarter JPG, PNG, or WebP photo (up to 10 MB) of a single adult with even lighting on the face and visible shoulders or outerwear. Avoid sunglasses, heavy shadows, and group shots so the walk from burning 2026 into blazing 2027 fireworks keeps your likeness and outfit crisp.',
    effectSlug: 'stepping-into-2027',
    publishedOn: '2026-12-19',
    reviewedOn: pageModified('/guides/choose-a-photo-for-stepping-into-2027'),
    sections: [
      {
        heading: 'Best framing for the Burn 2026 → 2027 walk',
        paragraphs: [
          'Stepping Into 2027 starts at a medium-wide angle as you ignite giant metallic “2026” numerals, then tracks smoothly backward as you stride toward the camera in front of glowing “2027” numerals and fireworks.',
          'Three-quarter and full-body photos give the model clear clues for both your face and your coat or jacket, while crisp head-and-shoulders portraits also transfer cleanly into the midnight avenue walk.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One centered adult', 'Group photos or pets beside you'],
            [
              'Framing',
              'Chest-up, three-quarter, or full-body',
              'Extreme close-up crops or tiny distant faces',
            ],
            ['Wardrobe', 'Distinct jacket, coat, or evening look', 'Blurry motion shots or heavy glare'],
            [
              'Lighting',
              'Even daylight or warm indoor/street light',
              'Sunglasses, masks, or pitch-black shadows',
            ],
            ['Output format', '8s 768 × 1344 @ 24 fps MP4 with audio', 'Watermarked screenshots'],
          ],
        },
      },
      {
        heading: 'Sharing your New Year 2027 clip',
        paragraphs: [
          'Every render ships watermark-free with original native audio—lighter ignition, fiery bass drop, firework booms, and a brief orchestral-synth swell—so you can post straight to TikTok, Reels, or Shorts.',
          'Review your finished clip in the dashboard before posting, confirm you had permission for the photo, and enable the platform’s AI-generated disclosure label.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does my photo need to be taken at night?',
        answer:
          'No. Bright daylight and indoor portraits both work well—the model relights your outfit and face naturally to match the warm 2026 fireball and glowing 2027 fireworks.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'How long is the clip and how many credits does it cost?',
        answer:
          'Each Stepping Into 2027 video is an 8-second 768 × 1344 vertical MP4 with original audio for 15 credits. Failed tasks return all 15 credits automatically.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-rainbow-breath-effect',
    kicker: 'Selfie guide',
    title: 'How to take a selfie for Rainbow Breath AI',
    description:
      'Framing, lighting, and background tips for turning one front-facing adult selfie into a glowing neon Rainbow Breath AI video.',
    directAnswer:
      'Choose one sharp, front-facing close-up or chest-up JPG, PNG, or WebP selfie (up to 10 MB) of a single adult looking straight into the lens with unobstructed lips and even lighting. Rainbow Breath keeps your real background and outfit intact while animating a glowing neon rainbow mist exhale.',
    effectSlug: 'rainbow-breath-effect',
    publishedOn: '2026-12-19',
    reviewedOn: pageModified('/guides/choose-a-photo-for-rainbow-breath-effect'),
    sections: [
      {
        heading: 'Selfie checklist for clean prismatic mist',
        paragraphs: [
          'Because Rainbow Breath preserves your real setting, close-up and chest-up smartphone portraits give the glowing cyan, magenta, gold, and violet vapor plenty of room to curl across the foreground and cast realistic color reflections on your face and shoulders.',
          'Cozy warm rooms, twilight outdoor balconies, and clean neutral walls all produce vibrant contrast against the luminous mist.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One front-facing adult', 'Group selfies or overlapping faces'],
            ['Camera angle', 'Eye-level close-up or chest-up', 'Steep side profile or cropped chin'],
            ['Mouth & face', 'Clear lips, relaxed expression', 'Hands over mouth, masks, or sunglasses'],
            ['Lighting', 'Soft bedroom lamps, dusk sky, or even daylight', 'Harsh overexposed flash'],
            ['Output format', '~6.6s 768 × 1344 @ 24 fps MP4 with audio', 'Low-resolution screenshots'],
          ],
        },
      },
      {
        heading: 'Audio options for TikTok and Reels',
        paragraphs: [
          'Each finished clip includes original breath shimmer and ethereal synth audio with no copyrighted song. You can post it as-is, or mute the clip audio inside TikTok or Reels if you prefer to pair a licensed platform sound permitted for your post.',
        ],
      },
    ],
    faq: [
      {
        question: 'Will Rainbow Breath replace my background?',
        answer:
          'No. The effect is designed to keep your real room, outdoor scene, outfit, and facial features intact while adding the animated rainbow mist and prismatic face reflections.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'How many credits does one Rainbow Breath video cost?',
        answer:
          'Each Rainbow Breath video costs 15 credits from any one-time credit pack. Failed tasks return all 15 credits automatically.',
      },
    ],
  },
];

export function findGuide(slug: string): SiteGuide | undefined {
  return SITE_GUIDES.find((guide) => guide.slug === slug);
}

export function isGuidePublished(guide: SiteGuide, catalog = effects): boolean {
  if (guide.slug === 'photo-privacy') return catalog.some((entry) => entry.launched);
  const effect = catalog.find((entry) => entry.slug === guide.effectSlug);
  return !!effect?.launched;
}

export function publishedGuides(catalog = effects): SiteGuide[] {
  return SITE_GUIDES.filter((guide) => isGuidePublished(guide, catalog));
}

/** Guides surfaced in visible site navigation: published guides once live, or flagship + privacy guides during preview. */
export function visibleGuides(): SiteGuide[] {
  const live = publishedGuides();
  if (live.length > 0) return live;
  return SITE_GUIDES.filter(
    (guide) => guide.effectSlug === launchEffect.slug || guide.slug === 'photo-privacy',
  );
}
