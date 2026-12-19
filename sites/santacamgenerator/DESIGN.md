# SantaCamGenerator Design Direction

`santacamgenerator.com` is a single-purpose web app for turning one photo of your living room, porch, or hallway into a fictional 8-second **Santa Caught on Camera** video with spoken English greetings for 1–3 children’s first names.

Each site in ShipWords looks clearly distinct:
- `tinydeskai-example`: stage-black `#0f0c0a` + amber gig posters (`Fraunces` / `Anton`)
- `baby-dance`: warm peach-cream `#FFF8F0` + coral rounded album cards (`Nunito`)
- `aieffectbox`: dark nocturnal slate-pine `#0b1416` + gold CTAs (`Bricolage Grotesque` / `Plus Jakarta Sans`)
- **`santacamgenerator`**: **Christmas Eve Pine & Candlelight Snow** — warm snow-ivory canvas (`#FAF6EE`), deep evergreen pine hero canopy (`#0F3026` → `#154234`) with fairy-light gold glow and subtle snowflake texture, holly-crimson primary actions (`#B91C2E`), and a gilded dark viewfinder monitor.

## Mood

Crisp December morning light meets a clean smart-home camera companion app. Friendly, immediately trustworthy for parents, and unmistakably holiday-themed without cartoon clutter, dark-mode sci-fi tropes, or generic AI purple gradients.

## Fonts (Self-Hosted WOFF2)

- **Display / Editorial Headings**: Variable `Newsreader` (`public/fonts/newsreader-latin-wght-normal.woff2`, preloaded in `__root.tsx`) — warm modern serif with crisp optical contrast that evokes holiday storytelling and family keepsakes.
- **Body / UI Controls**: Variable `DM Sans` (`public/fonts/dm-sans-latin-wght-normal.woff2`, preloaded in `__root.tsx`) — clean geometric readability for controls, pricing, tables, and mobile forms.
- **Camera Telemetry & Specs**: `JetBrains Mono` 500/600 (`public/fonts/jetbrains-mono-latin-{500,600}-normal.woff2`) — live camera timestamps (`CAM 01 · DEC 24 · 23:58`), video durations, pricing breakdowns, and review dates.

All fonts are self-hosted with `font-display: swap` and immutable cache headers in `public/_headers`. Zero third-party font requests.

## Colour Palette

| Role             | Value                       | Usage                                                                        |
| ---------------- | --------------------------- | ---------------------------------------------------------------------------- |
| Page Canvas      | `#F6F7F9`                   | Crisp winter-frost light canvas                                              |
| Card Surface     | `#FFFFFF`                   | Primary studio cards, pricing cards, editorial sheets, FAQ                   |
| Soft Frost Tint  | `#EDF1F5`                   | Subtle secondary bands, table headers, input backgrounds                     |
| Ink Primary      | `#141922`                   | Deep charcoal-slate body & headings (AAA contrast on light surfaces)         |
| Ink Secondary    | `#4A5568` / `#64748B`       | Lead copy, captions, metadata                                                |
| Cranberry Red    | `#C42836` (hover `#A61F2B`) | Primary CTA buttons, active focus accents (`#FFFFFF` text for high contrast) |
| Evergreen Pine   | `#1B5E4A` / tint `#E8F3EE`  | Active scene pills, privacy & verification badges, links on light surfaces   |
| Camera Bezel     | `#11161E` / `#1B222D`       | Hardware viewfinder monitor frame holding live preview & sample playback     |
| Viewfinder Green | `#34D399`                   | Live camera framing telemetry (`● LIVE PREVIEW`) inside the dark bezel       |
| Hairline Border  | `#DCE2EA`                   | Clean structural borders on light cards                                      |

## First Screen & Layout

