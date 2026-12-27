# AIEffectBox

AIEffectBox 使用 `aieffectbox.com`。生产部署使用独立的 `aieffectbox` Worker 和 D1、`aieffectbox-outputs` R2、`aieffectbox-generation` Workflow，以及 `COMPOSE`（Cloudflare Container + Durable Object，负责参考视频编辑成片的原创节拍合成、静音 MP4 同步产出与 YuNet/SFace 换人质检）。首次引入 `COMPOSE` 的 `v1` DO 迁移需本机 Docker 与 Workers Paid 计划走生产 `wrangler deploy`（迁移生效后恢复 `deploy:preview`）。账号、积分包、邮件和任务面板由本站各特效共用。

## 本地开发

仓库根目录运行 `pnpm install`。在 `sites/aieffectbox` 配置忽略的 `.dev.vars`，参考 `.dev.vars.example`，然后运行 `pnpm db:migrate:local` 和 `pnpm dev`。设置 `APP_URL=http://127.0.0.1:5110` 与 `UPSTREAM_MOCK=1` 可启用本地生成流程。测试时使用合成的夹具视频，并在本地 R2 将它放在 `assets/aieffectbox/photo-dance/reference.mp4`。测试账号可用本地账本夹具积分。没有有效的 Stripe 测试凭据时，开发页面仅展示候选价格。

运行 `pnpm test` 验证 D1 迁移、生成请求、重复扣分和 R2 媒体访问。运行 `pnpm check` 验证全站，完整检查还要求正式 D1 ID 和政策文案。

本机安装 FFmpeg 和 FFprobe 后，运行 `pnpm test:media`。该命令生成临时测试片和音轨，走共享合成参数，核对成片与静音副本的实际编码、分辨率、帧数、时长和音轨。

## 新增特效

新特效分级、渠道路由、母带合规、双下载音乐规避与原片同屏验收门禁统一遵循仓库级 SOP：[docs/video-effect-launch-sop.md](../../docs/video-effect-launch-sop.md)。

- **A 类强卡点舞蹈/动作复刻**：`pipeline: 'reference-edit'`，必须走 `upstream: 'yir'` + `klingai/kling-4.0-flash`（`Edit @video_1`）+ 私有静音参考视频 + `COMPOSE`（合入原创/授权节拍并同步生成静音 MP4）+ 发布前强制校准 `check` 换人质检。
- **B 类剧情/对话/氛围特效**：`pipeline: 'photo-reference'` 或 `'first-frame-greeting'`，使用 `upstream: 'minimax-h3'`，保留原生音频或器乐节拍。
- 在 `src/site/effect-draft.ts` 增加公开 slug、`pipeline`、文案、档位、指南和核验过的样片。在 `site.models.ts` 和 `src/models.server.ts` 增加对应模型版本，沿用当前路由、账本和生成管线。参考视频和音轨放到本站私有 R2 对应的 `assets/aieffectbox/<slug>/` 前缀。更新效果时保留仍有任务在使用的旧模型 ID。只有已发布的条目会进入首页的特效列表、站点地图和 `llms.txt`。
- 把特效设为上线前，确认档位的扣分与实际合成一致，A 类配置肖像质检，并记录至少两条不同样片的实测规格、许可和发布日期。代码自动检查模型、渠道、路由、素材路径、质检配置及样片规格。原片同屏动作还原度与素材授权由发布人验收。

## 交付与首发验收

- 下载需要登录及匹配任务归属。成片可下载七天，用户可在任务面板提前撤销访问。照片计划在上传后 23 小时 30 分开始清理，最迟 24 小时关闭站内和供应商读取。删除生成中的任务会撤销旧链接、触发共享退款结算并屏蔽后续通知。
- 首发目标为 `/effects/santa-caught-on-camera-generator`。主题页支持本机照片和台词预览，可填写 1–3 个孩子的名字。生成使用 MiniMax H3 的房间照片首帧与原生英文对白，保留上游音轨。开放前配置密钥与合同费率，用获准公开的照片和虚构名字验收说名、口型、房间构图与实际成本，覆盖三个名字均完整念出的情况，录入至少两条带字幕的有声真样片并确定售价。发布前在隐私页说明所填名字会随生成请求发送给供应商。`photo-dance` 保留原有流程。
- 完成正式隐私和退款政策，验证支持邮箱和供应商副本处理。隔离环境验收真实邮件投递、Stripe 测试购买到到账及整站性能后，再按仓库要求获批创建或配置生产资源。

