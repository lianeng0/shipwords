# AIEffectBox

AIEffectBox 使用 `aieffectbox.com`。生产部署使用独立的 `aieffectbox` Worker 和 D1、`aieffectbox-outputs` R2、`aieffectbox-generation` Workflow。Santa 保留生成服务的原生音轨。发布需要合成的其他特效时，再配置 Compose 容器及其 Worker 绑定。账号、积分包、邮件和任务面板由本站各特效共用。

## 本地开发

仓库根目录运行 `pnpm install`。在 `sites/aieffectbox` 配置忽略的 `.dev.vars`，参考 `.dev.vars.example`，然后运行 `pnpm db:migrate:local` 和 `pnpm dev`。设置 `APP_URL=http://127.0.0.1:5110` 与 `UPSTREAM_MOCK=1` 可启用本地生成流程。测试时使用合成的夹具视频，并在本地 R2 将它放在 `assets/aieffectbox/photo-dance/reference.mp4`。测试账号可用本地账本夹具积分。没有有效的 Stripe 测试凭据时，开发页面仅展示候选价格。

运行 `pnpm test` 验证 D1 迁移、生成请求、重复扣分和 R2 媒体访问。运行 `pnpm check` 验证全站，完整检查还要求正式 D1 ID 和政策文案。

本机安装 FFmpeg 和 FFprobe 后，运行 `pnpm test:media`。该命令生成临时测试片和音轨，走共享合成参数，核对成片与静音副本的实际编码、分辨率、帧数、时长和音轨。

## 新增特效

在 `src/site/effect-draft.ts` 增加公开 slug、文案、档位、指南和核验过的样片。在 `site.models.ts` 和 `src/models.server.ts` 增加对应模型版本，沿用当前路由、账本和生成管线。参考视频和音轨放到本站 R2 对应的 `assets/aieffectbox/<slug>/` 前缀。更新效果时保留仍有任务在使用的旧模型 ID。只有已发布的条目会进入首页的特效列表、站点地图和 `llms.txt`。

把特效设为上线前，确认档位的扣分与实际合成一致，配置肖像质检，并记录至少三条不同样片的实测规格、许可和发布日期。代码检查模型、路由、素材路径及样片配置。素材授权和实际成片效果由发布人验收。

## 交付与首发验收

- 下载需要登录及匹配任务归属。成片可下载七天，用户可在任务面板提前撤销访问。照片计划在上传后 23 小时 30 分开始清理，最迟 24 小时关闭站内和供应商读取。删除生成中的任务会撤销旧链接、触发共享退款结算并屏蔽后续通知。
- 首发目标为 `/effects/santa-caught-on-camera-generator`。主题页支持本机照片和台词预览，可填写 1–3 个孩子的名字。生成使用 MiniMax H3 的房间照片首帧与原生英文对白，保留上游音轨。开放前配置密钥与合同费率，用获准公开的照片和虚构名字验收说名、口型、房间构图与实际成本，覆盖三个名字均完整念出的情况，录入三条带字幕的有声真样片并确定售价。发布前在隐私页说明所填名字会随生成请求发送给供应商。`photo-dance` 保留原有流程。
- 完成正式隐私和退款政策，验证支持邮箱和供应商副本处理。隔离环境验收真实邮件投递、Stripe 测试购买到到账及整站性能后，再按仓库要求获批创建或配置生产资源。详细验收见 [开发需求](../../docs/AI视频特效新词站开发需求.md)。

## 统计

`site.config.ts` 已接入 GA4 衡量 ID `G-GM2V1938J1`（公开配置，不写入密钥）。统计脚本与自定义事件仅在生产站点 `https://aieffectbox.com` 生效，本地开发和非生产预览域名会自动禁用。

运营者自测可访问 `https://aieffectbox.com/?analytics=off` 持久关闭当前浏览器的 GA4 收集与自定义事件；访问 `https://aieffectbox.com/?analytics=on` 恢复。
