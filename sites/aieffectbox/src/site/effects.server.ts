import { RAINBOW_BREATH, STEPPING_2027 } from './effect-draft';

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

const PROMPTS: Readonly<Record<string, string>> = {
  [STEPPING_2027]: steppingInto2027Prompt,
  [RAINBOW_BREATH]: rainbowBreathPrompt,
};

export function photoReferencePrompt(slug: string): string | null {
  return PROMPTS[slug] ?? null;
}
