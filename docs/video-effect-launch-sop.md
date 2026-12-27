# AI 视频特效新词上站与 AIEffectBox 接入 SOP

本 SOP 适用于所有**视频特效类新词独立站**（`sites/<site>/`）以及 **`sites/aieffectbox/` 新增或改版特效**。目标是在上线前把动作还原度、音轨合规、成本毛利和代码校验全部锁死，杜绝“样片能看但和热点原视频动作不符”的返工。

> 站点建站、Cloudflare 资源、支付与上线清单见 [site-launch.md](site-launch.md)；架构与浏览器边界见 [architecture.md](architecture.md)。

---

## 1. 特效分级与模型路由红线

任何视频特效立项前，先按核心卖点归类，按表强制路由（数据来自仓库 JT DOD / Baby Dance / TinyDesk 实测）：

| 类别 | 典型卖点与案例 | 强制生成方式 | 默认渠道与模型 | 10s 实结成本参考 | 禁止事项 |
| --- | --- | --- | --- | --- | --- |
| **A 类：强卡点爆款舞 / 招牌动作 / 镜头运镜复刻** | JT DOD、Baby Dance、TinyDesk、热门挑战舞 | **参考视频逐帧编辑**（`reference_video` + `Edit @video_1`）+ `COMPOSE` 合成 + 质检 | **Yir `klingai/kling-4.0-flash`**（复杂多人/高难度精细编辑可升 `klingai/kling-4.0`） | Flash **`$0.936`**（~2 min）；4.0 `$1.521` | **禁止**纯文字描述舞步上线；**禁止**用 MiniMax H3 跑强卡点动作复刻（实测即使输入零误差 3D 人偶母带，H3 仍有 0.5–1.0s 时间漂移和大倾角动作抹平）。*历史存量过渡条款*：已在线运行的 `jt-dod-dance-v1`（MiniMax H3）仅保留至 `jt-dod-dance-v2` 完成 R2 素材上传、样片替换与切流下线，新上线 A 类特效一律不得沿用 |
| **B 类：剧情 / 反应 / 场景互动 / 非严格卡点** | Santa Camera、He Wanna Pay Full Price | 单图/多图参考（`reference_image`）或首帧（`first_frame`）+ 剧情提示词 | **MiniMax H3**（`768P`） | **`$0.20–$0.40`**（~2–3 min） | 禁止把需要精确复现某支病毒舞蹈的词归入 B 类绕过参考视频与质检 |
| **C 类：原创风格化 / 无固定原片动作** | 原创变身、氛围转场 | 实测选型（图生视频或参考图） | MiniMax H3 或 Yir | 按实测报价 | 必须同样走小批量跨景别实测与毛利核算 |

---

## 2. A 类特效母带方案（默认 A1，高合规备选 A2）

### 默认方案 A1：私有 R2 静音原片直出 + `klingai/kling-4.0-flash`
实测在近景室内女和远景室外同性别男两类高难测试图上，均达到 **99% 动作与微表情还原、10/10 秒误差 ≤ 1 帧、人工核验无原背景残留**。采用 A1 **必须同时满足 4 条护栏**：
1. **私有静音存储与限时回源**：参考源片先剥离原曲音轨（`ffmpeg -an`）、统一帧率（24fps 或 30fps），存放在本站私有 R2（`assets/<site>/<slug>/...`），绝不公开直链访问；线上通过每个任务独立的 60 分钟 `vendorToken` 私有路径在 `queued`/`submitted` 期间提供给上游读取（任务终态或删除后立即失效），离线实测可使用 Yir File ID。
2. **强制换人质检（`check`）与人工核景**：在 `effect.segments[].check` 配置经真实换人成功与漏换样本校准的原始人脸坐标和 `maxSimilarity`（必要时配 `minChange`），依托 `COMPOSE` 容器的 YuNet + SFace 拦截漏换并自动全额退分。注意 `check` 仅检测人脸相似度与局部像素变化，**背景是否残留原房间必须在 Gate 2 跨景别实测中人工逐帧核验**。
3. **公开素材完全隔离**：首页、效果页、样片页、封面图和教程里**只放本站真实生成的样片与虚构测试图**，绝不展示第三方原视频或未授权真人图。
4. **音轨合规处理**：严格执行第 3 节音乐版权规避策略，禁止将未授权原曲写入公开样片或交付成片。

