# SantaCamGenerator

- **Status**: Live (Stripe checkout enabled)
- **Domain**: santacamgenerator.com
- **Target keyword**: `santa caught on camera` / `santa cam generator` (transactional AI Santa camera video generator from one room or porch photo)
- **Competitors**: Generic Christmas video apps and mobile-only overlay apps that require app-store downloads or only paste static 2D Santa stickers onto clips
- **Launch date**: 2026-12-08
- **Payment account**: Stripe (configured per site; independent from other ShipWords sites)
- **Metrics**: GA4 (`G-2JQHJ1EMHS`, configured in `site.config.ts`; production-only, opt-out via `https://santacamgenerator.com/?analytics=off` and restore via `/?analytics=on`), GSC
- **Created**: 2026-12-08

## Architecture & Resource Isolation

SantaCamGenerator runs on `santacamgenerator.com` with its own isolated Cloudflare resources:
- Worker: `santacamgenerator`
- D1 database: `santacamgenerator`
- R2 bucket: `santacamgenerator-outputs`
- Workflow: `santacamgenerator-generation`
- Support & sender domain: `support@santacamgenerator.com` / `noreply@santacamgenerator.com`

It uses the native-audio MiniMax H3 generation pipeline (`@shipwords/jobs`) directly from a single room or porch photo (`first_frame`) with 1–3 spoken English first names and scene-aware camera prompts (`living-room`, `doorbell-camera`, `security-camera`). No portrait dance model or container composer is required.

## SEO Route Map

| Route                                                    | Target Cluster / Role                                                                                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                                                      | P0 transactional hub (`santa caught on camera generator`, `ai santa caught on camera`, `santa cam generator`, `free` preview, `app` web utility) |
| `/santa-doorbell-camera`                                 | P1 scene preset (`santa doorbell camera video`, `santa on doorbell camera`, `santa caught on doorbell camera`)                                   |
| `/santa-security-camera`                                 | P1 scene preset (`santa on security camera`, `santa caught on security camera`)                                                                  |
| `/personalized-santa-video`                              | Spoken names, sibling greetings, pronunciation and preview limits                                                                                |
| `/catch-santa-in-my-house`                               | Home staging and gift placement (`santa in my house video`, `santa cam video of my house`)                                                       |
| `/guides/christmas-eve-santa-camera`                     | Christmas Eve photo and playback checklist                                                                                                       |
| `/samples/{living-room,doorbell-camera,security-camera}` | Individual watch pages with `VideoObject`, English captions and opening-frame comparisons                                                        |
| `/video-sitemap.xml`                                     | Video discovery feed for the three watch pages                                                                                                   |
| `/guides/how-to-make-santa-caught-on-camera-video`       | P2 tutorial & TikTok sharing guide (`how to make a santa caught on camera video`, `how to catch santa on camera`)                                |
| `/guides/santa-caught-on-camera-in-real-life`            | P2 honest AI explainer (`santa caught on camera in real life` — clearly labeled AI-generated holiday fiction)                                    |
| `/guides/photo-privacy`                                  | Photo privacy, EXIF stripping, 24-hour source photo expiry, and instant deletion                                                                 |
| `/samples`                                               | Verified unedited 8-second sample outputs with measured technical metadata and `ItemList` links to watch pages                                   |
| `/pricing`                                               | One-time credit packs (`30 / 60 / 120 credits`), Stripe checkout, refund distinction                                                             |
| `/dashboard`                                             | Signed-in task status, 7-day owner-only downloads, instant media deletion (`noindex`)                                                            |
| `/about`, `/privacy`, `/terms`, `/refunds`, `/dmca`      | Editorial standards, contact, and payment-compliant legal pages                                                                                  |

## Local Development

1. From repo root: `pnpm install`
2. Configure ignored local `.dev.vars` (copy `.dev.vars.example` to `~/.config/shipwords/santacamgenerator.dev.vars`, then run `pnpm setup:worktree`). Set `APP_URL=http://127.0.0.1:5120` and `UPSTREAM_MOCK=1` for local mock testing.
3. Run `pnpm db:migrate:local` and `pnpm dev` inside `sites/santacamgenerator`.
4. Verify with `pnpm test`, `pnpm typecheck`, `pnpm build`, and `node ../../tools/check-site.mjs .`.

## Before Production Launch

1. Create Cloudflare resources (after user confirmation):
   - `pnpm wrangler d1 create santacamgenerator` (put the printed `database_id` into `wrangler.jsonc`)
   - `pnpm wrangler r2 bucket create santacamgenerator-outputs`
   - `pnpm db:migrate:remote`
2. Configure Worker secrets (`BETTER_AUTH_SECRET`, `MINIMAX_API_KEY`, `MINIMAX_H3_RATES`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, optional `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `GUEST_COOKIE_SECRET`).
3. Configure Cloudflare Email Routing for `support@santacamgenerator.com` and `noreply@santacamgenerator.com`, custom domain `santacamgenerator.com`, and GA4/Rybbit analytics if desired.

## H3 费率验证

`MINIMAX_H3_RATES` 按[站点上线手册](../../docs/site-launch.md)配置。将含 `768P` 的 JSON 对象序列化一次后通过标准输入写入，避免额外引号或转义。结账和扣积分前使用与上游提交相同的 `checkH3Budget` 校验 8 秒输出、1 张首帧和模型限价。校验失败时暂停新购，生成请求返回 503，日志中的 `H3 pricing unavailable` 会标明解析、字段或限价错误。

发布后通过 `/llms.txt` 检查购买状态，并用未登录的同源空 JSON 请求 POST `/api/billing/checkout`。返回 401 `login_required` 表示已通过结账前置校验。这两步不提交付费生成任务。

## Log

- 2026-12-08 Created standalone site from `templates/ai-site`, built Winter Daylight & Smart-Home Viewfinder UI, 3 camera scene presets, free on-device camera-frame preview, P0/P1/P2 SEO routes, legal policies, and Vitest suite.

## 价格变更与人工售后

- Stripe Checkout 按订单创建内联价格。新单只使用 site.config.ts。历史余额继续有效。
- Duo、Family Pack 每笔订单共一次免费重做。客服核对购买账号、订单、成功视频编号和发音或质量问题，纯场景偏好不适用。按订单编号在工单中登记并防止重复处理，客服代为重做，不要求用户再次消费。原图已删除时请用户通过安全渠道重新提供空房照片。
- 完全未使用的包仍可在购买后 14 天内原路退款。旧价投诉人工核对原订单剩余积分，按未用部分计算新旧价差并核准后处理，记录退款编号。Stripe 部分退款会触发按比例回收积分，差价补偿需核对流水并补回误扣部分，避免影响旧余额。
