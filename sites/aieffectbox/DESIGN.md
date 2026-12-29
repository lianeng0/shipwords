# AIEffectBox Design Direction

手机店庆祝模板沿用深松绿工作区与暖纸色说明区，左侧用竖幅宠物海报预览字幕，右侧按角色排列照片。青绿与珊瑚色来自店员制服，金色保留给主要操作。窄屏先展示裁切海报，再按阅读顺序排列控件。

AIEffectBox turns a single everyday photo into a short AI video clip — starting with the **Santa Caught on Camera Generator**, where one room photo becomes a fictional Christmas Eve security-camera clip with spoken English greetings for 1–3 children's first names.

Each site in ShipWords looks distinct: `tinydeskai-example` uses stage-black + amber gig posters (`Fraunces` / `Anton`) and `baby-dance` uses warm cream + coral rounded album cards (`Nunito`). AIEffectBox takes a third direction: **Midnight Screening Room & Home-Cam Archive**.

## Mood

Quiet late-night home-camera monitor meets clean editorial archive. Atmospheric, trustworthy, and family-friendly — dark nocturnal pine for the studio/monitor sections so room photos and video frames stand out clearly, alternating with crisp archival-paper sheets for reading, specifications, guides, and policies.

## Fonts

- **Display / Headings**: Self-hosted variable `Bricolage Grotesque` (`public/fonts/bricolage-grotesque-latin-wght-normal.woff2`, ~41 kB, preloaded in `__root.tsx`).
- **Body / UI**: Self-hosted variable `Plus Jakarta Sans` (`public/fonts/plus-jakarta-sans-latin-wght-normal.woff2`, ~27 kB, preloaded in `__root.tsx`).
- **Technical labels & specs**: Self-hosted `IBM Plex Mono` 500/600 (`public/fonts/ibm-plex-mono-latin-{500,600}-normal.woff2`, ~15 kB each) — camera timecodes (`CAM 01 · DEC 24`), video specs, prices, and review dates.

All fonts are self-hosted on the site's own origin with `font-display: swap` and immutable cache headers in `public/_headers`. Nothing is fetched from Google Fonts or any third-party font CDN at runtime.

## Colour Palette

| Role           | Value                       | Usage                                                                               |
| -------------- | --------------------------- | ----------------------------------------------------------------------------------- |
| Canvas         | `#0b1416`                   | Midnight slate-pine page canvas                                                     |
| Panel          | `#122024` / `#182a2f`       | Monitor frames, dark cards, controls                                                |
| Light ink      | `#eef3f0` / `#b7c8c2`       | Primary & secondary text on dark canvas                                             |
| Muted dark     | `#869c95`                   | Captions, metadata on dark canvas                                                   |
| Primary gold   | `#e9b949` (hover `#f3c862`) | Primary CTA buttons, active focus, key highlights (`#101a1b` text for AAA contrast) |
| Accent crimson | `#d9483b`                   | Small recording dot (`● REC`), subtle holiday status accents                        |
| Sheet paper    | `#f4f1ea` / `#fcfbf7`       | Alternating editorial light bands, guides, FAQ, pricing tables, legal pages         |
| Sheet ink      | `#132122` / `#475a59`       | High-contrast body copy on light sheets                                             |
| Sheet link     | `#145a4f`                   | Deep spruce links and borders on light sheets                                       |

Dividers use `rgb(238 243 240 / 0.12)` on dark surfaces and `#d9d4c7` on light sheets.

## Layout & Sections