## 统计

`site.config.ts` 已接入 GA4 衡量 ID `G-GM2V1938J1`（公开配置，不写入密钥）。统计脚本与自定义事件仅在生产站点 `https://aieffectbox.com` 生效，本地开发和非生产预览域名会自动禁用。

运营者自测可访问 `https://aieffectbox.com/?analytics=off` 持久关闭当前浏览器的 GA4 收集与自定义事件；访问 `https://aieffectbox.com/?analytics=on` 恢复。

## He Wanna Pay Full Price

- 路径 `/effects/he-wanna-pay-full-price`。每次 30 credits。两名店员，顾客可选。全宠物模式使用独立的角色约束。三张图片作为同一份上传记录管理，沿用原清理周期。提交日志 `cast_consent` 记录账号、时间、模板及任务编号，不记录字幕或照片。
- 样片来源为 2026-12-13 自行生成的虚构宠物头像与 MiniMax H3 原生音视频。未提供第三方音轨、节目素材、参考视频或真人肖像。封面由图像模型单独生成。模型请求 12 秒，已核验的成片含收尾共 12.25 秒，H.264/AAC、24 fps。样片原音保留，英文 VTT 单独提供。字幕由生成模型绘制，文字和动作存在随机性。
- `full-price-cats` 为橘猫、黑白猫与金毛，竖屏。`full-price-trip` 为金毛、橘猫与虚构兔子，竖屏。 `full-price-counter` 为黑白猫、金毛与橘猫，横屏。上架前逐条核对角色、音频、文字、服装及画面四角，确保无水印。出现无关真人、品牌、仿声或角色替换的样片不得发布。
- 无需重新部署即可暂停。向本站 R2 桶 `aieffectbox-outputs` 写入标记对象 `private/disabled/he-wanna-pay-full-price`，内容任意。确认首页、相关页、站点地图及 llms.txt 不再展示，效果页与样片页返回 404，上传与新任务被拒绝。已进入上游的任务不会自动撤销。经复核允许恢复时删除该标记。若是权利投诉，先保存通知与页面快照，24 小时内暂停，检查其他模板。暂停后同时阻断该模板的视频、海报、字幕和插画直链。已下载的副本和此前尚未过期的外部缓存无法远程撤回。

## 全站视频水印规则

- 新模板默认无可见水印。MiniMax H3 与 Santa 一致，省略 `aigc_watermark`。接入其他模型时核查默认行为，必要时显式关闭。提示词、合成、播放器和导出环节均不添加中英文 AI 角标或品牌水印。用户主动填写的字幕照常保留。
- 发布前检查样片原片、播放版、封面和下载成片的四角。保留页面的 AI 说明和 Dashboard 发布披露提醒，提醒不嵌入视频。

## 新模板接入

- 在 `src/site/effect-draft.ts` 定义规格、档位、封面和实测样片。每条样片都有独立标题、场景描述、实测参数和发布日期。有声片提供字幕。保留验收原片，网页副本可以重新编码，核对时长、画面和音轨。
- 标准单图页复用 `EffectTool`。自定义布局使用 `useStudio(effect, 初始字段, 照片槽位数)`，单图发送 JPEG，多图走现有 cast 上传协议。新协议仍需单独接入服务端校验。照片用 `PhotoPreview`，绑定 `photos`、`pick` 和 `processing`。界面锁定使用 `frozen`，授权框只在 `busy` 时锁定。用 `controls(输入有效, 任务参数, 提示)` 处理登录、余额预检、购买、提交和重试，用 `JobStarted` 展示结果入口。
- 购包草稿仅在当前标签页保存，按账号和模板隔离，恢复窗口 30 分钟。容量不足时需保留原页并在新标签页购包。上传成功后仅保留照片引用、请求键和选项，重试必须沿用原请求键。恢复后重新确认授权。分析事件仅传模板、档位、阶段等非内容信息。
- 页面使用 `EffectHeading`、`ProductFacts` 和 `EffectSamples`。登记主页面与样片页的独立修改日期。新模板需要同步检查可用性开关、上传校验、计费、任务清理、隐私说明和站内入口。