### 备选方案 A2：Pose3D 灰人偶无声母带 + `klingai/kling-4.0-flash`
当遇到高敏感 IP、需要彻底零原片像素进入 R2，或某些原片背景极难剥离/漏换率偏高时，本地从源视频提取 3D/2D 姿态，渲染带体积光照与 Z-buffer 遮挡的**无脸哑光灰 3D 人偶无声视频**作为母带：
- 零第三方肖像与画面像素残留，动作卡点同样 ≤ 1 帧，通用 Prompt 加注表情词可恢复自然笑容；
- 渲染时需注意脚踝出画帧的接地约束，避免蹲姿过深变形。

---

## 3. 音乐版权规避与双下载交付规范

热门舞曲原声的自动版权扫描（TikTok / YouTube Content ID、唱片公司投诉）风险远高于私有参考视频画面。**不需要人工找无版权音乐**，Agent 按以下优先级全自动处理，**严禁将未授权热门原曲写入公开样片或交付成片**：

1. **首选（AI 全自动生成原创纯器乐节拍 + 双版本交付，一次扣分）**：
   - **离线生成原创节拍与重拍对齐（每个特效只做 1 次，由 Agent 自动完成）**：
     1. 剥离源片原音轨（`-an`）前，先从原音轨测出准确 BPM 与首个强拍偏移时间（downbeat offset）；
     2. 用现有 `YIR_API_KEY` 调用 Yir 音乐接口 `client.submitMusic(...)`（默认 **`suno/suno-v6-mini`** + `parameters: { instrumental: true }`，仅 **`$0.05` 产出 2 首纯器乐**；备选 `minimax/music-2.6` `$0.15`），按源片 BPM 生成纯器乐鼓点节拍（无人声、无原曲采样、无仿声），并确认当前 Yir / Suno 账户协议允许商业分发输出音轨，将授权依据记入站点 `README.md`；
     3. 用 `ffmpeg` 将生成节拍的第一个重拍对齐到源片标志动作重拍偏移后再裁切为精确秒数 `.m4a`，存入私有 R2 `assets/<site>/<slug>/...`，并在 Gate 2 试听确认不抢拍、不拖拍。
   - **AI 原创配乐版（Beat MP4）**：
     - **A 类（`COMPOSE` 合成）**：由 `COMPOSE` 容器将这份原创 `.m4a` 合入 Kling 编辑后的画面，覆盖上游默认音轨；
     - **B 类（原生音频）**：在 Prompt 中显式要求原创器乐节拍且禁止人声、歌词、原曲模仿。
   - **静音版（Silent MP4）**：
     - **A 类（`COMPOSE` 合成）**：共享 `ComposeContainer` 在合成时**同步产出 `silent.mp4`**，作为任务第 2 个下载项直接提供下载；
     - **B 类（单文件直出）**：Dashboard 浏览器端使用 `mediabunny` 按需本地脱音轨下载（零二次生成、零额外存储、零额外扣分）。
2. **兜底（纯静音交付 + 加歌指引）**：
   - 若某特效不需要配乐、或 AI 音乐通道不可用，直接交付**纯静音样片（`audio: false`，无需字幕）+ 纯静音成片 + 平台加歌指引**，不再强行合配乐（注：当前 `packages/jobs/compose/compose.mjs` 的 `buildFfmpegArgs` 已支持 `audio: null`，若启用 `COMPOSE` 纯静音模式需先将 `packages/jobs` 的 `EffectCompose.audio` 放宽为可选）。
3. **平台加歌指引（Sound Guidance）**：
   - 效果页三步教程、FAQ 和 Dashboard 结果卡片必须提供清晰的加歌指引（参考 `sites/aieffectbox/src/site/dance-download.tsx`）：
     1. 在 TikTok / Reels 打开对应热点原声，点击 **Use this sound**；
     2. 上传下载好的 **静音版 MP4**（若误传配乐版，将原声音量调为 0）；
     3. 用剪刀对齐第一个标志动作的重拍，检查结尾卡点，并开启 **AI-generated** 标识后再发布；
     4. 明确提示：仅使用平台允许用于该帖子的音轨；商业推广请使用已获商业授权的音乐。
4. **水印与 AI 标识规范**：
   - 公开样片和交付成片默认**无可见水印**（MiniMax H3 省略 `aigc_watermark`），AI 披露保留在页面说明与 Dashboard 提醒中，不烧录进视频四角。

---

## 4. 通用 Prompt 编写准则（A 类 `Edit @video_1`）