- **Header**: Clean white-frosted sticky bar (`rgba(255,255,255,0.92)` with subtle bottom border) with a custom red-dot camera-lens brand mark (`logo.svg`) + `SantaCamGenerator`, direct links to **Doorbell Cam** (`/santa-doorbell-camera`), **Security Cam** (`/santa-security-camera`), **Samples** (`/samples`), **Pricing** (`/pricing`), **Dashboard**, and Sign in / account pill.
- **Home First Screen (`/`)**: Studio-first layout! Rather than pushing the generator onto a secondary subpage, visitors immediately land on the **Santa Caught on Camera Generator** workspace:
  - Compact top hero header with the exact SEO H1 (`Santa Caught on Camera Generator`), lead sentence (`Create an AI Santa video from one photo of your room — Santa on your security camera, saying your child's name.`), and a concise trust strip (`Free on-device frame preview · No app download · Source photo deleted in 24h`).
  - Two-column **Interactive Santa Cam Studio** card right below the headline:
    - **Left (Controls)**: Camera angle preset switcher (**Living Room / Tree**, **Doorbell Camera**, **Indoor Security Cam**), drag-and-drop room photo picker (with local EXIF/GPS strip), 1–3 child first-name inputs with live spoken greeting preview, spec readout (`8s · Spoken English audio · 30 credits · No watermark`), consent box, and sign-in/generate action.
    - **Right (Hardware Viewfinder Monitor)**: Recessed matte-charcoal camera monitor (`#11161E`). Before a photo is selected, displays an interactive **Real Sample Switcher** (Living Room / Doorbell Entryway / Cozy Room) playing real unedited 8-second AI Santa clips with audio & captions. Once the user picks a photo, switches automatically to their **Free On-Device Santa Cam Frame Preview** with realistic camera HUD (`CAM 01 · DEC 24 · 23:58`), switchable camera-look tint (`Color Evening` / `Low-Light Warm` / `Night-Cam IR`), and live spoken subtitle preview — zero upload, completely free!
- **Below the Fold on `/`**:
  1. **Camera Scene Presets strip** (cards linking to `/santa-doorbell-camera` and `/santa-security-camera` so each search intent has a dedicated home without cannibalizing `/`).
  2. **Real Sample Clips gallery** (3 verified outputs + link to `/samples`).
  3. **3-Step How It Works** + **At-a-Glance Specification Table**.
  4. **One-Time Credit Packs** (clean 3-column cards, no subscription).
  5. **Guides & TikTok Sharing Tips** (links to `/guides/how-to-make-santa-caught-on-camera-video`, `/guides/santa-caught-on-camera-in-real-life`, `/guides/photo-privacy`).
  6. **Long-Tail FAQ Accordion** (`Can Santa say my child's name?`, `Is the Santa caught on camera video real?`, `Do I need a real security camera?`, `How long is the video?`, etc.).
- **Sample-led guide (`/guides/santa-caught-on-camera-in-real-life`)**: Right below the article meta, a frost-tinted rounded panel (`.guide-hero-demo`, `--frost` background + hairline border) plays the living-room sample with a large CTA and a muted one-line trust note, before the Quick answer box.
- **Sample Watch Pages (`/samples/{living-room,doorbell-camera,security-camera}`)**: Keep the video player compact (`max-height: min(50svh, 28rem)` on desktop, `44svh` under `600px`) so vertical clips like `/samples/security-camera` keep the conversion button visible near the fold. Immediately under the video card, render a button-first frost-tinted `.sample-watch-cta` panel (cranberry `.button-lg` primary CTA first, followed by a concise trust line and note) deep-linking to the matching scene generator (`#generator`), plus keyword-rich internal links below the before/after comparison.
- **Scene Pages (`/santa-doorbell-camera` & `/santa-security-camera`)**: Reuse the exact same **Interactive Santa Cam Studio** with the matching camera preset pre-selected, tailored framing tips, matching sample video featured first, and dedicated scene FAQ.

## Avoid

- Dark-mode full-page background (belongs to `aieffectbox` and `tinydeskai-example`).
- Warm peach-cream rounded album styling (belongs to `baby-dance`).
- Purple/indigo AI gradients, fake countdown timers, unverified claims, or trademarked camera brand names in titles/H1s.