## 公开页面和素材管理

- 对每条样片配置稳定的 `id`，并在 `publishedAt` 记录带时区的首次公开时间（如 `2026-12-14T10:30:00+08:00`）。历史样片仅有日期时按 UTC+8 当天零点补齐。播放文件换版时保留 ID。观看页使用 `/watch/<slug>/<id>`，主站点地图、视频站点地图和 llms.txt 自动引用已发布且未暂停的条目。更新样片时维护 `page-dates.ts` 的样片页日期，有单独更新的观看页可填独立日期。
- 素材统一放在 `public/samples/` 下，在模板中登记视频、海报、字幕及插画。额外使用根目录 WebP 插画时也要将精确路径写入 `wrangler.jsonc` 的 `assets.run_worker_first`。暂停任一模板时沿用 `private/disabled/<slug>` 标记。公开文件请求先检查目录与暂停状态，暂停时返回 404。恢复时只删除对应标记。此流程不删除原文件或用户的私有视频。
- 官方账号经核实后将完整主页 URL 填入 `src/site/seo.ts` 的 `officialProfiles`，About 与 Organization.sameAs 共用。空数组时不输出。
- `pnpm run deploy` 发布成功后调用 IndexNow。首次从本站线上 sitemap.xml 读取全部公开 URL，此后对比当前机器 `.wrangler/indexnow-last.json`，只提交新增或 lastmod 变更的页面。新机器无记录时会全量提交。公开验证文件保存在 public 根目录，内容与 indexnow.mjs 中的验证值一致。运行 `pnpm indexnow` 预览，`node indexnow.mjs --submit` 单独重试。提交失败不回滚已经发布的 Worker。HTTP 202 表示收到请求、待验证。

## JT DOD Dance

- 入口 `/effects/jt-dod-dance`。v2 采用 Solo 单人模式（一张成年人正面全身照，每条 15 积分，10 秒 720 × 1280 @ 24 fps，模型 ID `jt-dod-dance-v2`）；旧模型 `jt-dod-dance-v1` 保留在 `site.models.ts` 与 `src/models.server.ts` 中兼容历史在途任务。提交前需确认成年人肖像授权。
- 生成链路采用 SOP A1 标准：Yir `klingai/kling-4.0-flash`（`Edit @video_1` 通用生产提示词，10s 实结 `$0.936`）读取私有 R2 静音动作参考片 `assets/aieffectbox/jt-dod-dance/solo-source-10s-silent.mp4`（不公开，任务终态或删除后 60 分钟 `vendorToken` 立即失效），再经 `COMPOSE` 容器合入 Yir `suno/suno-v6-mini`（`instrumental: true`，`$0.05`）离线生成并对齐重拍的 150 BPM 原创无词纯器乐节拍 `solo-beat-10s.m4a`，同步输出带配乐版与静音版 `jt-dod-silent.mp4`（不提供 JT 原曲、歌词或仿声；用户按 Dashboard 指引在发布平台自选有权使用的音乐）。
- 换人质检校准（`packages/jobs/compose/faces.py`，YuNet + SFace，参考点 `[0.577, 0.217, 1]`）：未换人原片 `similarity=0.750 / change=0.0`，3 条 Kling 4.0 Flash 实测换人样片 `similarity=0.119–0.251 / change=69.8–77.2`，阈值设 `maxSimilarity: 0.45`，漏换自动失败并全额退分。
- 2026-12-17 用虚构成年测试照经 `jt-dod-dance-v2` 生产提示词与 `COMPOSE` 合成流程生成并公开舞房（`studio`）、球场（`court`）、屋顶（`rooftop`）3 条真实直出样片（720 × 1280、24 fps、10s、H.264/AAC、WebP 封面与英文 VTT），逐秒同屏对照原片确认动作卡点与四角无水印。
- 暂停标记为本站 R2 的 `private/disabled/jt-dod-dance`，沿用统一的模板与样片暂停流程。
- **发布前生产操作（需用户确认）**：① 上传 `solo-source-10s-silent.mp4` 与 `solo-beat-10s.m4a` 至生产 R2 `aieffectbox-outputs` 的 `assets/aieffectbox/jt-dod-dance/`；② 确认生产 Worker 已配置 `YIR_API_KEY`；③ 本机启动 Docker 执行生产 `pnpm run deploy` 应用 `COMPOSE` 首次 DO 迁移并线上实测 1 条真实任务。

