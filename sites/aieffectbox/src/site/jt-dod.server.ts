export const dancePrompt =
  'Create a single continuous vertical phone video of the adult in the reference photo doing an upbeat, playful solo hip-hop dance. Keep the same face, hair, outfit, lighting and background. Frame the entire dancer with both shoes visible and space for raised arms. Fixed camera, no cuts, no zoom. Start moving immediately. First three seconds: two springy side steps with alternating finger points toward the lens. Next three seconds: roll both forearms around each other at chest height while bouncing on bent knees. Next three seconds: step to one side, reach across the body and rebound to center. Last three seconds: lift both arms overhead, bounce twice and hold a big smiling finish. Natural weight shifts, articulated hands, shoes stay on the floor. One adult only. Original syncopated instrumental dance beat with punchy drums, claps and bass. No singing, speech, borrowed music, text, branding, props or costume changes.';
export const duoPrompt =
  'Make a single continuous vertical phone video of exactly the two adults from the reference photo dancing side by side in sync. Preserve both distinct faces, hair, clothes, left and right positions, lighting and background. Both bodies visible from head to shoes with room above. Fixed camera, no cuts. The two friends do a playful synchronized hip-hop routine from the first beat. First three seconds: both bounce on bent knees and point toward the lens twice. Next three seconds: they roll their forearms around each other at chest height while stepping in place. Next three seconds: each leans outward with an outside arm reach and rebounds to center. Last three seconds: both lift their hands overhead and bounce twice, ending smiling together. Keep them separate, feet grounded, never cross or touch, no one else enters. Original syncopated instrumental beat with drums, claps and bass, no vocals, speech, borrowed music, text or logos.';

/**
 * Verified A1 production edit prompt for Yir Kling 4.0 Flash (Edit @video_1):
 * - Zero hardcoded move names (so text never competes with @video_1 timing or poses).
 * - Zero hardcoded clothing or scene assumptions (works for indoor close-up and distant outdoor photos alike).
 * - Rewrite @image1 -> @image_1 as required by Kling 4.0 / 4.0 Flash on Yir.
 */
export function jtDodEditPrompt(images: Readonly<Record<string, string>>) {
  const target = Object.values(images)[0]!.replace(/^@image(\d+)$/, '@image_$1');
  return [
    'Edit @video_1.',
    `Completely replace the original dancer and the entire room background in @video_1 with the real person and the exact background environment, ground, surroundings, and lighting from ${target}.`,
    `The person keeps their exact face, hair, facial features, skin tone, body proportions, clothing, and footwear from ${target}.`,
    "Keep the original dancer's exact position, full-body pose, torso lean angle, deep squat depth, limb trajectories, double-arm parallel motions, head direction, lively joyful facial expressions, footwork, timing, and video duration frame by frame.",
    'Only one person appears in the video; do not keep any clothing, face, furniture, walls, or background from @video_1. Photorealistic human skin, natural realistic motion and clothing physics.',
  ].join(' ');
}
