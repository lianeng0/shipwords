export const DELIVERY_FORMAT = { width: 720, height: 1280, fps: 30 } as const;
export const CHILD_NAME_LIMIT = 20;
export const MAX_CHILD_NAMES = 3;

const NAME_TOKEN = /\p{L}[\p{L}\p{M}]*(?:[’'-]\p{L}[\p{L}\p{M}]*)*/u;
const FIRST_NAME_PATTERN = new RegExp(`^${NAME_TOKEN.source}(?: ${NAME_TOKEN.source})?$`, 'u');

export function childFirstName(value: unknown) {
  if (typeof value !== 'string') return null;
  const name = value.trim().normalize('NFC').replace(/ +/g, ' ');
  return name.length > 0 && name.length <= CHILD_NAME_LIMIT && FIRST_NAME_PATTERN.test(name) ? name : null;
}

export function childFirstNames(value: unknown) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_CHILD_NAMES) return null;
  const names = value.map(childFirstName);
  return names.every((name) => name !== null) ? names : null;
}

export function santaGreeting(names: readonly string[]) {
  const last = names.at(-1);
  const others = names.slice(0, -1);
  const spokenNames = others.length
    ? `${others.join(', ')}${others.length > 1 ? ',' : ''} and ${last}`
    : last;
  return `Merry Christmas, ${spokenNames}!`;
}

export interface EffectFaqItem {
  question: string;
  answer: string;
  previewOnly?: true;
}

export interface Effect {
  slug: string;
  name: string;
  description: string;
  launched: boolean;
  namedGreeting?: true;
  photoInput?: { label: string; previewAlt: string };
  illustration?: { src: string; alt: string; width: number; height: number };
  steps?: readonly string[];
  samples?: readonly ({
    src: string;
    poster: string;
    seconds: number;
    width: number;
    height: number;
    fps: number;
    publishedOn: string;
  } & ({ audio: false } | { audio: true; captions: string }))[];
  guide?: { slug: string; title: string; paragraphs: readonly string[] };
  faq?: readonly EffectFaqItem[];
  tiers: readonly {
    id: string;
    name: string;
    version: number;
    seconds: number;
    credits: number;
    modelId: string;
  }[];
}

export function visibleEffectFaq(effect: Pick<Effect, 'launched' | 'faq'>) {
  return (effect.faq ?? []).filter((item) => !(effect.launched && item.previewOnly));
}

export const effects: readonly Effect[] = [
  {
    slug: 'photo-dance',
    name: 'Photo Dance',
    description: 'Make a vertical dance video from a single portrait.',
    launched: false,
    guide: {
      slug: 'choose-a-photo-for-photo-dance',
      title: 'How to choose a photo for Photo Dance',
      paragraphs: [
        'Start with a sharp portrait of one person. Make sure the face is visible and there is light on both sides.',
        'Choose a JPG, PNG or WebP up to 10 MB. Use the on-device preview to check the framing before starting a video.',
      ],
    },
    faq: [
      {
        question: 'What kind of photo should I use?',
        answer: 'Use a clear JPG, PNG or WebP portrait with one visible face, up to 10 MB.',
      },
      {
        question: 'How long can I download my video?',
        answer:
          'Finished videos are available for seven days. You can remove task media earlier from your dashboard.',
      },
      {
        question: 'What happens if my task fails?',
        answer: 'Credits used for a failed task are returned. Payment refunds are handled separately.',
      },
    ],
    tiers: [
      { id: 'standard', name: 'Full video', version: 1, seconds: 12, credits: 30, modelId: 'photo-dance-v1' },
    ],
  },
  {
    slug: 'santa-caught-on-camera-generator',
    name: 'Santa Caught on Camera Generator',
    description:
      'Use one photo of your room to create a Christmas Eve security-camera clip where Santa leaves a gift and says up to three children’s first names.',
    launched: true,
    namedGreeting: true,
    photoInput: { label: 'Choose a room photo', previewAlt: 'Selected room photo' },
    illustration: {
      src: '/santa-camera.webp',
      alt: 'Illustrated security-camera view of Santa putting a present beneath a lit Christmas tree',
      width: 1200,
      height: 800,
    },
    steps: [
      'Take a wide photo of your Christmas tree, fireplace, or doorway. Leave space where Santa can appear.',
      'Add one to three first names for a short spoken Christmas greeting. Use a photo of the room on its own.',
      'Generate your clip and open the dashboard to download it and watch with sound.',
    ],
    samples: [
      {
        src: '/samples/santa-living-room.mp4',
        poster: '/samples/santa-living-room.webp',
        seconds: 8,
        width: 1344,
        height: 768,
        fps: 24,
        publishedOn: '2026-12-06',
        audio: true,
        captions: '/samples/santa-living-room.vtt',
      },
      {
        src: '/samples/santa-entryway.mp4',
        poster: '/samples/santa-entryway.webp',
        seconds: 8,
        width: 1344,
        height: 768,
        fps: 24,
        publishedOn: '2026-12-06',
        audio: true,
        captions: '/samples/santa-entryway.vtt',
      },
      {
        src: '/samples/santa-cozy-room.mp4',
        poster: '/samples/santa-cozy-room.webp',
        seconds: 8,
        width: 768,
        height: 1344,
        fps: 24,
        publishedOn: '2026-12-06',
        audio: true,
        captions: '/samples/santa-cozy-room.vtt',
      },
    ],
    guide: {
      slug: 'santa-camera-room-photo',
      title: 'How to take a photo for a Santa camera clip',
      paragraphs: [
        'Stand near a corner or doorway and take a wide photo from around eye level or higher. Include the floor and leave a clear path between the doorway and the tree.',
        'Leave a nearby lamp or the Christmas lights on so the camera can see the room. Use a still photo of the room without people, and move identifying details out of the frame.',
      ],
    },
    faq: [
      {
        question: 'Do I need a security camera or a video?',
        answer:
          'Use a single JPG, PNG, or WebP room photo up to 10 MB. A wide view with some light works best.',
      },
      {
        question: 'How many names can Santa say out loud?',
        answer:
          'Santa can say up to three first names, in the order you enter them. The greeting is spoken in English.',
      },
      {
        question: 'Do I need a photo of my child?',
        answer:
          'Use a photo of the room on its own. Keep people, reflections, and identifying details out of frame.',
      },
      {
        question: 'Can I generate a Santa clip now?',
        answer:
          'While the effect is in preview, you can check your photo and see the greeting on this device.',
        previewOnly: true,
      },
      {
        question: 'Is this real security-camera footage?',
        answer: 'The effect is designed to create a fictional holiday clip in a security-camera style.',
      },
    ],
    tiers: [
      {
        id: 'named-greeting',
        name: 'Santa name greeting',
        version: 1,
        seconds: 8,
        credits: 30,
        modelId: 'santa-greeting-v1',
      },
    ],
  },
];

export const effectDraft = effects[0]!;
export const findEffect = (slug: string) => effects.find((effect) => effect.slug === slug);
export const launchEffect = findEffect('santa-caught-on-camera-generator')!;

export const PHOTO_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
