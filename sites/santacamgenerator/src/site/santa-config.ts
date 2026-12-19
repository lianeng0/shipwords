import site from '../../site.config';

export const CHILD_NAME_LIMIT = 20;
export const MAX_CHILD_NAMES = 3;
export const PHOTO_FORMATS = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const PHOTO_MIN_SIDE = 160;
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const SITE_LAUNCHED = true;

export function formatMoney(amount: number, currency = 'usd'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100);
}

export const STARTING_PRICE = formatMoney(Math.min(...site.products.map((pack) => pack.price.amount)));

const NAME_TOKEN = /\p{L}[\p{L}\p{M}]*(?:[’'-]\p{L}[\p{L}\p{M}]*)*/u;
const FIRST_NAME_PATTERN = new RegExp(`^${NAME_TOKEN.source}(?: ${NAME_TOKEN.source})?$`, 'u');

export function childFirstName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim().normalize('NFC').replace(/ +/g, ' ');
  return name.length > 0 && name.length <= CHILD_NAME_LIMIT && FIRST_NAME_PATTERN.test(name) ? name : null;
}

export function childFirstNames(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_CHILD_NAMES) return null;
  const names = value.map(childFirstName);
  return names.every((name): name is string => name !== null) ? names : null;
}

export function santaGreeting(names: readonly string[]): string {
  const last = names.at(-1);
  const others = names.slice(0, -1);
  const spokenNames = others.length
    ? `${others.join(', ')}${others.length > 1 ? ',' : ''} and ${last}`
    : last;
  return `Merry Christmas, ${spokenNames}!`;
}

export type SceneId = 'living-room' | 'doorbell-camera' | 'security-camera';

export interface SantaScene {
  id: SceneId;
  label: string;
  shortLabel: string;
  camCode: string;
  path: '/' | '/santa-doorbell-camera' | '/santa-security-camera';
  headline: string;
  summary: string;
  photoLabel: string;
  photoHint: string;
  sampleSrc: string;
}

export const SANTA_SCENES: readonly SantaScene[] = [
  {
    id: 'living-room',
    label: 'Living Room / Tree',
    shortLabel: 'Living Room',
    camCode: 'CAM 01 · LIVING ROOM',
    path: '/',
    headline: 'Santa Caught on Camera Generator',
    summary:
      'Wide living-room or Christmas tree angle where Santa walks into frame, leaves a wrapped gift, and speaks your child’s name.',
    photoLabel: 'Choose a room photo',
    photoHint:
      'Upload one empty photo of your living room, Christmas tree, or fireplace (JPG, PNG, or WebP).',
    sampleSrc: '/samples/santa-living-room.mp4',
  },
  {
    id: 'doorbell-camera',
    label: 'Doorbell Camera',
    shortLabel: 'Doorbell Cam',
    camCode: 'DOORBELL · FRONT ENTRY',
    path: '/santa-doorbell-camera',
    headline: 'Santa Caught on Doorbell Camera Generator',
    summary:
      'Front-porch or entryway doorbell camera angle where Santa arrives at the door, places a present down, and says your child’s name.',
    photoLabel: 'Choose a front porch or doorway photo',
    photoHint:
      'Upload one empty photo of your front porch, stoop, or entryway — works with a Ring-style doorbell view or a phone photo.',
    sampleSrc: '/samples/santa-entryway.mp4',
  },
  {
    id: 'security-camera',
    label: 'Indoor Security Cam',
    shortLabel: 'Security Cam',
    camCode: 'CAM 02 · INDOOR SECURITY',
    path: '/santa-security-camera',
    headline: 'Santa Caught on Security Camera Generator',
    summary:
      'High-corner indoor security-cam perspective capturing Santa crossing your room, placing a gift, and softly speaking 1–3 first names.',
    photoLabel: 'Choose a high-corner room photo',
    photoHint:
      'Upload one wide photo taken from an upper corner of your living room, hallway, or den (no people in frame).',
    sampleSrc: '/samples/santa-cozy-room.mp4',
  },
];

export function findScene(id: string | undefined): SantaScene | undefined {
  return SANTA_SCENES.find((scene) => scene.id === id);
}

export const DEFAULT_SCENE = SANTA_SCENES[0]!;

export interface SantaTier {
  id: string;
  name: string;
  version: number;
  seconds: number;
  credits: number;
  modelId: string;
}

export const SANTA_TIERS: readonly SantaTier[] = [
  {
    id: 'named-greeting',
    name: '8s Santa Cam video (with spoken audio)',
    version: 1,
    seconds: 8,
    credits: 30,
    modelId: 'santa-cam-v1',
  },
];

export const DEFAULT_TIER = SANTA_TIERS[0]!;

interface SampleImage {
  src: string;
  width: number;
  height: number;
}

export interface SantaSample {
  id: string;
  title: string;
  sceneId: SceneId;
  captionLine: string;
  src: string;
  poster: string;
  previewPoster: SampleImage;
  opening: SampleImage;
  captions: string;
  seconds: number;
  width: number;
  height: number;
  fps: number;
  audio: true;
  publishedAt: string;
}

