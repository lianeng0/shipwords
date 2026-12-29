export const DELIVERY_FORMAT = { width: 720, height: 1280, fps: 30 } as const;
export const COMPOSE_FPS = [24, 30] as const;
export type EffectPipeline = 'reference-edit' | 'photo-reference' | 'first-frame-greeting';
export type EffectCategory = 'new-year' | 'dance-meme' | 'holiday-fx';
export const EFFECT_CATEGORIES: readonly { id: EffectCategory; label: string }[] = [
  { id: 'new-year', label: 'New Year 2026–2027' },
  { id: 'dance-meme', label: 'Dance & Memes' },
  { id: 'holiday-fx', label: 'Visual FX & Holiday' },
];
export const CHILD_NAME_LIMIT = 20;
export const MAX_CHILD_NAMES = 3;

function cardImages(name: string) {
  const prefix = '/cards/' + name + '-card-';
  return {
    small: prefix + '480.webp',
    large: prefix + '800.webp',
    smallAvif: prefix + '480.avif',
    largeAvif: prefix + '800.avif',
  };
}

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

export interface EffectSoundGuidance {
  soundName: string;
  soundUrl: string;
  soundLabel: string;
  startAt: string;
  silentFilename: string;
  syncCue: string;
  fallbackNote: string;
}

