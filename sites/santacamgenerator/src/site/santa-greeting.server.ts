import { type SceneId, santaGreeting } from './santa-config';

// Block prompt-control keywords, profanity, and abusive terms from being spoken by Santa.
const BLOCKED_NAME_TOKENS = new Set([
  'ignore',
  'system',
  'prompt',
  'instruction',
  'instructions',
  'override',
  'assistant',
  'developer',
  'admin',
  'fuck',
  'fucking',
  'fucker',
  'shit',
  'shitty',
  'bitch',
  'bastard',
  'asshole',
  'dick',
  'cock',
  'cunt',
  'pussy',
  'whore',
  'slut',
  'porn',
  'nude',
  'naked',
  'kill',
  'murder',
  'suicide',
  'rape',
  'nazi',
  'hitler',
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'terrorist',
  'bomb',
]);

function normalizeToken(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase();
}

export function isBlockedSantaName(name: string): boolean {
  const tokens = normalizeToken(name)
    .split(/[\s’'-]+/)
    .filter(Boolean);
  if (tokens.some((token) => BLOCKED_NAME_TOKENS.has(token))) return true;
  return BLOCKED_NAME_TOKENS.has(tokens.join(''));
}

const SCENE_DIRECTIONS: Record<SceneId, readonly string[]> = {
  'living-room': [
    'Make a fictional Christmas Eve home-camera clip starting from the supplied living room photo.',
    'Keep the camera fixed and preserve the layout, tree, furnishings, and lighting of the room.',
    'Santa Claus quietly walks into frame, sets one wrapped present down near the tree or hearth, then turns his visible face toward the camera.',
  ],
  'doorbell-camera': [
    'Make a fictional Christmas Eve front-doorbell camera clip starting from the supplied porch or entryway photo.',
    'Keep the fixed wide-angle doorbell lens perspective and preserve the doorway, porch lighting, and framing.',
    'Santa Claus steps onto the porch carrying a gift bag, gently places one wrapped present beside the door, then looks directly toward the doorbell camera lens.',
  ],
  'security-camera': [
    'Make a fictional Christmas Eve indoor security-camera clip starting from the supplied room photo.',
    'Keep the high fixed security-camera perspective completely steady and preserve the exact room geometry, shadows, and furniture.',
    'Santa Claus quietly walks across the room, places one wrapped present down, then glances up toward the corner camera with a gentle smile.',
  ],
};

export function santaPrompt(firstNames: readonly string[], scene: SceneId = 'living-room'): string {
  const greeting = JSON.stringify(santaGreeting(firstNames));
  const direction = SCENE_DIRECTIONS[scene] ?? SCENE_DIRECTIONS['living-room'];
  return [
    ...direction,
    `In a warm, clear, softly spoken English voice, Santa says this exact line once: ${greeting}`,
    'Speak every name audibly in order, without truncating, skipping, or spelling any of them out. Sync his mouth naturally to the line.',
    'Keep the background quiet with realistic room ambience. Add no music, on-screen captions, extra dialogue, or other people.',
  ].join(' ');
}