1. **必须以 `Edit @video_1.` 开头**（Yir 上 Kling 4.0 / 4.0 Flash 写 `Reference` 会退化为普通参考生视频，丢失逐帧锁定）；图片占位符必须是 `@image_1`（带下划线）。
2. **严禁硬写具体舞步清单**（如 `arm rolls`、`overhead arms-up finish`）：文本舞步名词会与 `@video_1` 抢权重，导致动作漂移或结尾被篡改。只强调逐帧保留 `@video_1` 的姿态、躯干倾角、蹲姿深度、肢体轨迹与时间轴。
3. **严禁硬写特定服装、性别或场景细节**：生产 Prompt 必须对任意用户照片通用，统一描述为从 `@image_1` 完整保留人物面部、发型、肤色、身材比例、服装、鞋履以及真实背景与光照。
4. **明确单人/双人数量与禁止残留约束**：写清 `Only one person appears in the video`（或双人模式写清两人位置与数量），以及 `do not keep any clothing, face, furniture, walls, or background from @video_1`。

---

## 5. 十步上站流程与三道硬门禁

| 阶段 | 必做事项 | 产出与门禁 |
| --- | --- | --- |
| **① 关键词与竞品调研** | 收集至少 2–3 个代表性热点原视频与竞品样片，确认用户真正想复现的动作、单人/双人需求与核心槽点 | 调研结论记入站点 `README.md` |
| **② 原片 2fps 拆解** | 用 `ffmpeg` 把源视频按 `fps=2` 拆帧拼图，标注关键动作时间点、总时长、景别、是否有切镜、BPM 节拍点 | 明确动作清单与目标秒数（如 10s / 12s） |
| **③ 素材与合规方案** | **【Gate 1 门禁】** 确认 A/B 分类、参考母带方案（A1 静音原片 / A2 Pose3D 灰人偶）、音轨策略（原创节拍 + 静音版 + 加歌指引）及单双人范围 | 未过 Gate 1 不得进入生成与开发 |
| **④ 渠道与配方设计** | A 类配 `upstream: 'yir'` + `klingai/kling-4.0-flash` + `COMPOSE` + `check`；B 类配 `minimax-h3`；确定 `maxCost`（留 20–30% 余量） | `site.models.ts` + `src/models.server.ts` 草案 |
| **⑤ 通用 Prompt 开发** | 按第 4 节规范编写零服装、零冲突舞步词的通用 Prompt | 服务端 `*.server.ts`（严禁泄露到前端包） |
| **⑥ 跨景别小批量实测** | 至少用 **2 类差异大的虚构测试图** 实测：① 近景室内人像；② 远景室外/同性别/小占比全身照（双人档另测双人合照） | 记录实结费用、耗时、分辨率、帧率与失败率 |
| **⑦ 原片同屏对照验收** | **【Gate 2 门禁】** 用 `ffmpeg` 把「原视频 vs 生成片」横向并排拼成对比视频与 1fps/2fps 拼图，逐秒核对核心动作、时间漂移（A 类 ≤ 0.1s）、换人/换景零穿帮、四角无水印；同时试听合入原创节拍后的卡点对位，并记录 `check` 换人成功与漏换相似度校准结果 | **不达标严禁上架**，必须调整母带/模型重验 |
| **⑧ 样片与定价核算** | AIEffectBox 选取至少 2 条不同的实测直出样片，其他独立站至少 3 条（配 WebP 封面、英文 VTT 字幕、带时区 `publishedAt`）；按最大折扣积分包核算单条收入减去（实结上游成本含失败损耗 + 支付手续费 + 容器存储），确保正毛利 | 定价与积分消耗写入公开配置 |
| **⑨ 工程集成与自动校验** | 更新 `effect-draft.ts`（含 `pipeline`、`requireAdultConsent` 成人肖像授权、`soundGuidance` 加歌配置与 `guide`）、`site.models.ts`、`models.server.ts`、`wrangler.jsonc`（A 类须含 `COMPOSE`）、`page-dates.ts`；改版已售特效**新增模型版本号并保留旧 ID**；跑通 `pnpm --filter "./sites/<site>" check` 与 `pnpm --filter "./sites/<site>" test:media` | **【Gate 3 门禁】** 受影响站点单测、类型、构建、站点检查通过 |
| **⑩ 资源上传与发布（需确认）** | 获用户明确确认后，上传私有参考母带/原创节拍到生产 R2、执行远端迁移/密钥配置。**注意**：站点**首次**在 `wrangler.jsonc` 引入 `COMPOSE`（Durable Object `new_sqlite_classes` 迁移）无法通过 `wrangler versions upload`（`deploy:preview`）上传，且需本机 Docker 与 Workers Paid 计划——必须先在生产 `wrangler deploy` 应用迁移，之后方可恢复使用 `deploy:preview` 预览实测 | 保留 R2 `private/disabled/<slug>` 秒停开关 |

