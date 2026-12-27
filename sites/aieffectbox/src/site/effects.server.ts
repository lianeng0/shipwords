import { LEAVING_2026, RAINBOW_BREATH, STEPPING_2027 } from './effect-draft';

/**
 * Verified B-class production prompt for Stepping Into 2027 (MiniMax H3, 768P, 8s, 9:16, single adult photo).
 * Zero mention of animals or extra people so the model keeps strictly one subject throughout.
 */
export const steppingInto2027Prompt = [
  'Create a cinematic 8-second vertical 9:16 video featuring only the single adult person from the reference photo—preserving their exact face, hair, skin tone, proportions, and outfit throughout. Only one person appears in the entire video; no other people and no animals.',
  '0–2.5s: Medium-wide cinematic shot on a rain-slicked dark city avenue at night. Towering weathered metallic "2026" numerals glow with dying embers behind the person. Facing the numerals at a slight angle, the person calmly flicks a small golden sparkler lighter and touches the flame to the "2026" numerals.',
  '2.5–4.5s: The giant "2026" numerals erupt into a dramatic golden fireball and swirling shower of glowing embers reflected across the wet asphalt. Completely calm and unflinching, the person turns away from the blast and begins striding confidently forward toward the camera in smooth heroic slow motion, warm firelight rim-lighting their jacket and hair.',
  '4.5–8s: The camera glides smoothly backward at a low hero angle as the smoke clears behind them to reveal massive radiant golden-white "2027" numerals blazing down the avenue, framed by vivid golden and emerald fireworks bursting across the night sky. The person arrives in a sharp medium shot facing the lens with a calm, confident smile.',
  'Spell only "2026" then "2027" accurately. No other text, captions, signs, brands, logos, or corner watermarks. Photorealistic cinematic night film look, natural motion physics, crisp facial identity, no extra limbs.',
  'Original cinematic audio: crisp lighter flick and ignition whoosh, deep resonant bass drop on the flame burst, crackling embers, firework booms, and a brief uplifting original orchestral-synth swell. No singing, speech, lyrics, or borrowed music.',
].join(' ');

/**
 * Verified B-class production prompt for Rainbow Breath Effect (MiniMax H3, 768P, 6s, 9:16, single adult portrait).
 * Preserves the exact person, outfit, and real background from the reference photo while exhaling luminous rainbow mist.
 */
export const rainbowBreathPrompt = [
  'Create a continuous 6-second vertical 9:16 handheld smartphone portrait video of only the exact person from the reference photo, keeping their exact face, eyes, hair, clothing, and real background environment completely intact. Fixed camera at close-up to chest-up framing, no cuts, no scene changes.',
  '0–1.5s: The person looks directly into the camera with a warm, relaxed expression, gently inhales, and subtly parts their lips.',
  '1.5–4.5s: They slowly exhale a lush, dense, translucent plume of glowing neon rainbow vapor—swirling ribbons of electric cyan, hot magenta, golden yellow, and radiant violet mist streaming smoothly from their mouth toward the lens. The luminous mist curls organically across the foreground and casts realistic soft prismatic light reflections onto their cheeks, eyes, hair, and shoulders while keeping their face clearly recognizable.',
  '4.5–6s: The shimmering rainbow mist drifts upward and dissipates naturally into delicate glowing haze as the person breaks into a joyful, natural smile toward the camera.',
  'Only one person appears. Photorealistic skin, natural blinking, realistic volumetric smoke physics, no identity drift, no extra hands, no text, no subtitles, no logos, no corner watermarks.',
  'Original native audio: soft gentle inhale, airy sparkling whoosh as the rainbow mist blooms, and a brief dreamy original synth-chime beat. No vocals, singing, speech, or borrowed music.',
].join(' ');

const leaving2026Prompt = [
  'One continuous 12-second photorealistic vertical film, locked tripod, deep focus. Camera on the near cliff looking straight DOWN THE LENGTH of a long narrow wooden suspension footbridge across a misty alpine gorge. One-point perspective. The planks start at bottom center and recede into the distance. Both rope railings converge at a tiny distant bridge gate in the upper center.',
  'Two copies of the same adult from the portrait, same face, hair, age and skin tone, both in identical tailored crimson wool overcoats, elegant European winter street style. Replace the entire photo background. No other people.',
  'Near self: waist-up, large on the right third of the foreground, one step from camera at the near entrance. Far self: small full body, only one eighth of frame height, standing BETWEEN the two distant gateposts at the very end of the path, 30 meters BEHIND the near self. The whole empty span separates them in depth. Hold both in this exact composition. Never cut or rotate to a side angle.',
  '0–3s: The near self steps onto the near landing facing camera, pauses and looks back over one shoulder along the bridge toward the distant self.',
  '3–7s: The tiny far self raises one arm high and waves goodbye. The near self looks directly down the span and returns the wave. Leave the center of frame open so we clearly see both waves.',
  '7–10s: Golden embers bloom into bright flames along the empty middle planks between them. Keep both people visible and safe on their respective landings, same camera, same scale, fire below the distant face.',
  '10–12s: The near self turns toward camera with a bittersweet smile and steps forward past the right edge. The distant figure stays at the vanishing point. Wind, footsteps and fire crackle only. No music, speech, text, numbers or logos.',
].join(' ');

const PROMPTS: Readonly<Record<string, string>> = {
  [LEAVING_2026]: leaving2026Prompt,
  [STEPPING_2027]: steppingInto2027Prompt,
  [RAINBOW_BREATH]: rainbowBreathPrompt,
};

export function photoReferencePrompt(slug: string): string | null {
  return PROMPTS[slug] ?? null;
}
