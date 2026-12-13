# He Wanna Pay Full Price — 避险版上线包

日期：2026-12-13
路径：`/effects/he-wanna-pay-full-price`
定位：短窗口趋势流量页（template 变体 A 同页）。可快速下线，不沉淀品牌资产。

## 0. 避险设计原则（先读这一节）

目标：吃到 "he wanna pay full price" 这个搜索词和梗的流量，但不碰三样东西——真人肖像/声音、原小品录音、原节目品牌。

### 红线清单（页面、模板、广告、社媒全部适用）

| 禁止 | 替代做法 |
|---|---|
| Druski、Marcello Hernández、SNL、Saturday Night Live、Bubu Mobile、NBC 出现在 Title / H1 / Meta / OG 图 / 广告 / 模板名里 | 只用梗短语本身："He Wanna Pay Full Price" + 通用描述 "phone-store celebration" |
| 输出或示例图保留任何真实艺人的脸 | 默认虚构脸，用户上传自己的照片替换；示例图用虚构人物或宠物 |
| 使用原小品音频、chant 录音、remix 采样 | 合成通用声音重新录 chant，节奏和旋律原创 |
| 逐句复刻原台词（如 "That is the scenario of the best case"、"papi" 等标志性台词） | 只保留短语本身，其余台词原创（见第 5 节脚本） |
| 1:1 复刻造型：皇家蓝 polo + 白腰带 + 紧身裤、店招牌、原布景 | 改配色（teal + coral 制服）、无招牌文字的通用手机配件店 |
| 复刻原编舞标志动作（蹲跳 + 顶胯、亲吻等）和族裔刻板演绎 | 改编舞：对视定格 → 击掌转圈 → 肩膀抖动庆祝（见第 5 节） |
| 暗示官方/代言关系（"official"、"as seen on"、艺人照片做封面） | 页脚放 non-affiliation 声明（第 4 节） |
| 鼓励上传名人照片（文案里写 "put any celebrity in it" 等） | 上传处同意勾选 + FAQ 明确禁止未授权真人照片 |

### 允许且应该用的

- 梗短语本身做 URL、Title、H1、hashtag（短语不受版权保护）
- "viral phone-store celebration meme" 这类通用描述
- 用户自己的照片、朋友/家人经同意的照片、宠物照片
- 原创的庆祝编舞、原创 chant 录音、通用收银机音效
- caption 玩法：把梗套到自己生活场景（男友买单、老爸掏钱、客户不砍价等）

---

## 1. SEO 字段

- **URL**：`/effects/he-wanna-pay-full-price`
- **Title**（≤60 字符）：`He Wanna Pay Full Price AI Video Generator | AI Effect Box`
  - 若站名不同，替换后缀即可；不要加艺人/节目名。
- **Meta description**（≤155 字符）：`Turn two photos into the viral "he wanna pay full price" phone-store celebration. Upload your pics, add a caption, and get a share-ready AI video in minutes.`
- **H1**：`He Wanna Pay Full Price AI Video Generator`
- **OG title**：同 Title
- **OG description**：`Put you and a friend behind the counter for the full-price celebration everyone's posting. Two photos in, one viral-ready video out.`
- **OG / 示例图**：虚构人物或宠物版本（prompt 见第 7 节），alt 文本：`Two friends celebrating behind a phone store counter in an AI-generated video`
- **结构化数据**：SoftwareApplication / WebApplication，name 用 H1，description 用 meta description；不要写任何艺人、节目、电视台名称。
- **内链锚文本**（从 effects 列表页和相关模板页链入）：`He Wanna Pay Full Price`、`full price celebration video`、`phone store meme generator`
- **可覆盖的搜索变体**（自然放进正文/FAQ，不要堆砌）：he wants to pay full price、pay full price ai video、full price meme generator、phone store celebration ai

---

## 2. 页面文案（英文，可直接上）

### Hero

**H1**：He Wanna Pay Full Price AI Video Generator

**Subheadline**：
> Somebody just paid the whole thing — no installments, no discount, no hesitation. Put you and a friend behind the counter and turn that moment into the celebration video everyone's posting.

**CTA 主按钮**：`Create My Video`
**CTA 旁小字**：`2 photos · about a minute · no app needed`（按实际生成时长调整）

**信任/合规小字**（CTA 下方）：
> AI-generated parody-style template. Use your own photos, or photos you have permission to use.

### 上传区

- 槽位 1 标签：`Salesperson 1 — leads the chant`
- 槽位 2 标签：`Salesperson 2 — joins the celebration`
- 槽位 3 标签（可选）：`Customer (optional) — the full-price legend`
  - 留空时用虚构顾客，不要用任何真人默认脸。