export interface Effect {
  slug: string;
  name: string;
  /** Concise card/table title; defaults to `name` when omitted. */
  cardTitle?: string;
  /** Optional short badge shown on catalog cards (e.g. "New · 2027", "New", "Trending"). */
  badge?: string;
  /** Optional category used for catalog filtering and structured navigation. */
  category?: EffectCategory;
  /** Short use-case label for comparison tables and GEO summaries. */
  bestFor?: string;
  /** Concise factual summary surfaced on effect pages and in llms-full.txt for direct-answer search and GEO. */
  directAnswer?: string;
  /** Concise photo requirement shown in catalog cards and comparison tables. */
  shortInput?: string;
  /** Measured display duration label when H3 appends tail frames (e.g. "~6.6s"); defaults to `${tier.seconds}s`. */
  displaySeconds?: string;
  /** Structured feature list for SoftwareApplication JSON-LD. */
  featureList?: readonly string[];
  description: string;
  launched: boolean;
  /** Generation pipeline class: A-class 'reference-edit' (Yir Kling + COMPOSE + check), B-class 'photo-reference' or 'first-frame-greeting' (MiniMax H3). */
  pipeline: EffectPipeline;
  namedGreeting?: true;
  /** Requires explicit adult-portrait permission checkbox before submitting. */
  requireAdultConsent?: true;
  /** Expected max reference photos for photo-reference models (defaults to 1). */
  maxPhotos?: number;
  /** Shows dual beat + silent MP4 download controls and platform sound-matching steps on the dashboard. */
  soundGuidance?: EffectSoundGuidance;
  facts: readonly (readonly [string, string])[];
  format: string;
  photoInput?: { label: string; previewAlt: string };
  illustration?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    card?: ReturnType<typeof cardImages>;
  };
  steps?: readonly string[];
  samples?: readonly ({
    id: string;
    src: string;
    title: string;
    description: string;
    poster: string;
    seconds: number;
    width: number;
    height: number;
    fps: number;
    // ISO 8601 with timezone. Legacy samples with date-only records use midnight UTC+08:00.
    publishedAt: string;
    /** Plain-text audio cues and spoken dialogue extracted from the sample's VTT caption track. */
    transcript?: string;
    /** Concise third-person audio overview when full verbatim lines stay in the video player's VTT track. */
    audioSummary?: string;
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

export const validCaption = (caption: string) =>
  caption.length <= 80 && !/[^\p{L}\p{M}\p{N} .,!?'"’“”&…$%:–—-]/u.test(caption);
export const FULL_PRICE = 'he-wanna-pay-full-price';
export const fullPriceEffect = {
  slug: FULL_PRICE,
  name: 'He Wanna Pay Full Price AI Video Generator',
  cardTitle: 'He Wanna Pay Full Price',
  category: 'dance-meme',
  bestFor: 'Group comedy skits & pet memes',
  directAnswer:
    'Upload two clear face photos (plus an optional third customer) to generate a 12-second 9:16 or 16:9 "he wanna pay full price" phone-store celebration MP4 with original synthetic voices, handclap beat, and optional caption for 30 credits ($5.60–$6.99 per clip). No watermark; source photos expire within 24 hours.',
  shortInput: '2–3 photos',
  featureList: [
    'Two salespeople and an optional customer',
    'Original synthetic voices and celebration chant',
    'Optional caption, 9:16 or 16:9 MP4',
    'About 12 seconds with original AI-generated audio',
  ],
  pipeline: 'photo-reference',
  maxPhotos: 3,
  format: 'MP4 with AI voices and music · 9:16 portrait or 16:9 landscape',
  facts: [
    ['Photos', 'Two salespeople and an optional third customer. One face per photo.'],
    ['Cast', 'People or an all-animal cast. A fictional shopper fills an empty customer slot.'],
    ['Caption', 'Optional, up to 80 characters. Use plain punctuation and skip emoji.'],
  ],
  description:
    'Turn two photos into the viral "he wanna pay full price" phone-store celebration. Add a caption and get a share-ready AI video in minutes.',
  launched: true,
  guide: {
    slug: 'he-wanna-pay-full-price-video-guide',
    title: 'How to make a He Wanna Pay Full Price AI meme video',
    paragraphs: [
      'Upload two bright, front-facing photos for the celebrating salespeople and optionally add a third photo for the customer. All-pet mode works too when you want a pair of animal clerks.',
      'Choose 9:16 portrait for TikTok, Reels, or Shorts, or 16:9 landscape to show the full counter. Keep captions under 80 characters with plain punctuation, or leave the caption blank to add text in your posting app.',
    ],
  },
  illustration: {
    src: '/he-wanna-pay-full-price.webp',
    alt: 'Two pet salespeople celebrating behind a phone-store counter in an AI illustration',
    width: 941,
    height: 1672,
    card: cardImages('he-wanna-pay-full-price'),
  },
  tiers: [
    {
      id: 'celebration',
      name: 'Phone-store celebration',
      version: 1,
      seconds: 12,
      credits: 30,
      modelId: 'full-price-v1',
    },
  ],
  samples: [
    {
      title: 'Cats at the counter',
      description: 'Two feline clerks break into a chant when their customer skips the payment plan.',
      id: 'cats',
      src: '/samples/full-price-cats-v2.mp4',
      poster: '/samples/full-price-cats-v2.webp',
      seconds: 12.25,
      width: 768,
      height: 1344,
      fps: 24,
      publishedAt: '2026-12-13T00:00:00+08:00',
      audio: true,
      captions: '/samples/full-price-cats.vtt',
      audioSummary:
        'A salesperson pitches monthly installments; the customer declines and pays up front. A cash register chimes with two claps before both clerks break into a full-price celebration chant over bass and a final chime.',
    },
    {
      title: 'Dad covers the family trip',
      description: 'A vertical clip uses a family travel caption to turn a checkout into a celebration.',
      id: 'family-trip',
      src: '/samples/full-price-trip-v2.mp4',
      poster: '/samples/full-price-trip-v2.webp',
      seconds: 12.25,
      width: 768,
      height: 1344,
      fps: 24,
      publishedAt: '2026-12-13T00:00:00+08:00',
      audio: true,
      captions: '/samples/full-price-trip.vtt',
      audioSummary:
        'The clerk offers a payment plan, the shopper chooses to pay in full, and claps with a rising whistle cue a celebratory two-bar chant ending on claps and a register chime.',
    },
    {
      title: 'Wide shot of the checkout',
      description: 'The landscape frame keeps the shopper and both celebrating salespeople in view.',
      id: 'counter',
      src: '/samples/full-price-counter-v2.mp4',
      poster: '/samples/full-price-counter-v2.webp',
      seconds: 12.25,
      width: 1344,
      height: 768,
      fps: 24,
      publishedAt: '2026-12-13T00:00:00+08:00',
      audio: true,
      captions: '/samples/full-price-counter.vtt',
      audioSummary:
        'After the shopper turns down financing to pay everything at once, a cash register chimes, paws clap, and both clerks celebrate with a rhythmic chant, upbeat bass, and a closing chime.',
    },
  ],
  steps: [
    'Upload two photos. Pick one clear face for each salesperson. Two very serious pets work too.',
    'Add your caption. Try the dinner your friend covered or the client who paid on the spot.',
    'Download and post. Choose vertical for TikTok, Reels or Shorts. Label the clip as AI-generated.',
  ],
  faq: [
    {
      question: 'What photos work best?',
      answer:
        'Choose a bright, front-facing photo of one person or pet per role. Avoid group shots and sunglasses. Leave the customer blank for a fictional shopper.',
    },
    {
      question: 'Can I use a celebrity’s photo?',
      answer:
        'No. Use your own photos or get permission from everyone pictured. Do not upload celebrities, public figures or anyone who has not agreed.',
    },
    {
      question: 'Is this affiliated with any TV show or performer?',
      answer:
        'No. This independent AI-generated parody is inspired by a viral phone-store celebration meme. No network, program or performer sponsors or endorses it. It uses no broadcast footage or recordings.',
    },
    {
      question: 'What happens to my photos?',
      answer:
        'Previews stay on your device. We strip location metadata before upload and send the photos and caption to the video service when you generate. Source access expires within 24 hours. Download your clip for seven days or revoke access immediately from your dashboard.',
    },
    {
      question: 'Can I post the video commercially?',
      answer:
        'Make sure you have permission for every face and the intended use, including advertising. Follow platform rules and disclose that the clip is AI-generated. Never imply an endorsement.',
    },
    {
      question: 'Why does the chant sound different?',
      answer:
        'The video model creates fresh synthetic voices and a handclap beat for each clip. We use no samples from the original recording. Voices, timing and caption spelling can vary.',
    },
  ],
} as const satisfies Effect;

export const JT_DOD = 'jt-dod-dance';
const danceTier = { version: 2, seconds: 10, credits: 15, modelId: 'jt-dod-dance-v2' } as const;

function danceSample(id: string, title: string, description: string) {
  const base = `/samples/jt-dod-${id}`;
  return {
    id,
    title,
    description,
    src: `${base}.mp4`,
    poster: `${base}.webp`,
    captions: `${base}.vtt`,
    seconds: 10,
    width: 720,
    height: 1280,
    fps: 24,
    publishedAt: '2026-12-17T01:20:00+08:00',
    audio: true,
    transcript: '[Upbeat 150 BPM instrumental hip-hop dance beat with punchy bass and crisp claps]',
  } as const;
}

export const jtDodEffect = {
  slug: JT_DOD,
  name: 'JT DOD Dance AI Generator',
  cardTitle: 'JT DOD Dance AI',
  badge: 'Trending',
  category: 'dance-meme',
  bestFor: 'TikTok & Reels dance challenge',
  directAnswer:
    'Upload one front-facing full-body photo of one adult to make a 10-second 720 × 1280 vertical JT DOD dance video for 15 credits ($2.80–$3.50 per clip). Every task delivers both an original 150 BPM instrumental beat MP4 and a silent MP4 (jt-dod-silent.mp4) aligned to start TikTok’s DOD sound at 0:02.',
  shortInput: '1 full-body photo',
  featureList: [
    'One full-body photo of one adult',
    'Reference-locked solo dance with an original AI beat and silent MP4',
    '10-second 720 × 1280 vertical 24 fps MP4',
  ],
  pipeline: 'reference-edit',
  requireAdultConsent: true,
  maxPhotos: 1,
  soundGuidance: {
    soundName: 'DOD',
    soundUrl: 'https://www.tiktok.com/music/-7669134591134796575',
    soundLabel: 'Open DOD sound in TikTok',
    startAt: '0:02',
    silentFilename: 'jt-dod-silent.mp4',
    syncCue:
      'Tap the scissors tool and start the sound at 0:02 (2 seconds) so the first strong downbeat lands on the opening step and knee lift, then check the diagonal arm sweep at 7 seconds and the closing squat bounce before turning on the AI-generated label.',
    fallbackNote: 'Already uploaded your clip? Tap Add sound and search for “DOD” by JT.',
  },
  description:
    'Try the JT DOD dance AI trend with one photo. Make a 10-second solo vertical dance video with an original AI beat and a silent MP4 ready for TikTok.',
  launched: true,
  illustration: {
    src: '/jt-dod-dance.webp',
    alt: 'A solo dancer in a tangerine jacket in a sunlit teal studio',
    width: 864,
    height: 1536,
    card: cardImages('jt-dod-dance'),
  },
  format:
    '720 × 1280 vertical MP4 at 24 fps (10s) with an original instrumental beat, plus a silent MP4 copy.',
  facts: [
    ['Photo', 'One front-facing full-body photo of one adult with space around head and shoes.'],
    [
      'Routine',
      '10-second reference-locked solo JT DOD choreography with hops, diagonal sweeps and squat bounce.',
    ],
    [
      'Sound',
      'Both downloads included: keep the original instrumental beat or add your own sound to the silent MP4. The JT recording is not included.',
    ],
  ],
  tiers: [{ ...danceTier, id: 'solo', name: 'Solo dance' }],
  guide: {
    slug: 'choose-a-photo-for-jt-dod-dance',
    title: 'How to take a photo for JT DOD Dance AI',
    paragraphs: [
      'Use one sharp, well-lit full-body photo of a single adult facing the camera. Leave headroom above the head and floor space under both shoes so hops, knee lifts and squats stay cleanly inside the vertical frame.',
      'Simple backgrounds and clear separation between arms and torso give the cleanest motion and clothing physics. Confirm you have permission to animate the person pictured before submitting.',
    ],
  },
  samples: [
    danceSample(
      'studio',
      'Solo in the teal studio',
      'A dancer in an orange jacket hits the full 10-second JT DOD routine inside a sunlit teal studio while preserving her outfit and room lighting.',
    ),
    danceSample(
      'court',
      'Solo on the outdoor court',
      'A wider full-body shot on a sunny basketball court keeps real-world scale, sunlit shadows and every jump cleanly in frame.',
    ),
    danceSample(
      'rooftop',
      'Solo on the sunlit rooftop',
      'An urban rooftop portrait turns into a crisp 10-second solo bounce with natural daylight, hair motion and full choreography lock.',
    ),
  ],
  steps: [
    'Upload one front-facing full-body photo of one adult with space above the head and beneath both shoes.',
    `Preview the photo for free, confirm permission and generate for ${danceTier.credits} credits. Watch the result in your dashboard.`,
    'Download the beat MP4 or the silent MP4 (jt-dod-silent.mp4). Open the direct TikTok DOD sound link below (or scan the QR code on desktop), tap Use this sound, upload jt-dod-silent.mp4, start the sound at 0:02 with the scissors tool so the first strong downbeat hits the opening step, and label your clip as AI-generated.',
  ],
  faq: [
    {
      question: 'What is the JT DOD dance AI trend?',
      answer:
        'It turns a single full-body photo into a 10-second solo dance matching the viral “DOD” bounce choreography—high knee lifts, parallel diagonal arm sweeps, tight chest bounce and a wide squat finish.',
    },
    {
      question: 'Does it come with the JT DOD song?',
      answer:
        'No copyrighted recording is included. Every task delivers two downloads: an original instrumental beat version for Reels or Shorts, and a silent MP4 (jt-dod-silent.mp4) so you can pair “DOD” by JT inside TikTok if available for your use. For promotions, use commercially cleared music.',
    },
    {
      question: 'Where should I start the TikTok sound?',
      answer:
        'Open our direct TikTok DOD sound link (or scan the QR code on desktop), tap Use this sound, and upload jt-dod-silent.mp4. Use TikTok’s scissors tool to start the sound at 0:02 (2 seconds) so the first strong downbeat aligns with the opening step and knee lift, then preview the diagonal arm sweep at 7 seconds and the closing squat bounce.',
    },
    {
      question: 'What kind of photo works best?',
      answer:
        'Use one bright, front-facing full-body photo of a single adult standing with both hands visible and clear space above the head and around the shoes. Avoid group shots, cropped legs or heavy face obstructions.',
    },
    {
      question: 'Can I upload a celebrity’s photo or someone under 18?',
      answer:
        'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
    },
    {
      question: 'What happens if the face swap does not look right?',
      answer:
        'Each task runs an automated portrait swap check before delivery. If the check detects a missed swap or generation fails, all 15 credits return to your balance automatically.',
    },
    {
      question: 'Can I share the clip publicly?',
      answer:
        'Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18. Follow platform rules and turn on the AI-generated label when posting.',
    },
  ],
} as const satisfies Effect;

export const LEAVING_2026 = 'leaving-my-old-self-in-2026';
function bridgeSample(id: string, title: string, description: string) {
  const base = `/samples/leaving-2026-${id}`;
  return {
    id,
    title,
    description,
    src: `${base}.mp4`,
    poster: `${base}.webp`,
    captions: `${base}.vtt`,
    seconds: 12.25,
    width: 768,
    height: 1344,
    fps: 24,
    publishedAt: '2026-12-27T23:06:00+08:00',
    audio: true,
    transcript: '[Footsteps on wooden planks] [Soft crackling in the quiet] [Fire roars as footsteps resume]',
  } as const;
}

export const leaving2026Effect = {
  slug: LEAVING_2026,
  name: 'Leaving My Old Self in 2026 Template',
  cardTitle: 'Leaving My Old Self in 2026',
  badge: 'New Year',
  category: 'new-year',
  bestFor: 'New Year farewell & burning bridge trend',
  directAnswer:
    'Start the "Leaving My Old Self in 2026" burning rope-bridge AI video from your browser without installing an editing app: preview one clear adult portrait locally, then submit it to our video generation service for a ~12-second 768 × 1344 vertical MP4 with ambient footsteps and fire audio (30 credits, $5.60–$6.99 per clip). Delivered watermark-free and text-free so you can add your own captions in TikTok or Reels.',
  shortInput: '1 adult photo',
  featureList: [
    'One portrait plays both versions of you',
    'A farewell wave across a burning rope bridge',
    'Vertical AI video with ambient sound and room for your own captions',
  ],
  pipeline: 'photo-reference',
  requireAdultConsent: true,
  maxPhotos: 1,
  description:
    'Turn one photo into a New Year AI video. Watch your old self wave from across a misty rope bridge before the bridge goes up in flames.',
  launched: true,
  guide: {
    slug: 'choose-a-photo-for-leaving-my-old-self-in-2026',
    title: 'How to make the Leaving My Old Self in 2026 AI video',
    paragraphs: [
      'Start with one sharp, evenly lit head-and-shoulders photo of a single adult facing the camera. The model uses your portrait for both versions of you and generates the misty rope bridge and crimson coat automatically.',
      'Your finished ~12-second vertical MP4 ships clean with ambient footsteps and fire sound—no watermark and no baked-in text—so you can add "Leaving my old self in 2026" over the wave and "No way back, only forward" as the planks ignite.',
    ],
  },
  photoInput: {
    label: 'Choose one portrait for both roles',
    previewAlt: 'Portrait for the two versions of you',
  },
  displaySeconds: '~12s',
  illustration: {
    src: '/samples/leaving-2026-forest.webp',
    card: cardImages(LEAVING_2026),
    alt: 'A woman in a crimson coat waves to her distant double as flames rise midway along the bridge',
    width: 768,
    height: 1344,
  },
  samples: [
    bridgeSample(
      'forest',
      'A goodbye in the pines',
      'A woman in a red coat waves to her old self at the far end of the bridge. Her double raises both arms as flames rise between them.',
    ),
    bridgeSample(
      'dusk',
      'One last look across the valley',
      'A man looks back down the long span, waves to the distant figure in red, then turns toward the camera as the planks catch fire.',
    ),
  ],
  format: 'About 12 seconds · 768 × 1344 vertical MP4 at 24 fps with ambient sound.',
  facts: [
    ['Photo', 'One adult, facing the camera. Both characters use the same face.'],
    [
      'Scene',
      'You stand at the near end in a crimson coat. Your old self appears small at the far end. The camera looks straight down the bridge as the middle catches fire.',
    ],
    ['Sound', 'Footsteps and crackling wood. Add music in your posting app if you like.'],
  ],
  tiers: [
    { id: 'solo', name: 'Bridge farewell', version: 1, seconds: 12, credits: 30, modelId: 'leaving-2026-v1' },
  ],
  steps: [
    'Choose a sharp, evenly lit portrait with both eyes visible. Leave your shoulders in the frame. The AI creates the bridge and both outfits.',
    'Preview your photo, confirm permission and generate for 30 credits. Look for the wave from the far bank before you turn away.',
    'Download the MP4 from your dashboard. Add “Leaving my old self in 2026” over the wave and “No way back, only forward” as the flames rise.',
  ],
  faq: [
    {
      question: 'Is this the CapCut Leaving 2026 template?',
      answer:
        'This is an independent AI version of the burning bridge trend. You can make it here without CapCut and import the MP4 into your preferred editor.',
    },
    {
      question: 'Do I need a photo from 2026 and a new one?',
      answer:
        'One recent portrait is enough. Facial details and the timing of the wave can vary between videos.',
    },
    {
      question: 'Are the year and captions already in the video?',
      answer:
        'The scene is designed without text. Add the year and your own goodbye after downloading so you can choose the language and timing.',
    },
    {
      question: 'Can I upload a celebrity’s photo or someone under 18?',
      answer:
        'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
    },
    {
      question: 'How long is the clip, what does it cost, and is there a watermark?',
      answer:
        'Each Leaving My Old Self in 2026 clip is about 12 seconds long (768 × 1344 vertical 24 fps MP4 with ambient footsteps and fire audio) and costs 30 credits ($5.60–$6.99 per clip depending on your one-time credit pack). Finished videos download without watermarks, and failed tasks return all 30 credits automatically.',
    },
    {
      question: 'What happens to my uploaded photo?',
      answer:
        'Photo previews stay on your device until you submit. Location metadata is stripped before upload, source photos expire within 24 hours, and finished videos stay private to your dashboard for seven days or until you delete them.',
    },
  ],
} as const satisfies Effect;

export const STEPPING_2027 = 'stepping-into-2027';
const stepping2027Tier = {
  id: 'solo',
  name: 'New Year 2027 walk',
  version: 1,
  seconds: 8,
  credits: 15,
  modelId: 'stepping-2027-v1',
} as const;

function steppingSample(id: string, file: string, title: string, description: string, transcript: string) {
  const base = `/samples/stepping-2027-${file}`;
  return {
    id,
    title,
    description,
    src: `${base}.mp4`,
    poster: `${base}.webp`,
    captions: `${base}.vtt`,
    seconds: 8,
    width: 768,
    height: 1344,
    fps: 24,
    publishedAt: '2026-12-19T20:20:00+08:00',
    audio: true,
    transcript,
  } as const;
}

export const stepping2027Effect = {
  slug: STEPPING_2027,
  name: 'Stepping Into 2027 AI Video Generator',
  cardTitle: 'Stepping Into 2027',
  badge: 'New · 2027',
  category: 'new-year',
  bestFor: 'Burn 2026 & 2027 fireworks reveal',
  directAnswer:
    'Turn one front-facing adult photo into an 8-second 768 × 1344 vertical Stepping Into 2027 AI video where giant 2026 numerals catch fire as you walk forward under blazing 2027 fireworks. Costs 15 credits ($2.80–$3.50 per clip) with original cinematic audio, no watermark, and automatic credit returns on failed tasks.',
  shortInput: '1 adult photo',
  featureList: [
    'One portrait or full-body photo of one adult',
    'Burn 2026 fireball ignition, slow-motion walk, blazing 2027 numerals and fireworks',
    '8-second 768 × 1344 vertical 24 fps MP4 with original cinematic audio, no watermark',
  ],
  pipeline: 'photo-reference',
  requireAdultConsent: true,
  maxPhotos: 1,
  description:
    'Turn one photo into the viral Stepping Into 2027 AI video: light giant 2026 numerals ablaze and walk forward under glowing 2027 fireworks.',
  launched: true,
  photoInput: {
    label: 'Choose your portrait or full-body photo',
    previewAlt: 'Selected Stepping Into 2027 photo',
  },
  illustration: {
    src: '/stepping-into-2027.webp',
    alt: 'A confident woman walking down a rain-slicked city avenue in front of glowing golden 2027 numerals and fireworks',
    width: 864,
    height: 1536,
    card: cardImages('stepping-into-2027'),
  },
  format: '768 × 1344 vertical 9:16 MP4 at 24 fps (8s) with original cinematic sound, no watermark.',
  facts: [
    ['Photo', 'One clear front-facing portrait or full-body photo of one adult.'],
    ['Scene', '8-second Burn 2026 fireball ignition, slow-motion walk, blazing 2027 numerals and fireworks.'],
    ['Audio', 'Original native fire burst, firework booms and orchestral-synth swell—no copyrighted song.'],
  ],
  tiers: [stepping2027Tier],
  guide: {
    slug: 'choose-a-photo-for-stepping-into-2027',
    title: 'How to choose a photo for Stepping Into 2027 AI',
    paragraphs: [
      'Use one sharp, well-lit portrait or three-quarter photo of a single adult facing the camera. Distinct outerwear—such as a leather jacket, wool coat, or evening look—catches the warm golden firelight cleanly as you walk forward.',
      'Avoid sunglasses, heavy face shadows, or group shots. Confirm you have permission from the adult pictured before generating.',
    ],
  },
  samples: [
    steppingSample(
      'avenue-gold',
      'leather',
      'Leather jacket on the midnight avenue',
      'A solo portrait in a black leather jacket and gold knit sweater ignites 2026 and strides calmly forward under blazing 2027 fireworks.',
      '[Lighter spark ignites the 2026 numerals with a crackling hiss] [Deep fiery whoosh and sub-bass impact as flames roar] [Fireworks whistle and burst over a swelling cinematic New Year chord]',
    ),
    steppingSample(
      'winter-coat',
      'coat',
      'Camel overcoat New Year entrance',
      'A daylight winter full-body photo transforms into a rain-slicked midnight walk from burning 2026 into glowing 2027.',
      '[Soft cinematic chord and lighter spark igniting the 2026 numerals] [Explosive fire burst and crackling embers across the wet avenue] [Firework whistles, resonant booms, and an uplifting orchestral swell]',
    ),
    steppingSample(
      'emerald-coat',
      'emerald',
      'Emerald coat celebration walk',
      'An evening terrace portrait steps out of golden sparks and smoke into emerald and gold 2027 fireworks.',
      '[Crisp lighter flick and bright sparkler sizzle] [Deep resonant fireball burst and roaring flames] [Skyward fireworks burst above a celebratory orchestral-synth swell]',
    ),
  ],
  steps: [
    'Upload one clear, front-facing photo of a single adult. Three-quarter or full-body shots show your outfit best.',
    `Preview the photo for free, confirm adult-photo permission, and generate your 8-second clip for ${stepping2027Tier.credits} credits.`,
    'Download the watermark-free 9:16 MP4 with original cinematic audio from your dashboard, review it, and label it as AI-generated when sharing.',
  ],
  faq: [
    {
      question: 'What is the Stepping Into 2027 AI trend?',
      answer:
        'It turns one still photo into an 8-second vertical New Year intro where you ignite giant metallic “2026” numerals, walk calmly out of the flames, and step forward in front of blazing “2027” numerals and fireworks.',
    },
    {
      question: 'What kind of photo works best?',
      answer:
        'Use a bright, sharp, front-facing photo of one adult with clear facial features and visible outerwear or shoulders. Avoid group shots, sunglasses, or heavily cropped faces.',
    },
    {
      question: 'Does the video include sound?',
      answer:
        'Yes. Every render includes original native audio—lighter ignition, fiery sub-bass drop, firework booms, and a brief orchestral-synth swell—with no copyrighted recordings.',
    },
    {
      question: 'Can I upload a celebrity’s photo or someone under 18?',
      answer:
        'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
    },
    {
      question: 'What happens to my photo and credits if a task fails?',
      answer:
        'Previews stay on your device until you submit. Uploaded photos expire within 24 hours, finished clips stay downloadable for seven days, and failed tasks return all 15 credits automatically.',
    },
  ],
} as const satisfies Effect;

export const RAINBOW_BREATH = 'rainbow-breath-effect';
const rainbowBreathTier = {
  id: 'solo',
  name: 'Rainbow breath clip',
  version: 1,
  seconds: 6,
  credits: 15,
  modelId: 'rainbow-breath-v1',
} as const;

function rainbowBreathSample(
  id: string,
  file: string,
  title: string,
  description: string,
  transcript: string,
) {
  const base = `/samples/rainbow-breath-${file}`;
  return {
    id,
    title,
    description,
    src: `${base}.mp4`,
    poster: `${base}.webp`,
    captions: `${base}.vtt`,
    seconds: 6.58,
    width: 768,
    height: 1344,
    fps: 24,
    publishedAt: '2026-12-19T20:20:00+08:00',
    audio: true,
    transcript,
  } as const;
}

export const rainbowBreathEffect = {
  slug: RAINBOW_BREATH,
  name: 'Rainbow Breath AI Video Effect',
  cardTitle: 'Rainbow Breath Effect',
  badge: 'New',
  category: 'holiday-fx',
  bestFor: 'Selfie visual FX keeping your real room',
  directAnswer:
    'Animate one front-facing adult selfie into a ~6.6-second 768 × 1344 vertical Rainbow Breath AI video with glowing neon mist, prismatic face lighting, and original synth shimmer audio for 15 credits ($2.80–$3.50 per clip). Keeps your real background and outfit intact, with no watermark.',
  shortInput: '1 adult selfie',
  displaySeconds: '~6.6s',
  featureList: [
    'One front-facing close-up or chest-up selfie of one adult',
    'Glowing neon rainbow mist exhale with prismatic face reflections and original background kept intact',
    '~6.6s 768 × 1344 vertical 24 fps MP4 with original shimmer audio, no watermark',
  ],
  pipeline: 'photo-reference',
  requireAdultConsent: true,
  maxPhotos: 1,
  description:
    'Turn one selfie into the viral Rainbow Breath AI video effect. Exhale glowing neon rainbow mist with prismatic face reflections and sound.',
  launched: true,
  photoInput: { label: 'Choose your front-facing selfie', previewAlt: 'Selected Rainbow Breath portrait' },
  illustration: {
    src: '/rainbow-breath-effect.webp',
    alt: 'A smiling woman exhaling a glowing iridescent plume of neon rainbow mist in a cozy evening room',
    width: 864,
    height: 1536,
    card: cardImages('rainbow-breath-effect'),
  },
  format: '768 × 1344 vertical 9:16 MP4 at 24 fps (~6.6s) with original shimmer audio, no watermark.',
  facts: [
    ['Photo', 'One clear front-facing close-up or chest-up selfie of one adult.'],
    [
      'Effect',
      'Luminous cyan, magenta, gold and violet mist exhaled while keeping your real room and face intact.',
    ],
    ['Audio', 'Original native breath shimmer and dreamy synth chord—ready to post or mute in your editor.'],
  ],
  tiers: [rainbowBreathTier],
  guide: {
    slug: 'choose-a-photo-for-rainbow-breath-effect',
    title: 'How to take a selfie for Rainbow Breath AI',
    paragraphs: [
      'Start with a clear, front-facing close-up or chest-up portrait of one adult looking straight at the lens. Keeping your lips unobstructed and lighting even across your face lets the glowing rainbow mist illuminate your cheeks and hair naturally.',
      'Soft indoor lamps, twilight skies, and neutral studio walls all work well because the effect keeps your original background intact while adding luminous prismatic mist.',
    ],
  },
  samples: [
    rainbowBreathSample(
      'cozy-bedroom',
      'bedroom',
      'Cozy bedroom selfie',
      'An indoor smartphone selfie exhales vivid neon rainbow vapor that bathes the hoodie and face in prismatic light while keeping the warm room intact.',
      '[Soft gentle inhale] [Airy exhale shimmering with a dreamy iridescent synth chord] [Light happy sigh as the glowing rainbow mist clears]',
    ),
    rainbowBreathSample(
      'twilight-balcony',
      'balcony',
      'Twilight city balcony',
      'A dusk outdoor portrait breathes out swirling cyan, magenta and gold mist against the blue evening skyline before breaking into a natural smile.',
      '[Soft breath inhale in quiet twilight air] [Glowing rainbow mist exhales over a warm ambient synth swell] [Gentle chuckle as the prismatic vapor drifts away]',
    ),
    rainbowBreathSample(
      'studio-portrait',
      'studio',
      'Minimal studio portrait',
      'A crisp chest-up portrait against a soft slate wall produces clean glowing rainbow ribbons and delicate highlights across face and sweater.',
      '[Soft gentle inhale] [Shimmering airy exhale layered with ethereal synth chimes] [Warm breathy laugh as the rainbow haze fades]',
    ),
  ],
  steps: [
    'Upload one clear, front-facing close-up or chest-up selfie of one adult with unobstructed lips and even lighting.',
    `Preview your framing for free, confirm adult-photo permission, and generate for ${rainbowBreathTier.credits} credits.`,
    'Download the watermark-free 9:16 MP4 from your dashboard. Keep the original dreamy synth shimmer or mute it in TikTok/Reels to pair your own licensed sound, and turn on the AI-generated label.',
  ],
  faq: [
    {
      question: 'What is the Rainbow Breath AI video effect?',
      answer:
        'It animates a single front-facing selfie so you gently inhale and exhale a dense, glowing plume of neon rainbow mist across the frame, complete with prismatic light reflections across your face while keeping your real background intact.',
    },
    {
      question: 'Does it keep my real background and outfit?',
      answer:
        'Yes. Unlike full scene-swap templates, Rainbow Breath preserves your original room, outdoor backdrop, lighting, hair, and clothing while animating the expression and glowing colorful mist.',
    },
    {
      question: 'What kind of photo works best?',
      answer:
        'Use a sharp, front-facing close-up or chest-up photo of one adult looking toward the camera. Avoid hands covering the mouth, sunglasses, heavy motion blur, or group photos.',
    },
    {
      question: 'Can I pair it with a trending TikTok sound?',
      answer:
        'Yes. Each clip includes original breath shimmer and ethereal synth audio with no copyrighted song. If you want to use a TikTok or Reels audio track permitted for your post, mute the original clip audio inside the app editor before posting.',
    },
    {
      question: 'Can I upload a celebrity’s photo or someone under 18?',
      answer:
        'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
    },
    {
      question: 'What happens to my photo and credits if generation fails?',
      answer:
        'Previews stay on your device until you submit. Uploaded photos expire within 24 hours, finished videos stay downloadable for seven days, and failed tasks return all 15 credits automatically.',
    },
  ],
} as const satisfies Effect;

export const santaEffect = {
  slug: 'santa-caught-on-camera-generator',
  name: 'Santa Caught on Camera Generator',
  cardTitle: 'Santa Caught on Camera',
  category: 'holiday-fx',
  bestFor: 'Personalized Christmas room clip (1–3 names)',
  directAnswer:
    'Upload one empty room photo and enter 1 to 3 children’s first names to generate an 8-second security-camera style Christmas Eve clip where Santa leaves a gift and speaks a personalized English greeting for 30 credits ($5.60–$6.99 per clip). No real camera or child photo needed; room photos expire within 24 hours.',
  shortInput: '1 room photo',
  featureList: [
    'Single room photo input (JPG, PNG, or WebP up to 10 MB)',
    'Spoken English Christmas greeting with 1 to 3 first names',
    '8-second security-camera style video with native audio',
    'Automatic source photo expiry within 24 hours and instant dashboard deletion',
    'Automatic credit return on failed generation tasks',
  ],
  pipeline: 'first-frame-greeting',
  description:
    'Use one photo of your room to create a Christmas Eve security-camera clip where Santa leaves a gift and says up to three children’s first names.',
  launched: true,
  namedGreeting: true,
  format: 'security-camera style MP4 with spoken English audio, no watermark',
  facts: [
    ['Input photo', 'One empty room photo. No real camera or video needed.'],
    ['Spoken greeting', 'One to three children’s first names in order, spoken in English.'],
    ['AI disclosure', 'Fictional holiday scene. Label the video as AI-generated when sharing.'],
  ],
  photoInput: { label: 'Choose a room photo', previewAlt: 'Selected room photo' },
  illustration: {
    src: '/santa-camera.webp',
    alt: 'Illustrated security-camera view of Santa putting a present beneath a lit Christmas tree',
    width: 1200,
    height: 800,
    card: cardImages('santa-camera'),
  },
  steps: [
    'Take a wide photo of your Christmas tree, fireplace, or doorway. Leave space where Santa can appear.',
    'Add one to three first names for a short spoken Christmas greeting. Use a photo of the room on its own.',
    'Generate your clip and open the dashboard to download it and watch with sound.',
  ],
  samples: [
    {
      title: 'Living room greeting',
      description: 'Santa visits the living room and greets Maya and Liam.',
      id: 'living-room',
      src: '/samples/santa-living-room.mp4',
      poster: '/samples/santa-living-room.webp',
      seconds: 8,
      width: 1344,
      height: 768,
      fps: 24,
      publishedAt: '2026-12-06T00:00:00+08:00',
      audio: true,
      captions: '/samples/santa-living-room.vtt',
      transcript: 'Merry Christmas, Maya and Liam!',
    },
    {
      title: 'Three names at the door',
      description: 'Santa says Clay, Noah and Leo in a single greeting by the entryway.',
      id: 'entryway',
      src: '/samples/santa-entryway.mp4',
      poster: '/samples/santa-entryway.webp',
      seconds: 8,
      width: 1344,
      height: 768,
      fps: 24,
      publishedAt: '2026-12-06T00:00:00+08:00',
      audio: true,
      captions: '/samples/santa-entryway.vtt',
      transcript: 'Merry Christmas, Clay, Noah, and Leo!',
    },
    {
      title: 'A quiet Christmas visit',
      description: 'A cozy room frames a personal Christmas greeting for Emma.',
      id: 'cozy-room',
      src: '/samples/santa-cozy-room.mp4',
      poster: '/samples/santa-cozy-room.webp',
      seconds: 8,
      width: 768,
      height: 1344,
      fps: 24,
      publishedAt: '2026-12-06T00:00:00+08:00',
      audio: true,
      captions: '/samples/santa-cozy-room.vtt',
      transcript: 'Merry Christmas, Emma!',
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
      answer: 'While the effect is in preview, you can check your photo and see the greeting on this device.',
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
} as const satisfies Effect;

export const photoDanceEffect = {
  slug: 'photo-dance',
  name: 'Photo Dance',
  pipeline: 'reference-edit',
  format: '720 × 1280 vertical MP4 at 30 fps',
  facts: [['Input photo', 'One clear portrait with one visible face.']],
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
} as const satisfies Effect;

// Order launched effects by current demand/freshness so homepage cards, ItemList and comparison table stay aligned.
export const effects: readonly Effect[] = [
  leaving2026Effect,
  stepping2027Effect,
  rainbowBreathEffect,
  jtDodEffect,
  santaEffect,
  fullPriceEffect,
  photoDanceEffect,
];

export const effectDraft = photoDanceEffect;
export const findEffect = (slug: string) => effects.find((effect) => effect.slug === slug);
export const launchEffect = santaEffect;
export function effectCardTitle(effect: Pick<Effect, 'name' | 'cardTitle'>) {
  return effect.cardTitle ?? effect.name.replace(' AI Video Generator', '').replace(' Generator', '');
}
export function effectDurationLabel(effect: Pick<Effect, 'displaySeconds' | 'tiers'>) {
  return effect.displaySeconds ?? `${effect.tiers[0]?.seconds ?? 0}s`;
}

export const PHOTO_FORMATS = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