export const SANTA_SAMPLES: readonly SantaSample[] = [
  {
    id: 'living-room',
    title: 'Living Room Tree Cam (2 names)',
    sceneId: 'living-room',
    captionLine: '“Merry Christmas, Maya and Liam!”',
    src: '/samples/santa-living-room.mp4',
    poster: '/samples/santa-living-room.webp',
    previewPoster: { src: '/samples/santa-living-room-preview.webp', width: 784, height: 448 },
    opening: { src: '/samples/santa-living-room-opening.webp', width: 768, height: 439 },
    captions: '/samples/santa-living-room.vtt',
    seconds: 8,
    width: 1344,
    height: 768,
    fps: 24,
    audio: true,
    publishedAt: '2026-12-06T00:00:00+08:00',
  },
  {
    id: 'entryway',
    title: 'Front Entryway Doorbell Cam (3 names)',
    sceneId: 'doorbell-camera',
    captionLine: '“Merry Christmas, Clay, Noah, and Leo!”',
    src: '/samples/santa-entryway.mp4',
    poster: '/samples/santa-entryway.webp',
    previewPoster: { src: '/samples/santa-entryway-preview.webp', width: 784, height: 448 },
    opening: { src: '/samples/santa-entryway-opening.webp', width: 768, height: 439 },
    captions: '/samples/santa-entryway.vtt',
    seconds: 8,
    width: 1344,
    height: 768,
    fps: 24,
    audio: true,
    publishedAt: '2026-12-06T00:00:00+08:00',
  },
  {
    id: 'cozy-room',
    title: 'Indoor Vertical Security Cam (1 name)',
    sceneId: 'security-camera',
    captionLine: '“Merry Christmas, Emma!”',
    src: '/samples/santa-cozy-room.mp4',
    poster: '/samples/santa-cozy-room.webp',
    previewPoster: { src: '/samples/santa-cozy-room-preview.webp', width: 448, height: 784 },
    opening: { src: '/samples/santa-cozy-room-opening.webp', width: 439, height: 768 },
    captions: '/samples/santa-cozy-room.vtt',
    seconds: 8,
    width: 768,
    height: 1344,
    fps: 24,
    audio: true,
    publishedAt: '2026-12-06T00:00:00+08:00',
  },
];

export const HERO_ILLUSTRATION = {
  src: '/santa-camera.webp',
  alt: 'Illustrated Christmas Eve security-camera view of Santa placing a present under a lit tree',
  width: 1200,
  height: 800,
} as const;

export interface SampleWatchCopy {
  ctaLabel: string;
  note: string;
  generatorAnchor: string;
  comparisonLead: string;
  comparisonTail: string;
  secondaryPath: '/catch-santa-in-my-house' | '/personalized-santa-video';
  secondaryLabel: string;
  trustNote: string;
}

interface SampleWatchBase extends Omit<SampleWatchCopy, 'ctaLabel' | 'note' | 'trustNote'> {
  activeCtaLabel: string;
  pausedCtaLabel: string;
  activeNote: string;
  pausedNote: string;
}

const SAMPLE_WATCH_BASE: Record<SceneId, SampleWatchBase> = {
  'security-camera': {
    activeCtaLabel: 'Make My Santa Security Camera Video',
    pausedCtaLabel: 'Preview My Room Photo Free',
    activeNote: `Use 1 empty room photo to create a personalized ${DEFAULT_TIER.seconds}s AI Santa clip saying 1–3 children’s names.`,
    pausedNote:
      'Use 1 empty room photo to preview the high-corner security-camera angle and spoken greeting line free on your device.',
    generatorAnchor: 'Santa security camera generator',
    comparisonLead: 'Want Santa walking across your own living room, hallway, or den?',
    comparisonTail:
      'to upload one empty room photo, test the high-corner security-camera framing free on your device, and add 1–3 children’s spoken names.',
    secondaryPath: '/catch-santa-in-my-house',
    secondaryLabel: 'How to frame your house →',
  },
  'doorbell-camera': {
    activeCtaLabel: 'Make My Santa Doorbell Camera Video',
    pausedCtaLabel: 'Preview My Porch Photo Free',
    activeNote: `Use 1 empty porch photo to create a personalized ${DEFAULT_TIER.seconds}s AI Santa clip saying 1–3 children’s names.`,
    pausedNote:
      'Use 1 empty porch photo to preview the doorbell camera framing and spoken greeting line free on your device.',
    generatorAnchor: 'Santa doorbell camera generator',
    comparisonLead: 'Want Santa arriving on your own front porch or entryway?',
    comparisonTail:
      'to upload one empty doorway photo, preview the doorbell framing free on your device, and add 1–3 children’s spoken names.',
    secondaryPath: '/personalized-santa-video',
    secondaryLabel: 'How spoken names work →',
  },
  'living-room': {
    activeCtaLabel: 'Make My Santa Cam Video',
    pausedCtaLabel: 'Preview My Room Photo Free',
    activeNote: `Use 1 empty room photo to create a personalized ${DEFAULT_TIER.seconds}s AI Santa clip saying 1–3 children’s names.`,
    pausedNote:
      'Use 1 empty room photo to preview the living-room camera framing and spoken greeting line free on your device.',
    generatorAnchor: 'Santa caught on camera generator',
    comparisonLead: 'Want Santa leaving a gift beside your own Christmas tree?',
    comparisonTail:
      'to upload one empty room photo, preview the tree-cam framing free on your device, and add 1–3 children’s spoken names.',
    secondaryPath: '/personalized-santa-video',
    secondaryLabel: 'How spoken names work →',
  },
};

export function sampleWatchCopy(sceneId: SceneId, checkout: boolean): SampleWatchCopy {
  const { activeCtaLabel, pausedCtaLabel, activeNote, pausedNote, ...base } = SAMPLE_WATCH_BASE[sceneId];
  const trustNote = checkout
    ? `1 empty photo · Free browser preview · No app · From ${STARTING_PRICE} one-time`
    : '1 empty photo · Free on-device browser preview · No app download';
  return {
    ...base,
    ctaLabel: checkout ? activeCtaLabel : pausedCtaLabel,
    note: checkout ? activeNote : pausedNote,
    trustNote,
  };
}