---

## 6. 同屏验收标准命令（Gate 2）

在临时目录（严禁提交到仓库）对原视频与生成片做 2fps 拆帧及横向同屏对比：

```bash
# 1. 原视频 2fps 动作拆帧表
ffmpeg -y -i source.mp4 -frames:v 1 \
  -vf "fps=2,scale=270:480,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=5x4" \
  -q:v 3 sheet_source_2fps.jpg

# 2. 原视频 vs 生成片横向同屏视频 + 1fps 逐秒验收图
ffmpeg -y -i source.mp4 -i output.mp4 \
  -filter_complex "[0:v]scale=320:568,fps=24,drawtext=text=SOURCE:x=8:y=8:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.75[v0];[1:v]scale=320:568,fps=24,drawtext=text=OUTPUT:x=8:y=8:fontsize=20:fontcolor=lime:box=1:boxcolor=black@0.75[v1];[v0][v1]hstack=inputs=2[v]" \
  -map "[v]" -t 10 -c:v libx264 -crf 21 -pix_fmt yuv420p -an compare.mp4

ffmpeg -y -i compare.mp4 -frames:v 1 \
  -vf "fps=1,drawtext=text='t=%{pts\:hms}':x=8:y=530:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.8,tile=2x5" \
  -q:v 3 compare_1fps.jpg
```

检查清单：
- [ ] A 类所有标志性动作（起手、高抬膝、双臂轮廓、深蹲、倾角、收尾）在对应秒数准确出现，时间漂移 ≤ 0.1s；
- [ ] 近景室内与远景室外测试图均 100% 保留用户人脸/发型/服装/真实场景，无原视频背景或原人物残留；
- [ ] 四角无水印、无多手多脚或第二人闯入；
- [ ] 带配乐版无原曲版权风险，静音版经 `ffprobe` 确认 0 音轨，平台加歌指引已上线。

---

## 7. AIEffectBox 新特效上线与部署标准流程（SEO/GEO + 首页同步）

为避免新特效“页面上了但首页曝光不足、隐私披露漏写、定价/FAQ 脱节或部署误跳容器更新”，后续每次在 `sites/aieffectbox/` 新增特效统一按下面 4 步执行：

### 7.1 自动同步项、自动门禁项与人工核对项

| 类别 | 清单 | 说明 |
| --- | --- | --- |
| **目录驱动自动同步** | 首页卡片列表（第 1 张自动 `eager` + `fetchPriority="high"`）、首页动态 `description` 与 `homeFaq`、首页 `#compare` 对比表、首页 `ItemList` JSON-LD、`PackExamples` 积分折算（首页 + 定价页）、所有特效页底部的 `More AI video effects` 交叉内链、`/sitemap.xml`、`/video-sitemap.xml`、`/llms.txt`、页脚/指南区 | 全部由 `src/site/effect-draft.ts` 的 `effects`（结合 `disabled` 暂停列表）自动生成 |
| **有代码/单测自动门禁** | 1. **模型与目录一致性**：`catalog.server.ts` 校验模型/渠道/时长/积分/至少 2 条不同样片/时间戳；`site.models.ts` 仅放公开字段（名称、积分、引用数），**Prompt 仅放 `src/site/*.server.ts`，上游模型与 `maxCost` 仅放 `src/models.server.ts`**（`check-site.mjs` 扫描浏览器包防泄露）<br>2. **根目录 WebP 暂停拦截与结构化特性**：`seo.test.ts` 强制断言每个已上线 `illustration.src` 已写入 `wrangler.jsonc` 的 `assets.run_worker_first`，且 `cardTitle`、`shortInput`、`featureList` 与首页 `description`（含首推特效名且 ≤ 155 字符）完整<br>3. **授权与秒停单测**：`delivery.test.ts` 验证成人授权校验、审计日志（`adult_consent` / `cast_consent`）、15/30 积分扣费、上游请求结构与 `private/disabled/<slug>` 秒停 | 未过 `pnpm --filter "./sites/aieffectbox" check` 一律不得提交 |
| **无自动门禁、须人工核对** | 1. **首页排序与徽章生命周期**：将当季/最热新特效排到 `effects` 前排，设置 `badge`（如 `New` / `Trending`），并按节奏撤下过季旧特效的徽章或在节后评估下线（如圣诞后对 Santa、1 月中旬后对 Stepping 设 `launched: false`）<br>2. **隐私合规同步**：新增任何照片/文字流向第三方处理方时，必须同步更新 `messages/legal/{en,zh}.json` 的 `legal_privacy_processors_body`、`src/site/guides.ts` 的 `photo-privacy`、`src/routes/about.tsx` 与 `src/site/seo.ts` 的 `llms.txt` 隐私说明<br>3. **修改日期**：更新 `src/site/page-dates.ts` 中所有实质修改过的页面（`/`、`/pricing`、`/privacy`、`/about`、新旧特效页与指南页）及 `SITE_UPDATED`<br>4. **文档记录**：在 `sites/aieffectbox/README.md` 记录实测成本、规格、样片来源与暂停标记 | 每次 PR / 发布前逐项对照勾选 |