- 槽位提示：`One person per photo, facing the camera works best. Pets welcome.`
- Caption 输入框标签：`Your caption (optional)`
- Caption 占位符：`When he says "just put it on my card"…`
- 画幅选项：`9:16 for TikTok/Reels`（默认）/ `16:9`
- 生成按钮：`Generate Video`（旁注 credits 消耗。站内现行口径，2026-12-13 核查 aieffectbox.com 首页：30 credits/条，packs 为 30 credits $6.99 / 90 credits $18.99 / 300 credits $55.99，credits 不过期、失败自动退还。本模板是否沿用 30 credits/条待 zen 确认——沿用则按钮旁注写 `30 credits`；注意这与 santacamgenerator.com 已降至 $4.99/条的新价不一致，见文末待确认项。）

### How it works（H2）

1. **Upload two photos** — You and a friend, you and your partner, or two very serious pets. One clear face per photo.
2. **Add your caption** — Name the moment: the boyfriend who covered dinner, the dad who paid for the whole trip, the client who never asks for a discount.
3. **Download and post** — Get a vertical, sound-on video sized for TikTok, Reels, and Shorts.

### What is the "he wanna pay full price" trend?（H2，正文）

> It started as a fifteen-second phone-store moment: a customer turns down the payment plan and offers to pay in full, and the two salespeople lose their minds with joy. The chant escaped the store and became shorthand for any glorious moment when somebody covers the whole bill — a partner picking up the check, a parent paying for the trip, a client choosing the top package without blinking.
>
> This template recreates that energy with your cast: two salespeople, one legendary customer, and a celebration that is wildly out of proportion to the purchase. Swap in your photos, write the caption only your group chat will understand, and post it before the moment passes.

注意：正文不点名艺人、节目、电视台。需要解释出处时只用 "viral phone-store moment" 这类通用说法。

### Caption ideas（H2，可做成可点击填入的 chips）

- When he says "just put it on my card"
- Dad paying for the whole family trip
- The client who never asks for a discount
- Grandma said order anything you want
- My boyfriend at the nail salon
- When the invoice gets paid the same day
- She booked the top package. No questions.
- When your friend covers the whole dinner

### Features（H2，可选，三到四条）

- **Your cast, your joke** — Faces come from your photos, so every video is about your people, not stock characters.
- **Sound-on chant** — An original celebration chant and beat, mixed loud and clear for social feeds.
- **Caption-ready** — Burn in your caption or leave it clean and add text in your editing app.
- **Vertical by default** — 9:16 output for TikTok, Reels, and Shorts, with a 16:9 option.

### FAQ（H2）

**What photos work best?**
One person per photo, facing the camera, with the face clearly visible. Bright, front-lit selfies beat group shots and sunglasses. Pets work too — an upright cat in a uniform is half the joke.

**Can I use a celebrity's photo?**
No. Only upload photos of yourself, or of people who have given you permission. Don't upload photos of celebrities, public figures, or anyone who hasn't agreed to be in your video.

**Is this affiliated with any TV show or performer?**
No. This is an independent, AI-generated template inspired by a viral phone-store celebration meme. It is not affiliated with, endorsed by, or connected to any television program, network, or performer, and it does not use any original broadcast footage or audio.

**What happens to my photos?**
Your photos are used only to generate your video. Location metadata is stripped before upload, source photos expire within 24 hours, and your finished clip stays downloadable in your account for seven days — or you can delete it immediately from your dashboard.
（已按 aieffectbox.com 首页现行政策填实，2026-12-13 核查：source photo expires in 24h、成片 7 天可下载、dashboard 可立即删除、上传前剥离 location metadata。上线前请搭建方确认本模板走同一套删除管线。）

**Can I post the video commercially?**
You can post your video on your own social accounts. You're responsible for having permission for every face in it, and for following each platform's rules on AI-generated content — label it as AI-generated where the platform asks.

**Why does the chant sound different from the clips online?**
Our chant is an original recording made for this template, so your video won't get muted or flagged for reused audio when you post it.

最后一条是把避险做成卖点：原创音频 = 不会被平台静音/限流，这是真实的用户利益，值得写。

---

## 3. 上传同意勾选（生成前必填）

勾选框文案：

> I confirm these are my own photos, or I have permission from everyone pictured to use them in an AI-generated video. I won't upload photos of celebrities or public figures without their permission.

未勾选时禁用生成按钮。勾选记录（时间、账号、模板 ID）留日志。

## 4. 页脚 / 法务小字

页面底部（FAQ 下方或页脚）放：

> This template is an independent AI-generated parody-style effect. It is not affiliated with, sponsored, or endorsed by any television network, program, or performer. All characters, voices, music, and scenery are original or generated from photos you provide.