## Stepping Into 2027 与 Rainbow Breath（2026-12-19 评估与接入）

- **选品评估结论**：
  - **Stepping Into 2027（`/effects/stepping-into-2027`，上线）**：GB/欧美高分享率跨年热点（源片 `@kushd80/video/7719325626947095830` 3.6 万播、2,768 次转发），正值圣诞接力跨年（12 月 20 日–1 月 5 日）流量爆发窗口；Burn 2026 点燃火焰步入 2027 烟花属于纯 AI 图生视频刚需，B 类 MiniMax H3 实结约 `$0.81`/条，定价 15 credits（最大折扣包实收 `$2.80`），高毛利且无私有参考母带/原曲版权风险。
  - **Rainbow Breath Effect（`/effects/rainbow-breath-effect`，上线）**：US 市场起量快（源片 `@elsanna6/video/7718850115489844510` 5 天由 8,234 播涨至 5.1 万播），已有垂直独立站验证付费需求，且无节日截止期可吃长尾；B 类 MiniMax H3 6s（实测成片 6.58s）实结约 `$0.61`/条，定价 15 credits，保留原场景与人脸并呼出霓虹彩虹雾气。
  - **AI Car Transition（`/effects/ai-car-transition`，暂缓不上）**：源片 `@safa_9587/video/7716109621735345415` 来自 PK 地区、乌尔都语文案与印地语配乐，流量偏南亚免费 CapCut 模板，与 `$6.99+` 美元积分包付费意愿错配，且玩法碎片化、单图手遮镜头+方向盘转场穿帮率高。
- **Stepping Into 2027 规格**：`/effects/stepping-into-2027`，模型 ID `stepping-2027-v1`，MiniMax H3 `reference_image`（`768P`、`9:16`、8s、`maxCost: 1.10`，15 credits），提交前需确认成人肖像授权。2026-12-19 用 3 张虚构成年测试照直出 `avenue-gold`、`winter-coat`、`emerald-coat` 三条样片（768 × 1344、24 fps、8.00s、H.264/AAC、原生火焰与烟花音效、WebP 封面与英文 VTT），逐帧核验 2026→2027 拼写准确、单人无多余人物/动物、四角无水印。暂停标记 `private/disabled/stepping-into-2027`。
- **Rainbow Breath 规格**：`/effects/rainbow-breath-effect`，模型 ID `rainbow-breath-v1`，MiniMax H3 `reference_image`（`768P`、`9:16`、6s 请求/实测 6.58s、`maxCost: 0.85`，15 credits），提交前需确认成人肖像授权。2026-12-19 用 3 张虚构成年自拍直出 `cozy-bedroom`、`twilight-balcony`、`studio-portrait` 三条样片（768 × 1344、24 fps、6.58s、H.264/AAC、原生呼气与合成器音效、WebP 封面与英文 VTT），逐帧核验人脸与真实背景保留、彩虹雾气与光影自然、四角无水印。暂停标记 `private/disabled/rainbow-breath-effect`。

## Leaving My Old Self in 2026

- `/effects/leaving-my-old-self-in-2026` 使用 B 类 MiniMax H3 单图参考，12 秒、768P、9:16，暂定 30 积分。按本站配置估算每条 $1.21，成本上限 $1.60。最大折扣包每条收入 $5.60，未扣手续费、存储和失败损耗。
- 2026-12-27 以本站 Rainbow Breath 的 bedroom 首帧和 Stepping Into 2027 的 coat 末段肖像为参考，两人均为虚构成年人。forest 和 dusk 均为 12.25 秒、768 × 1344、24 fps、H.264/AAC，有原生环境音和英文 VTT。未引入第三方人物、原曲或模板原片。年份和文案由用户在发布平台添加。
- 两片使用沿桥纵轴的固定镜头。近端人物回望举手，远端人物位于两根桥柱之间，桥面中段起火。远处人物较小，无法核验面部一致性。暂停标记为 `private/disabled/leaving-my-old-self-in-2026`。