- **Header**: Single-row sticky bar with viewfinder brand mark (`logo.svg`) + `AIEffectBox`, direct links to the featured effect, Pricing, Dashboard, About, and Sign in / account pill.
- **Home first screen**: Two-column desktop hero (single column on mobile). Left: `● FEATURED EFFECT` mono status tag, outcome-focused H1, lead copy, primary CTA into the generator, secondary anchor to how it works, and a concise trust strip (auto-delete photos in 24h, failed tasks return credits, AI-fictional disclosure). Right: Framed home-camera monitor preview using `/santa-camera.webp` (`fetchPriority="high"`, explicit width/height) with subtle corner reticle, `● REC · CAM 01` tag, honest illustration caption, and spoken greeting example pill.
- **Alternating rhythm**: Dark canvas bands alternate with warm archival-paper `.sheet` bands (How it works, Product facts table, Credit packs, Guides hub, FAQ accordion, Closing CTA) so long pages stay scannable and editorial.
- **Effect page (`/effects/$slug`)**: Breadcrumb bar, effect header, wide `.camera-workspace` pairing the framed visual preview with the interactive upload + 1–3 name input + live spoken-line preview + credit/consent controls, followed by numbered steps, verified samples (when launched), room-framing Do/Avoid table, At-a-Glance product facts table, related guides, and FAQ.
- **Content pages (Guides, About, Legal, Pricing)**: Rendered in `.sheet` cards with clear metadata (`Last reviewed` date, editorial byline linking to `/about`), direct-answer summary callouts, responsive `<table>` wrappers, and internal link rings.

## Accessibility & Performance

- Every grid item sets `min-width: 0` so media and tables never cause horizontal overflow on phones.
- Preserve visible keyboard focus rings (`2px solid var(--accent-gold)`), native `<details>` accordions, `prefers-reduced-motion` guards on blinking indicators, and `preload="none"` on offscreen videos.
- Label illustrations honestly (`Illustration of the intended effect`); never display unverified clips as real results.

## 多模板工作区

首页首屏后展示特效目录，导航中的 Effects 指向该目录。模板页沿用面包屑与更新时间，上传区紧邻本次消耗、可用余额和下一步提示。低余额用户先购包，返回后由用户确认生成。多图模板根据画幅变更字幕示意图。样片共用深色卡片、场景说明与实测参数，手机单列。个人视频默认不预载，保留下载和删除入口。

## 特效目录与观看页

首页以品牌和可用特效为中心，深松绿底色、暖金标题强调，自适应卡片并列展示实景或插画、耗时规格、积分和观看入口。移动端按单列展示。独立观看页以一个带字幕的播放器为主要内容，右侧给出场景、生成和同系列样片入口。品牌分享卡片使用站标与自托管标题字体。

## JT DOD 单人和双人舞蹈

沿用深松绿工作区和金色操作按钮，左侧竖屏实拍比例展示样片，右侧放标题、上传和积分信息。手机先展示标题和可播放的小尺寸样片，避免用户滚过整屏视频才能选择照片。首页用三列展示三个模板，舞者卡片保留脸部和上半身。未验证样片前，参考图只标注为输入示例。

## Stepping Into 2027 与 Rainbow Breath 单图特效

复用 `.dance-studio` 竖屏双栏工作区（左侧带英文字幕的实测样片播放器，右侧标题、单图上传、成人肖像授权勾选与 15 积分单价说明）；首页 4:3 卡片统一全断点 4:3 比例（含右上角金色 `New`/`Trending` 徽章与左下角输入/时长/积分胶囊），卡片下方增设全站特效对比总表（`#compare`），每个特效页底部自动渲染 `More AI video effects` 交叉内链卡片。

## 导航、筛选、快捷预览与内容枢纽

- **首页目录筛选与快捷试看**：卡片上方提供按主题分组的胶囊筛选条（`All effects`、`New Year 2026–2027`、`Dance & Memes`、`Visual FX & Holiday`），默认全量展示以保持完整首屏索引。每张卡片保留可抓取的观看页链接，同时提供原生 `<dialog>` 快捷样片试看弹窗（含多条样片切换和主制作 CTA），减少跳出折损。
- **工作区样片切换与准备清单**：`SinglePhotoStudio` 与 `DanceStudio` 在播放器下方提供紧凑缩略图样片切换条；`PhotoPreview` 支持拖放高亮与去 EXIF 就绪标签；`useStudio` 在生成按钮上方展示 3 步状态清单（Photo & options / Permission / Sign in or credits），消除禁用态困惑。
- **指南中心与观看页**：新增 `/guides` 指南枢纽页并加入主导航；全站页脚采用多列结构（品牌、全部上线特效、指南精选、公司与政策）；`/watch/$slug/$clip` 观看页补全实测规格表、音频字幕文字稿、制作步骤、同特效视觉卡片与交叉推荐；特效页与定价页增加 `.direct-answer` 速览区块以服务人类快速决策与 GEO 摘录。
