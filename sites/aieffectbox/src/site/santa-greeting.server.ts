import { santaGreeting } from './effect-draft';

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

function normalizeToken(value: string) {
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
  const joined = tokens.join('');
  return BLOCKED_NAME_TOKENS.has(joined);
}

export function santaPrompt(firstNames: readonly string[]) {
  const greeting = JSON.stringify(santaGreeting(firstNames));
  return [
    'Make a fictional Christmas Eve home-camera clip starting from the supplied room photo.',
    'Keep the camera fixed and preserve the layout, furnishings, and framing of the room.',
    'Santa Claus walks into frame, puts one wrapped present down, then turns his visible face toward the camera.',
    `In a warm, clear, softly spoken English voice, Santa says this exact line once: ${greeting}`,
    'Speak every name audibly in order, without truncating, skipping, or spelling any of them out. Sync his mouth to the line.',
    'Keep the background quiet. Add no music, captions, other dialogue, or other people.',
  ].join(' ');
}
