import { CHILD_NAME_LIMIT, effects, launchEffect } from './effect-draft';
import { pageModified } from './page-dates';

const launchTier = launchEffect.tiers[0];
const launchSeconds = launchTier?.seconds ?? 8;
const launchCredits = launchTier?.credits ?? 30;

export interface GuideTable {
  head: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface GuideSection {
  heading: string;
  paragraphs: readonly string[];
  table?: GuideTable;
  bullets?: readonly string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface SiteGuide {
  slug: string;
  kicker: string;
  title: string;
  description: string;
  directAnswer: string;
  effectSlug: string;
  /** 'hub' marks multi-effect comparison or evergreen guides surfaced across the site. */
  scope?: 'effect' | 'hub';
  /** Optional list of effects featured by a hub guide (used for availability and CTAs). */
  relatedEffectSlugs?: readonly string[];
  publishedOn: string;
  reviewedOn: string;
  sections: readonly GuideSection[];
  faq: readonly GuideFaq[];
}

const primarySlug = (effects.find((entry) => entry.launched) ?? launchEffect).slug;

export const SITE_GUIDES: readonly SiteGuide[] = [
  {
    slug: 'choose-a-photo-for-leaving-my-old-self-in-2026',
    kicker: 'New Year guide',
    title: 'How to make the Leaving My Old Self in 2026 AI video',
    description:
      'Step-by-step guide to the Leaving My Old Self in 2026 burning rope-bridge AI video—best portrait tips, caption timing, and how to make it on the web.',
    directAnswer:
      'Preview one sharp, front-facing head-and-shoulders photo of one adult locally on AIEffectBox, then submit it to our video generation service to receive a ~12-second 768 × 1344 vertical Leaving My Old Self in 2026 MP4 without installing an editing app. The AI renders both versions of you across a misty rope bridge that catches fire, with ambient sound and no baked-in text or watermark, for 30 credits ($5.60–$6.99 per clip).',
    effectSlug: 'leaving-my-old-self-in-2026',
    publishedOn: '2026-12-29',
    reviewedOn: pageModified('/guides/choose-a-photo-for-leaving-my-old-self-in-2026'),
    sections: [
      {
        heading: 'Best portrait checklist for the burning bridge trend',
        paragraphs: [
          'Because one portrait drives both the foreground figure looking back and the distant double waving from across the span, a crisp, evenly lit head-and-shoulders photo produces the strongest likeness. You do not need two photos or a crimson coat—the scene and outfits are generated automatically.',
          'Keep both eyes visible, avoid sunglasses or harsh side shadows, and skip group photos or photo collages.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One centered adult', 'Group photos, couples, or collages'],
            [
              'Framing',
              'Head and shoulders facing the lens',
              'Tiny distant faces or extreme top-down angles',
            ],
            ['Lighting', 'Even indoor or soft daylight', 'Heavy shadows across one side of the face'],
            ['Clothing', 'Any everyday outfit (coat is generated)', 'Busy hats or hands covering the face'],
            [
              'Output file',
              '~12.25s 768 × 1344 @ 24 fps MP4, no watermark',
              'Low-res screenshots or blurred crops',
            ],
          ],
        },
      },
      {
        heading: 'Caption timing for TikTok, Reels, and Shorts',
        paragraphs: [
          'Every clip ships intentionally free of burned-in text so you can control language, font, and exact beat timing inside TikTok, Instagram Reels, or YouTube Shorts.',
          'Use the timeline below to land the emotional contrast cleanly between the farewell wave and the bridge igniting:',
        ],
        table: {
          head: ['Timestamp', 'Visual & audio cue', 'Suggested on-screen caption'],
          rows: [
            [
              '0:00 – 0:04',
              'Footsteps on wooden planks, looking back toward the distant double',
              '“Leaving my old self in 2026”',
            ],
            [
              '0:04 – 0:08',
              'Far-end wave and soft crackling as flames begin to rise',
              '“Thank you for getting me here”',
            ],
            [
              '0:08 – 0:12',
              'Fire roars across the planks as you turn forward',
              '“No way back, only forward → 2027”',
            ],
          ],
        },
      },
      {
        heading: 'Making the clip without CapCut',
        paragraphs: [
          'AIEffectBox lets you preview your portrait in your browser and submit it to our video generation service without installing a separate template app. Instead of stitching still slides, it renders a continuous ~12-second AI scene from one photo and delivers a watermark-free MP4.',
          'After downloading the clean MP4 from your dashboard, you can import it into TikTok, Reels, CapCut, or any editor to add your own captions, pair a permitted sound, and turn on the AI-generated disclosure label.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do I need CapCut to make the Leaving My Old Self in 2026 video?',
        answer:
          'No. Preview your portrait in your browser on AIEffectBox and submit it to our video generation service for the full ~12-second burning bridge clip. Download the watermark-free MP4 and post it directly or add captions in any app.',
      },
      {
        question: 'Do I need an old photo from 2026 and a new photo?',
        answer:
          'No. One clear recent adult portrait is used for both versions of you across the rope bridge.',
      },
      {
        question: 'How much does one video cost and what if generation fails?',
        answer:
          'Each Leaving My Old Self in 2026 video costs 30 credits ($5.60–$6.99 per clip depending on the one-time credit pack). Credits never expire, and failed tasks return all 30 credits automatically.',
      },
    ],
  },
  {
    slug: 'he-wanna-pay-full-price-video-guide',
    kicker: 'Meme video guide',
    title: 'How to make a He Wanna Pay Full Price AI meme video',
    description:
      'Casting tips, caption ideas, 9:16 vs 16:9 framing, and pet-mode setup for the viral He Wanna Pay Full Price phone-store celebration AI video.',
    directAnswer:
      'Upload two clear, front-facing photos for the celebrating salespeople (plus an optional third customer photo) on AIEffectBox, pick 9:16 portrait or 16:9 landscape, add an optional caption up to 80 characters, and generate a ~12-second AI parody video with original synthetic voices and a handclap beat for 30 credits ($5.60–$6.99 per clip).',
    effectSlug: 'he-wanna-pay-full-price',
    publishedOn: '2026-12-29',
    reviewedOn: pageModified('/guides/he-wanna-pay-full-price-video-guide'),
    sections: [
      {
        heading: 'Choosing your 2 or 3 cast photos',
        paragraphs: [
          'The gag works best when both salespeople have sharp, front-facing expressions and clear lighting. You can cast friends, coworkers, or toggle All-pet cast to put two dogs or cats behind the counter.',
          'The third customer slot is optional: upload a third face for the person picking up the bill, or leave it blank to let the model generate a fictional shopper automatically.',
        ],
        table: {
          head: ['Slot', 'Requirement', 'Best photo tip'],
          rows: [
            ['Salesperson 1', 'Required · 1 face', 'Front-facing portrait or pet face with clear eyes'],
            ['Salesperson 2', 'Required · 1 face', 'Distinct face and well-lit framing matching slot 1'],
            ['Customer', 'Optional · 1 face', 'Leave blank for a fictional shopper or cast the “payer”'],
            ['Aspect ratio', '9:16 or 16:9', 'Use 9:16 for TikTok/Reels/Shorts; 16:9 for wide counter shots'],
          ],
        },
      },
      {
        heading: 'High-engagement caption formulas (under 80 characters)',
        paragraphs: [
          'Because the chant pays off any everyday moment where someone refuses to split the bill or asks no questions about price, short plain-punctuation captions hit hardest. Skip emoji so generated on-screen typography stays readable, or leave the caption blank and overlay text in your posting app.',
        ],
        bullets: [
          'Friends & dining: “When your friend covers the whole dinner” or “When he says just put it on my card”',
          'Family chats: “Dad paying for the whole family trip” or “Grandma said order anything you want”',
          'Work & small business: “The client who never asks for a discount” or “When the invoice gets paid the same day”',
        ],
      },
      {
        heading: 'Original synthetic audio and rights compliance',
        paragraphs: [
          'AIEffectBox generates fresh synthetic voices and a handclap rhythm for every render—no broadcast footage, third-party recordings, or celebrity likenesses are used.',
          'For human casts, only upload photos of yourself or adults who gave you permission—never celebrities, public figures, or anyone under 18. All-pet casts are also welcome. Turn on the AI-generated label when sharing publicly.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I make the He Wanna Pay Full Price video with pets?',
        answer:
          'Yes. Check the All-pet cast option and upload two pet portraits (plus an optional third pet for the customer) to cast animals behind the counter.',
      },
      {
        question: 'Should I choose 9:16 portrait or 16:9 landscape?',
        answer:
          'Choose 9:16 (768 × 1344) for TikTok, Instagram Reels, and YouTube Shorts, or 16:9 (1344 × 768) when you want a wider view showing both salespeople and the shopper across the counter.',
      },
      {
        question: 'Why skip emoji in the caption field?',
        answer:
          'Plain letters, numbers, and basic punctuation render much more reliably inside AI-generated video text. You can also leave the caption empty and add styled captions after download.',
      },
    ],
  },
  {
    slug: 'new-year-2027-ai-video-trends',
    kicker: 'Trend comparison',
    title: 'New Year 2027 AI video trends: compare one-photo templates',
    description:
      'Compare the top two viral New Year 2026–2027 AI video trends from one photo: Leaving My Old Self in 2026 vs Stepping Into 2027—length, cost, audio, and when to use each.',
    directAnswer:
      'Two one-photo AI video trends lead New Year 2026–2027 posts on AIEffectBox: Leaving My Old Self in 2026 (~12s emotional rope-bridge farewell, 30 credits) and Stepping Into 2027 (8s Burn 2026 fireball walk under 2027 fireworks, 15 credits). Both ship as watermark-free 768 × 1344 vertical 24 fps MP4s with original audio from a single adult portrait.',
    effectSlug: 'leaving-my-old-self-in-2026',
    scope: 'hub',
    relatedEffectSlugs: ['leaving-my-old-self-in-2026', 'stepping-into-2027'],
    publishedOn: '2026-12-29',
    reviewedOn: pageModified('/guides/new-year-2027-ai-video-trends'),
    sections: [
      {
        heading: 'Side-by-side comparison: Leaving 2026 vs Stepping Into 2027',
        paragraphs: [
          'Both templates turn one adult photo into a vertical 9:16 New Year clip in minutes, but they fit different storytelling moods and budgets. Use this breakdown to pick the right template—or run both from one 90-credit pack.',
        ],
        table: {
          head: ['Spec', 'Leaving My Old Self in 2026', 'Stepping Into 2027'],
          rows: [
            [
              'Story & mood',
              'Reflective goodbye wave across a burning rope bridge',
              'High-energy Burn 2026 ignition & 2027 fireworks stride',
            ],
            [
              'Photo needed',
              '1 head-and-shoulders adult portrait',
              '1 portrait, three-quarter, or full-body adult photo',
            ],
            ['Measured duration', '~12.25s (768 × 1344 @ 24 fps)', '8s (768 × 1344 @ 24 fps)'],
            [
              'Built-in text / year',
              'Text-free (add custom captions in TikTok/Reels)',
              'Giant burning “2026” and glowing “2027” numerals',
            ],
            [
              'Audio included',
              'Ambient footsteps & crackling fire',
              'Lighter spark, fiery bass drop, fireworks & synth swell',
            ],
            ['Credits & unit cost', '30 credits ($5.60–$6.99 / clip)', '15 credits ($2.80–$3.50 / clip)'],
          ],
        },
      },
      {
        heading: 'Which New Year AI video trend should you post?',
        paragraphs: [
          'Choose Leaving My Old Self in 2026 if you want a reflective, story-driven reel where your own text overlay carries the punchline—such as closing out a tough chapter, moving cities, or celebrating personal growth.',
          'Choose Stepping Into 2027 if you want an instant bold countdown reveal that works straight out of the box with giant 2026 → 2027 numerals, dramatic lighting, and cinematic sound at half the credit cost (15 credits, so a $6.99 30-credit pack covers two videos).',
        ],
      },
      {
        heading: 'Privacy, adult consent, and watermark-free delivery',
        paragraphs: [
          'Both templates require one photo of yourself or an adult who gave permission—never celebrities, public figures, or anyone under 18. Source photo EXIF metadata is stripped before upload, photos expire within 24 hours, finished MP4s download without watermarks for seven days, and failed renders return credits automatically.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I make both New Year 2027 videos with one credit pack?',
        answer:
          'Yes. Credits work across every template on AIEffectBox. A 90-credit pack ($18.99) covers both one Leaving My Old Self in 2026 clip (30 credits) and up to four Stepping Into 2027 clips (15 credits each), with remaining credits never expiring.',
      },
      {
        question: 'Do either of the New Year templates add watermarks?',
        answer:
          'No. Both templates deliver watermark-free 768 × 1344 vertical MP4 clips. Remember to enable the AI-generated label in TikTok, Instagram, or YouTube when posting.',
      },
      {
        question: 'Do I need to install CapCut or write AI prompts?',
        answer:
          'No. Start from your mobile or desktop browser—preview your photo locally, then submit it to our video generation service with pre-configured camera motion, lighting, and sound.',
      },
    ],
  },
  {
    slug: 'tiktok-ai-video-effects-from-one-photo',
    kicker: 'Complete catalog guide',
    title: 'Best photo-to-video AI effects for TikTok & Reels (2026–2027)',
    description:
      'Compare every live photo-to-video AI effect on AIEffectBox—clip length, photo requirements, credit cost, audio strategy, and watermark-free delivery without subscriptions.',
    directAnswer:
      'AIEffectBox offers six verified photo-to-video AI effects for TikTok, Reels, Shorts, and family sharing—from 15-credit one-photo clips ($2.80–$3.50 each for Stepping Into 2027, Rainbow Breath, and JT DOD Dance) to 30-credit cinematic and multi-photo skits ($5.60–$6.99 each for Leaving My Old Self in 2026, He Wanna Pay Full Price, and Santa Caught on Camera). Every pack is one-time with no subscription, no watermark, 24-hour photo expiry, and automatic credit returns on failure.',
    effectSlug: primarySlug,
    scope: 'hub',
    relatedEffectSlugs: [
      'leaving-my-old-self-in-2026',
      'stepping-into-2027',
      'rainbow-breath-effect',
      'jt-dod-dance',
      'he-wanna-pay-full-price',
      'santa-caught-on-camera-generator',
    ],
    publishedOn: '2026-12-29',
    reviewedOn: pageModified('/guides/tiktok-ai-video-effects-from-one-photo'),
    sections: [
      {
        heading: 'Every live AI video effect compared',
        paragraphs: [
          'Instead of locking you into a recurring monthly subscription or hiding output quality behind stock previews, every effect below publishes real verified sample videos with measured resolution, duration, and audio specifications.',
        ],
        table: {
          head: ['Effect', 'Photo input', 'Length & format', 'Credits (est. unit price)', 'Audio delivery'],
          rows: [
            [
              'Leaving My Old Self in 2026',
              '1 adult portrait',
              '~12s · 9:16 24 fps',
              '30 ($5.60–$6.99)',
              'Ambient footsteps & fire',
            ],
            [
              'Stepping Into 2027',
              '1 adult portrait/full-body',
              '8s · 9:16 24 fps',
              '15 ($2.80–$3.50)',
              'Original fire & fireworks audio',
            ],
            [
              'Rainbow Breath Effect',
              '1 adult close-up selfie',
              '~6.6s · 9:16 24 fps',
              '15 ($2.80–$3.50)',
              'Original breath & synth shimmer',
            ],
            [
              'JT DOD Dance AI',
              '1 full-body adult photo',
              '10s · 9:16 24 fps',
              '15 ($2.80–$3.50)',
              'Original 150 BPM beat + silent MP4',
            ],
            [
              'He Wanna Pay Full Price',
              '2–3 cast or pet photos',
              '~12s · 9:16 or 16:9',
              '30 ($5.60–$6.99)',
              'Original synthetic chant & beat',
            ],
            [
              'Santa Caught on Camera',
              '1 empty room photo',
              '8s · home-cam MP4',
              '30 ($5.60–$6.99)',
              'Spoken English (1–3 first names)',
            ],
          ],
        },
      },
      {
        heading: 'Audio, copyright safety, and TikTok sound sync',
        paragraphs: [
          'Copyrighted songs are never baked into downloads. Effects with native cinematic audio (Stepping Into 2027, Rainbow Breath, Leaving My Old Self in 2026, He Wanna Pay Full Price, Santa) ship ready to post with original sound, while JT DOD Dance includes both an original 150 BPM instrumental beat and a dedicated silent MP4 (jt-dod-silent.mp4) with a direct TikTok sound link calibrated to 0:02.',
          'If you want to pair any other effect with a permitted platform track in TikTok or Instagram Reels, mute the clip’s original sound in the app editor and enable the AI-generated disclosure label.',
        ],
      },
      {
        heading: 'How one-time credit packs keep costs predictable',
        paragraphs: [
          'AIEffectBox sells three one-time packs—30 credits ($6.99), 90 credits ($18.99), and 300 credits ($55.99)—that never expire and work across all live effects. There is no auto-renewal, failed tasks refund credits automatically, and fully unused packs are eligible for a 14-day payment refund.',
        ],
      },
    ],
    faq: [
      {
        question: 'Which photo-to-video AI effect is the cheapest to try?',
        answer:
          'Stepping Into 2027, Rainbow Breath Effect, and JT DOD Dance AI each cost 15 credits—so one $6.99 (30-credit) pack lets you create two videos ($3.50/clip), dropping to $2.80/clip on the 300-credit pack.',
      },
      {
        question: 'Do I need to subscribe to make AI videos on AIEffectBox?',
        answer:
          'No. Every credit pack is a one-time purchase with no recurring billing, and purchased credits never expire.',
      },
      {
        question: 'How long are uploaded photos kept?',
        answer:
          'Previews stay on your device until you submit. Uploaded source photos have EXIF metadata stripped and stop being accessible within 24 hours; finished videos stay private to your dashboard for seven days or until you delete them.',
      },
    ],
  },
  {
    slug: 'santa-camera-room-photo',
    kicker: 'Framing guide',
    title: 'How to take a photo for a Santa camera clip',
    description:
      'Camera angle, room lighting, and framing tips so one still photo produces a believable Christmas Eve Santa security-camera video.',
    directAnswer:
      'Stand near an upper corner or doorway and shoot a wide, steady photo of your empty living room with a clear floor path beside the Christmas tree or fireplace. Keep the tree lights or one soft lamp on, leave people and mirrors out of frame, and upload a JPG, PNG, or WebP file up to 10 MB.',
    effectSlug: 'santa-caught-on-camera-generator',
    publishedOn: '2026-12-03',
    reviewedOn: pageModified('/guides/santa-camera-room-photo'),
    sections: [
      {
        heading: 'Pick a high, wide corner angle',
        paragraphs: [
          'Real indoor security cameras sit slightly above eye level in a corner or near a doorway. Taking your room photo from a high corner creates natural floor depth and gives Santa room to enter and place a gift without crowding the frame.',
          'Hold the phone steady and avoid extreme portrait zoom. Include the floor in front of the Christmas tree, hearth, or front entry so the gift lands cleanly in view.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Camera angle', 'Corner or doorway, eye level or higher', 'Low floor angle or tight close-up'],
            [
              'Floor space',
              'Open 1–2 meter path near tree or hearth',
              'Cluttered foreground blocking the tree',
            ],
            ['Lighting', 'Tree lights plus one soft nearby lamp', 'Pitch-black room or harsh camera flash'],
            ['Subjects in frame', 'Empty room only', 'Children, adults, pets, or family mirrors'],
            ['File format', 'Clear JPG, PNG, or WebP (≤ 10 MB)', 'Blurry screenshots or heavy watermarks'],
          ],
        },
      },
      {
        heading: 'Keep evening light warm and readable',
        paragraphs: [
          'Turn off bright overhead ceiling lights if you want a late-night Christmas Eve look, but leave the Christmas tree lights and one dim hallway or table lamp glowing. Complete darkness hides room edges and makes motion look muddy.',
          'Before uploading, glance around the frame for mail, school badges, house numbers, or reflective glass showing someone holding the phone.',
        ],
      },
      {
        heading: 'Test the crop on your device first',
        paragraphs: [
          'The photo picker on the Santa Caught on Camera Generator previews your image locally in your browser. Nothing is uploaded until you sign in and start a generation task, so you can compare two or three angles freely.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I shoot the room photo on my phone instead of a real security camera?',
        answer:
          'Yes. Any phone photo in JPG, PNG, or WebP up to 10 MB works well, especially when shot from a high corner with warm evening lighting.',
      },
      {
        question: 'Should my child be in the room photo?',
        answer:
          'No. Always use a still photo of the empty room on its own. Keep children, adults, reflections, and personal details out of the image.',
      },
      {
        question: 'Landscape or vertical phone photo?',
        answer:
          'A wide horizontal photo usually gives the clearest doorway-to-tree path for a home-camera look, though any sharp room photo up to 10 MB is accepted.',
      },
    ],
  },
  {
    slug: 'santa-caught-on-camera-guide',
    kicker: 'Effect overview',
    title: 'Santa Camera Guide: Names, Audio & Privacy',
    description:
      'Everything to know before generating a personalized Santa security-camera clip: 1 to 3 spoken first names, clip length, credits, and honest AI disclosure.',
    directAnswer: `AIEffectBox’s ${launchEffect.name} turns one room photo into a ${launchSeconds}-second fictional Christmas Eve clip with spoken English audio. You enter one to three children’s first names, preview the exact greeting line on screen before generating, and download the finished clip from your dashboard for seven days.`,
    effectSlug: 'santa-caught-on-camera-generator',
    publishedOn: '2026-12-06',
    reviewedOn: pageModified('/guides/santa-caught-on-camera-guide'),
    sections: [
      {
        heading: 'How the spoken greeting formats 1 to 3 names',
        paragraphs: [
          `Enter first names only — up to three names, 1–2 words and up to ${CHILD_NAME_LIMIT} characters each — in the exact order you want Santa to say them. The generator builds one short spoken English line and displays it on the page before you start a task.`,
        ],
        table: {
          head: ['Names entered', 'Spoken greeting line'],
          rows: [
            ['1 child (Maya)', '“Merry Christmas, Maya!”'],
            ['2 children (Maya, Liam)', '“Merry Christmas, Maya and Liam!”'],
            ['3 children (Maya, Liam, Zoë)', '“Merry Christmas, Maya, Liam, and Zoë!”'],
          ],
        },
      },
      {
        heading: 'Credits, failed tasks, and review before sharing',
        paragraphs: [
          `Each Santa clip uses ${launchCredits} credits from a one-time credit pack. Purchased credits never expire and work across effects on AIEffectBox. If a generation task fails, the ${launchCredits} credits return automatically to your account balance.`,
          'Because AI video and speech synthesis can occasionally slip on unusual spellings or room geometry, watch the finished clip with sound before showing it to your family or sharing it online.',
        ],
      },
      {
        heading: 'Share responsibly as AI-generated holiday fiction',
        paragraphs: [
          'The clip is designed as playful Christmas Eve storytelling, not genuine surveillance footage. When posting publicly on social media or group chats where viewers might mistake it for a real home-camera recording, label it clearly as AI-generated.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can Santa speak languages other than English?',
        answer:
          'Right now the spoken greeting is delivered in English. Accented Latin letters in first names (such as Élodie or Zoë) are supported.',
      },
      {
        question: 'Are the children’s names sent to the video provider?',
        answer:
          'Yes. When you start a Santa clip, your room photo and the first names you entered are sent to the configured video generation service to produce the spoken greeting. Enter first names only—never surnames or contact details.',
      },
      {
        question: 'What happens if a name is mispronounced or a render fails?',
        answer:
          'Tasks that end in technical failure return their credits automatically. For completed clips, review the result before sharing; unused credit pack refunds follow our refund policy.',
      },
    ],
  },
  {
    slug: 'photo-privacy',
    kicker: 'Privacy & safety',
    title: 'Photo privacy and 24-hour deletion guide',
    description:
      'How AIEffectBox handles room and cast photos, captions, first names, 24-hour source expiry, 7-day video downloads, and instant dashboard deletion.',
    directAnswer:
      'Photo previews stay entirely on your device until you start a task. Once uploaded, source photos expire from AIEffectBox within 24 hours, finished videos remain downloadable behind your signed-in account for seven days, and clicking Delete media in your dashboard revokes access immediately.',
    effectSlug: primarySlug,
    publishedOn: '2026-12-03',
    reviewedOn: pageModified('/guides/photo-privacy'),
    sections: [
      {
        heading: 'Retention timeline at a glance',
        paragraphs: [
          'Every photo and finished clip is kept behind signed-in, owner-checked routes with private no-store headers—never in a public gallery.',
        ],
        table: {
          head: ['Item', 'Access & retention window', 'Early removal'],
          rows: [
            [
              'Local photo preview',
              'On this device until you generate. A checkout draft can be restored in this tab for 30 minutes.',
              'Click Remove photo',
            ],
            [
              'Uploaded source photo',
              'Stops being accessible within 24 hours of upload',
              'Delete media in dashboard',
            ],
            [
              'Provider fetch link',
              'Short-lived, task-scoped authorization token',
              'Revoked on task deletion',
            ],
            [
              'Finished video download',
              'Available to the signed-in owner for 7 days',
              'Delete media revokes immediately',
            ],
          ],
        },
      },
      {
        heading: 'Permissions and family safety rules',
        paragraphs: [
          'Only upload photos you have permission to use. For the Santa Caught on Camera Generator, upload a photo of the room by itself—never a child’s photo—and enter only first names with parent or guardian permission.',
          'For single-photo adult portrait effects (Leaving My Old Self in 2026, Stepping Into 2027, Rainbow Breath, and JT DOD Dance), upload one photo of yourself or an adult who gave permission—never celebrities, public figures, or anyone under 18. For phone-store celebrations (He Wanna Pay Full Price), use two or three photos of consented adults or pets. We record consent with the account, time, and template. Leaving My Old Self in 2026, Stepping Into 2027, Rainbow Breath, He Wanna Pay Full Price, and Santa Caught on Camera send task inputs to MiniMax H3; JT DOD Dance sends your photo through our API gateway (Yir) to Kling 4.0 Flash and composes the finished clip in our Cloudflare container.',
          'Captions and names are cleared when task media is purged. See our privacy policy for the timing. Clear a restored draft or sign out to remove saved checkout data.',
        ],
      },
      {
        heading: 'Deleting media before expiry',
        paragraphs: [
          'Open your Dashboard and click Delete media on any task to immediately revoke download links, block completion emails, and schedule storage removal. Tasks still waiting in the queue are canceled and refunded automatically; tasks already generating with the upstream provider remove access immediately and return credits only if generation fails.',
          'Photo location/EXIF metadata is stripped on-device and server-side on upload. Copies you have already downloaded to your device or records held by third-party generation providers under their own policies are outside AIEffectBox’s direct control.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does AIEffectBox publish my photo or finished video?',
        answer:
          'No. Downloads require signing into the account that created the task and are never published to a public feed.',
      },
      {
        question: 'What happens if I upload a photo and close the tab without generating?',
        answer:
          'Selecting a photo only previews it locally. Even if an upload started before a failed or abandoned submission, our background cleanup sweeps expired source photos within 24 hours.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-photo-dance',
    kicker: 'Portrait guide',
    title: 'How to choose a photo for Photo Dance',
    description:
      'Lighting, framing, and file guidelines for creating a 720 × 1280 vertical dance video from a single portrait photo.',
    directAnswer:
      'Choose a sharp, front-facing JPG, PNG, or WebP portrait (up to 10 MB) showing one clearly lit person with even lighting on both sides of the face and an uncluttered background.',
    effectSlug: 'photo-dance',
    publishedOn: '2026-12-02',
    reviewedOn: pageModified('/guides/choose-a-photo-for-photo-dance'),
    sections: [
      {
        heading: 'Portrait checklist',
        paragraphs: [
          'Start with a sharp portrait of one person facing the camera. Make sure the face is clearly visible, unobstructed by sunglasses or hands, and lit evenly on both sides.',
          'Choose a JPG, PNG, or WebP file up to 10 MB. Use the on-device preview to check framing before starting a video.',
        ],
        table: {
          head: ['Check', 'Recommended', 'Avoid'],
          rows: [
            ['People in frame', 'One centered person', 'Group photos or background crowds'],
            ['Face visibility', 'Front-facing, clear features', 'Heavy side profile or sunglasses'],
            ['Lighting', 'Even indoor or daylight', 'Strong backlight or deep shadows'],
            ['Output format', '720 × 1280 vertical MP4, 30 fps', 'Heavily compressed thumbnails'],
          ],
        },
      },
    ],
    faq: [
      {
        question: 'What file types work for Photo Dance?',
        answer: 'JPG, PNG, and WebP images up to 10 MB.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-jt-dod-dance',
    kicker: 'Photo guide',
    title: 'How to take a photo for JT DOD Dance AI',
    description:
      'Framing, lighting, and TikTok sound-sync tips for turning one full-body adult photo into a 10-second vertical JT DOD dance video.',
    directAnswer:
      'Use one bright, front-facing full-body JPG, PNG, or WebP photo (up to 10 MB) of a single adult standing head to shoes with clear space above the head, floor visible under both shoes, and arms separated slightly from the torso. Every task includes both an original beat MP4 and a silent MP4 (jt-dod-silent.mp4) ready for TikTok.',
    effectSlug: 'jt-dod-dance',
    publishedOn: '2026-12-17',
    reviewedOn: pageModified('/guides/choose-a-photo-for-jt-dod-dance'),
    sections: [
      {
        heading: 'Full-body framing checklist',
        paragraphs: [
          'The 10-second JT DOD routine includes springy hops, high knee lifts, a parallel diagonal arm sweep, and a deep wide squat bounce. Leaving headroom above the dancer and open floor around both shoes keeps every move cleanly inside the 720 × 1280 vertical frame.',
          'Both indoor studios and wider outdoor settings work well as long as the camera faces the person directly and lighting is even across the face and outfit.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One centered adult', 'Group shots or overlapping bystanders'],
            ['Framing', 'Full body head to shoes with headroom', 'Waist-up crops or cut-off feet'],
            ['Pose', 'Standing front-facing, hands visible', 'Crossed arms, sitting, or side profile'],
            ['Lighting', 'Even daylight or indoor studio light', 'Heavy backlight or motion blur'],
            [
              'Output files',
              '10s 720 × 1280 @ 24 fps beat + silent MP4',
              'Low-res screenshots with watermarks',
            ],
          ],
        },
      },
      {
        heading: 'Adding the sound in TikTok',
        paragraphs: [
          'Because copyrighted recordings are not bundled into the download, AIEffectBox delivers two files per task: a ready-to-share MP4 with an original instrumental beat, plus jt-dod-silent.mp4 with zero audio track.',
          'To pair the clip with the viral TikTok sound available for your post, open our direct TikTok DOD sound link (or scan the QR code on desktop), tap Use this sound, upload jt-dod-silent.mp4, use TikTok’s scissors tool to start the sound at 0:02 (2 seconds) so the first strong downbeat aligns with the opening step and knee lift, and enable the AI-generated label before posting.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does the photo need to show shoes?',
        answer:
          'Yes. A full-body shot from head to shoes gives the cleanest hops, high knees, and wide squat finish.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'What if the portrait check rejects my clip?',
        answer:
          'Every render passes an automated portrait swap check before delivery. If a swap fails, all 15 credits return automatically to your balance.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-stepping-into-2027',
    kicker: 'Photo guide',
    title: 'How to choose a photo for Stepping Into 2027 AI',
    description:
      'Framing, lighting, and wardrobe tips for turning one adult photo into an 8-second Burn 2026 / Stepping Into 2027 New Year AI video.',
    directAnswer:
      'Use one sharp, front-facing portrait or three-quarter JPG, PNG, or WebP photo (up to 10 MB) of a single adult with even lighting on the face and visible shoulders or outerwear. Avoid sunglasses, heavy shadows, and group shots so the walk from burning 2026 into blazing 2027 fireworks keeps your likeness and outfit crisp.',
    effectSlug: 'stepping-into-2027',
    publishedOn: '2026-12-19',
    reviewedOn: pageModified('/guides/choose-a-photo-for-stepping-into-2027'),
    sections: [
      {
        heading: 'Best framing for the Burn 2026 → 2027 walk',
        paragraphs: [
          'Stepping Into 2027 starts at a medium-wide angle as you ignite giant metallic “2026” numerals, then tracks smoothly backward as you stride toward the camera in front of glowing “2027” numerals and fireworks.',
          'Three-quarter and full-body photos give the model clear clues for both your face and your coat or jacket, while crisp head-and-shoulders portraits also transfer cleanly into the midnight avenue walk.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One centered adult', 'Group photos or pets beside you'],
            [
              'Framing',
              'Chest-up, three-quarter, or full-body',
              'Extreme close-up crops or tiny distant faces',
            ],
            ['Wardrobe', 'Distinct jacket, coat, or evening look', 'Blurry motion shots or heavy glare'],
            [
              'Lighting',
              'Even daylight or warm indoor/street light',
              'Sunglasses, masks, or pitch-black shadows',
            ],
            ['Output format', '8s 768 × 1344 @ 24 fps MP4 with audio', 'Watermarked screenshots'],
          ],
        },
      },
      {
        heading: 'Sharing your New Year 2027 clip',
        paragraphs: [
          'Every render ships watermark-free with original native audio—lighter ignition, fiery bass drop, firework booms, and a brief orchestral-synth swell—so you can post straight to TikTok, Reels, or Shorts.',
          'Review your finished clip in the dashboard before posting, confirm you had permission for the photo, and enable the platform’s AI-generated disclosure label.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does my photo need to be taken at night?',
        answer:
          'No. Bright daylight and indoor portraits both work well—the model relights your outfit and face naturally to match the warm 2026 fireball and glowing 2027 fireworks.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'How long is the clip and how many credits does it cost?',
        answer:
          'Each Stepping Into 2027 video is an 8-second 768 × 1344 vertical MP4 with original audio for 15 credits. Failed tasks return all 15 credits automatically.',
      },
    ],
  },
  {
    slug: 'choose-a-photo-for-rainbow-breath-effect',
    kicker: 'Selfie guide',
    title: 'How to take a selfie for Rainbow Breath AI',
    description:
      'Framing, lighting, and background tips for turning one front-facing adult selfie into a glowing neon Rainbow Breath AI video.',
    directAnswer:
      'Choose one sharp, front-facing close-up or chest-up JPG, PNG, or WebP selfie (up to 10 MB) of a single adult looking straight into the lens with unobstructed lips and even lighting. Rainbow Breath keeps your real background and outfit intact while animating a glowing neon rainbow mist exhale.',
    effectSlug: 'rainbow-breath-effect',
    publishedOn: '2026-12-19',
    reviewedOn: pageModified('/guides/choose-a-photo-for-rainbow-breath-effect'),
    sections: [
      {
        heading: 'Selfie checklist for clean prismatic mist',
        paragraphs: [
          'Because Rainbow Breath preserves your real setting, close-up and chest-up smartphone portraits give the glowing cyan, magenta, gold, and violet vapor plenty of room to curl across the foreground and cast realistic color reflections on your face and shoulders.',
          'Cozy warm rooms, twilight outdoor balconies, and clean neutral walls all produce vibrant contrast against the luminous mist.',
        ],
        table: {
          head: ['Detail', 'Works best', 'Avoid'],
          rows: [
            ['Subjects in frame', 'One front-facing adult', 'Group selfies or overlapping faces'],
            ['Camera angle', 'Eye-level close-up or chest-up', 'Steep side profile or cropped chin'],
            ['Mouth & face', 'Clear lips, relaxed expression', 'Hands over mouth, masks, or sunglasses'],
            ['Lighting', 'Soft bedroom lamps, dusk sky, or even daylight', 'Harsh overexposed flash'],
            ['Output format', '~6.6s 768 × 1344 @ 24 fps MP4 with audio', 'Low-resolution screenshots'],
          ],
        },
      },
      {
        heading: 'Audio options for TikTok and Reels',
        paragraphs: [
          'Each finished clip includes original breath shimmer and ethereal synth audio with no copyrighted song. You can post it as-is, or mute the clip audio inside TikTok or Reels if you prefer to pair a licensed platform sound permitted for your post.',
        ],
      },
    ],
    faq: [
      {
        question: 'Will Rainbow Breath replace my background?',
        answer:
          'No. The effect is designed to keep your real room, outdoor scene, outfit, and facial features intact while adding the animated rainbow mist and prismatic face reflections.',
      },
      {
        question: 'Can I upload a celebrity’s photo or someone under 18?',
        answer:
          'No. Only upload photos of yourself or adults who gave you permission. Do not upload photos of celebrities, public figures, or anyone under 18.',
      },
      {
        question: 'How many credits does one Rainbow Breath video cost?',
        answer:
          'Each Rainbow Breath video costs 15 credits from any one-time credit pack. Failed tasks return all 15 credits automatically.',
      },
    ],
  },
];

export function findGuide(slug: string): SiteGuide | undefined {
  return SITE_GUIDES.find((guide) => guide.slug === slug);
}

export function isGuidePublished(guide: SiteGuide, catalog = effects): boolean {
  if (guide.slug === 'photo-privacy') return catalog.some((entry) => entry.launched);
  if (guide.scope === 'hub') {
    if (guide.relatedEffectSlugs?.length) {
      return guide.relatedEffectSlugs.every((slug) =>
        catalog.some((entry) => entry.slug === slug && entry.launched),
      );
    }
    return catalog.some((entry) => entry.launched);
  }
  const effect = catalog.find((entry) => entry.slug === guide.effectSlug);
  return !!effect?.launched;
}

export function isGuideAvailable(guide: SiteGuide, disabled: readonly string[] = []): boolean {
  if (guide.slug === 'photo-privacy') return true;
  if (guide.scope === 'hub') {
    const targets = guide.relatedEffectSlugs?.length ? guide.relatedEffectSlugs : [guide.effectSlug];
    return targets.every(
      (slug) => !disabled.includes(slug) && effects.some((entry) => entry.slug === slug && entry.launched),
    );
  }
  return !disabled.includes(guide.effectSlug);
}

export function publishedGuides(catalog = effects): SiteGuide[] {
  return SITE_GUIDES.filter((guide) => isGuidePublished(guide, catalog));
}

/** Guides surfaced in visible site navigation: published guides once live, or flagship + privacy guides during preview. */
export function visibleGuides(disabled: readonly string[] = []): SiteGuide[] {
  const live = publishedGuides().filter((guide) => isGuideAvailable(guide, disabled));
  if (live.length > 0) return live;
  return SITE_GUIDES.filter(
    (guide) =>
      (guide.effectSlug === launchEffect.slug || guide.slug === 'photo-privacy') &&
      isGuideAvailable(guide, disabled),
  );
}