站内 ToS 建议补一条（若还没有）：

> You may only upload photos of yourself or of individuals who have given you express permission. You may not use the service to create content that impersonates, or implies endorsement by, any real person, including celebrities and public figures. We may remove content and suspend accounts that violate this policy, and we respond to valid rights-holder notices by removing or disabling access to the reported content.

Takedown 联系方式在页脚和 ToS 里都要有真实可达的邮箱，并保证有人看。

---

## 5. 模板脚本（beat sheet，约 10–12 秒）

角色：Salesperson 1（主唱）、Salesperson 2（副唱）、Customer（可选槽位，默认虚构顾客）。
场景：明亮的独立手机配件店，teal + coral 配色制服，无招牌文字、无 logo、无品牌手机特写。
台词原则：只保留梗短语，其余原创；不出现原小品标志性台词、口头禅、族裔梗。

| 时间 | 画面 | 台词 / 声音 |
|---|---|---|
| 0–3s | 两位店员在柜台后热情推销，指向价签和分期付款小牌子（牌子上只写通用字样如 "12 easy payments"，无品牌） | Salesperson 1（推销腔）："Twelve easy payments, zero stress!" |
| 3–5s | 顾客平静摇头，掏出银行卡放在柜台上 | Customer（淡定）："Nah. I'll just pay the full price." |
| 5–6s | 两位店员对视，定格一拍，音乐骤停 | 静默 + 一声收银机 "cha-ching"（通用音效） |
| 6–11s | 两人击掌转圈、肩膀抖动、绕柜台小跑庆祝，彩带/气球元素可加；顾客一脸淡定形成反差 | 两人合唱 chant："He wanna pay full price! He wanna pay full price!"（原创旋律，见第 6 节） |
| 11–12s | 两人对镜头比大拇指定格，caption 区域留白 | chant 收尾 + 拍手声 |

变体说明：若做 template 变体（单人版/宠物版），只换槽位数量和角色，场景、台词、编舞、音频保持同一套避险设定，不要为变体单独引入原版元素。

## 6. 音频规格（原创录制 / 合成）

- 两把**通用合成声音**（一高一低的男声或男女搭配均可），明确要求：不模仿任何真实艺人的声线、口音和表演方式。
- Chant 旋律原创：简单的两小节重复动机即可，节奏与原版 chant 拉开差异（例如原版是蹲跳节拍，新版用拍手 + 踢踏式节拍）。
- 配乐：原创轻快打击乐 loop（拍手、沙锤、简单贝斯），不采样任何现有录音。
- 音效：通用收银机声、拍手声，用免版税音效库并留授权记录。
- 混音：人声靠前，整体响度对齐社媒短视频（约 -14 LUFS），开头 0.5 秒内有声音钩子。

给音频生成工具的 prompt（如用 AI 生成）：

```text
Original upbeat celebration chant for a comedy phone-store scene. Two generic
synthetic voices (one bright tenor, one warm baritone) chanting in unison:
"He wanna pay full price! He wanna pay full price!" over handclaps, shaker,
and a simple funky bass loop. Joyful, exaggerated, cartoonish energy.
Do not imitate any real person's voice, accent, or performance style.
No samples from existing recordings. Clean studio mix, vocals upfront.
```

## 7. 模板视频 Prompt（图生视频 / 参考图模式）

主 prompt（英文，适配主流视频模型；槽位图按顺序传入）：

```text
A bright, colorful independent mobile-accessories shop interior, teal and coral
color scheme, shelves of generic phone cases and headphones, balloons, no store
signage, no readable brand logos, no text on walls. Two cheerful salespeople
wearing matching teal polo shirts with coral trim stand behind a glass counter.
Their faces and identities come exactly from the two reference photos provided,
kept consistent throughout. A calm customer stands at the counter.

Beat 1: The salespeople enthusiastically pitch a phone, pointing at a small
installment-plan sign. Beat 2: The customer calmly shakes his head and places
a bank card on the counter. Beat 3: The two salespeople freeze and stare at
each other in disbelief for one beat. Beat 4: They explode into celebration —
high-five, spin around, shoulder-shimmy dance, jogging a small circle behind
the counter, laughing. The customer stays completely deadpan, creating the
comedy contrast. Beat 5: Both salespeople face the camera, thumbs up, freeze.

Vertical 9:16, about 11 seconds, bright sitcom lighting, smooth camera with a
slight push-in during the celebration, photorealistic, expressive facial
reactions, clean composition with empty space at the top for a caption.
```

Negative prompt：