### 7.2 本地校验与前置检查（提交前必跑）

> 若本机未全局安装 `pnpm`，先执行 `corepack enable` 或使用 `corepack pnpm`（`package.json` 脚本内部已直接调用 `vitest run`，不嵌套调用 `pnpm`）。

```bash
pnpm --filter "./sites/aieffectbox" check
pnpm --filter "./sites/aieffectbox" test:media
pnpm exec biome check sites/aieffectbox
```

部署前确认：
1. 当前在 `main` 分支且 `sites/aieffectbox` 工作区干净，已推送到 `origin/main`；
2. 无待执行的远程 D1 迁移（如有迁移，须先获用户确认执行 `pnpm db:migrate:remote`）；
3. 核对生产密钥齐全（`wrangler secret list`：B 类须含 `MINIMAX_API_KEY`、`MINIMAX_BASE_URL`、`MINIMAX_H3_RATES`；A 类须含 `YIR_API_KEY`），避免缺 `MINIMAX_H3_RATES` 仅打告警日志；
4. 需要隔离预演时，可先执行 `pnpm run deploy:preview` 验证预览 URL（注意预览共享生产 D1 和 R2，真实生成会扣费）。

### 7.3 生产部署分流（需用户明确确认）

在 `sites/aieffectbox/` 下按是否改动容器相关配置选择命令：

| 场景 | 命令 | 是否需要 Docker Desktop |
| --- | --- | --- |
| **常规新增 B 类特效 / 仅更新 Worker、页面、样片或 R2 私有素材**（确认**自上次完整 `deploy` 以来**，`packages/jobs/compose/**`、`wrangler.jsonc` 的 `containers` 块、`@cloudflare/containers` 版本及 `src/server.ts` 的 `ComposeContainer` 均无变更，且 `wrangler containers list` 中 `aieffectbox-composecontainer` 为 `ready`） | `pnpm run deploy:worker`<br>（`--containers-rollout=none`，直接复用线上容器，~40s 完成并自动执行 `indexnow.mjs --submit`） | **否** |
| **首次引入 `COMPOSE`，或以上任一容器代码/配置/依赖有变更** | 启动 Docker Desktop → `pnpm run deploy` | **是** |

> 提示：若为 **A 类新特效**，部署前须先上传私有静音参考视频与原创节拍 `.m4a` 到生产 R2 `aieffectbox-outputs` 的 `assets/aieffectbox/<slug>/`。若 `indexnow.mjs --submit` 偶发失败，Worker 已发布成功，无需重复部署，单独重跑 `node indexnow.mjs --submit` 即可；若同一天内二次部署且改了已提交页面，执行 `node indexnow.mjs --submit --urls /,/pricing,/privacy` 主动补交。

### 7.4 发布后 5 分钟线上闭环验收

1. **首页与首屏**：访问 `https://aieffectbox.com/`，确认新特效排在首排、4:3 卡片无压字/裁切异常、`<meta name="description">` 包含首推特效名、`#compare` 对比表与 `PackExamples` 已更新；
2. **页面与媒体 HTTP 200**：抽检 `/effects/<slug>`、`/effects/<slug>/sample`、`/guides/<guideSlug>`、首条 `/watch/<slug>/<clip>`、根目录 `.webp`、`/cards/...-800.webp` 与首条样片 `.mp4` 均返回 `200`；
3. **搜索与 AI 抓取文件**：核对 `/sitemap.xml`（含新页面与更新过的旧页 `lastmod`）、`/video-sitemap.xml`（`<video:video>` 条目数 = 全站已上线样片总数）、`/llms.txt`；
4. **IndexNow 回执**：确认返回 `HTTP 200` 或 `202`；
5. **端到端生成冒烟**：用测试账号线上跑通 1 条真实任务，确认授权日志、扣分、生成成功与下载链路正常（紧急暂停只需在生产 R2 写入 `private/disabled/<slug>`，排队中的任务不会派发，75 分钟后由 `maintenance` 自动标为 `stale` 并全额退分）。
