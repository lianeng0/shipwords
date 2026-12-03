import { santaGreeting } from './effect-draft';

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
