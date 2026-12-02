export const DELIVERY_FORMAT = { width: 720, height: 1280, fps: 30 } as const;

export interface Effect {
  slug: string;
  name: string;
  description: string;
  launched: boolean;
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
  faq?: readonly { question: string; answer: string }[];
  tiers: readonly {
    id: string;
    name: string;
    version: number;
    seconds: number;
    credits: number;
    modelId: string;
  }[];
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
];

export const effectDraft = effects[0]!;
export const findEffect = (slug: string) => effects.find((effect) => effect.slug === slug);

export const PHOTO_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