```text
No real celebrities, no recognizable public figures, no likeness of any real
performer, no TV show logos, no network branding, no store name signage, no
brand logos, no readable text except a generic installment sign, no royal-blue
uniforms, no white belts, no ethnic caricature, no hip-thrust dance, no
kissing, no original broadcast footage style, no watermark, no distorted
hands, no extra fingers, no face morphing, identity drift
```

关键约束（写进搭建需求，不只是 prompt）：
- 参考图只来自用户上传；默认示例/占位脸必须是虚构生成脸或宠物。
- 若模型支持人脸一致性锁定，开启；生成后抽检是否出现与参考图无关的真人脸（模型幻觉出名人脸也要拦截/重生成）。
- 输出视频不加可见水印或 AI 角标，在 Dashboard 提醒用户发布时标注 AI 内容。

封面/示例图 prompt：

```text
Two fictional, non-celebrity friends (or two cats) wearing teal polo shirts
with coral trim, celebrating behind the counter of a bright mobile-accessories
shop, mid high-five, laughing, balloons and phone-case shelves behind them,
no signage, no logos, no text, vertical 9:16, bright sitcom lighting,
photorealistic, joyful meme energy. Faces must not resemble any real person.
```

## 8. 社媒发布文案（自有账号引流用）

原则：标题和 caption 用梗短语 + 场景，不带艺人/节目名，不 @ 任何艺人或官方账号，不用原版音频发帖（用模板自带原创音频）。

标题模板：
- `He wanna pay full price 😭💸 (put yourself in it)`
- `POV: the client paid the invoice in full, same day`
- `When dad covers the whole trip`

Caption 模板：
> Turn two photos into the full-price celebration. Link in bio — bring a friend, or a very serious cat. 🐱💸

Hashtags：
`#hewannapayfullprice #payfullprice #aimeme #aivideo #memetemplate`
（不要加艺人名、节目名相关的 hashtag。）

## 9. 上线前检查清单

- [ ] Title / H1 / Meta / OG / schema / 图片 alt 全文搜一遍：无 Druski、Marcello、SNL、Bubu、NBC 字样
- [ ] 示例视频和封面图为虚构脸/宠物，无剧照、无真人默认脸
- [ ] 音频为原创录制/合成，无原版 chant、无 remix 采样，授权/生成记录留档
- [ ] 台词只保留梗短语，无原小品标志性台词和口头禅
- [ ] 制服配色、布景、编舞与原版有明显区别（teal+coral、无招牌、无蹲跳顶胯）
- [ ] 上传同意勾选生效，未勾选不能生成，勾选有日志
- [ ] FAQ 含 non-affiliation 和名人照片禁令；页脚声明和 takedown 邮箱就位
- [ ] 样片、封面和输出视频无可见水印，Dashboard 有发布标注提示
- [ ] 照片删除政策与 FAQ 写法一致（写了 24 小时就真删）
- [ ] 页面有快速下线开关（隐藏入口 + 停生成），不需要发版就能关

## 10. 下架预案（收到权利方通知时）

1. 24 小时内先下线模板（关生成入口、页面改为通用 effects 列表或 404/410），再核实通知真伪——先止血，后争辩。
2. 保存通知原件、页面快照、上线与下线时间记录。
3. 回复权利方确认已处理，不承认侵权结论、不争辩 fair use，措辞简短专业。
4. 检查同站其他模板是否有同类问题（真人脸、原音频、节目品牌），一并整改。
5. 若支付/托管/模型供应商同步发来警告，优先保账户：该模板永久下线，不换名重上。

## 11. 风险残留说明

这套做法把风险从“高”降到“中低”，不是零：梗的来源人尽皆知，权利方若强势维权，仍可能以衍生作品/不正当竞争为由发函。残留风险的对冲方式是第 9、10 节的快速下线能力 + 不沉淀品牌资产——页面吃的是趋势窗口流量，窗口过了或收到通知就撤，不恋战。本文件是运营层面的避险方案，不构成法律意见；若该模板收入变得显著，值得花一次律师咨询费复核。

## 12. 待 zen 确认（2026-12-13 补核查）

1. 本模板 credits 消耗：站内现行 30 credits/条（packs $6.99/30、$18.99/90、$55.99/300）。沿用 30，还是给 meme 模板更低的消耗？未确认前按钮旁注不要写死。
2. 跨站价差：aieffectbox.com 首页主推的 Santa 效果仍是旧价 $6.99/条起，而 santacamgenerator.com 已于 2026-12-13 降至 $4.99/条（$8.99/2、$14.99/4）。若非有意做价差，AI Effect Box 的 Santa packs 应同步新价，避免同一产品两站两价。
3. 照片删除 FAQ 已按站内现行政策填实（24 小时过期、成片 7 天、dashboard 立即删除、剥离 location metadata），搭建方需确认本模板走同一删除管线。
