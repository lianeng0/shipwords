import { Container } from '@cloudflare/containers';
import { proxyRybbit } from '@shipwords/core/analytics';
import { sendAdminAlerts } from '@shipwords/jobs/admin-mail.server';
import { reapFinishedContainerPage, runContainerMaintenance } from '@shipwords/jobs/container-cleanup';
import { handleStopRequest } from '@shipwords/jobs/stop-hook';
import { defineGenerationWorkflow, type JobsEnv } from '@shipwords/jobs/workflow';
import handler from '@tanstack/react-start/server-entry';
import { paraglideMiddleware } from '~/paraglide/server.js';
import site from '../site.config';
import models from './models.server';
import { publicMedia } from './site/cast.server';
import { httpsRedirect } from './site/crawl.server';
import { effects } from './site/effect-draft';
import { maintenance, vendorMedia } from './site/media.server';
import { catalogPricingReady, commerceEnabled, delivery, localTest } from './site/submissions.server';

export const GenerationWorkflow = defineGenerationWorkflow(models, site, delivery);

export class ComposeContainer extends Container {
  override defaultPort = 8080;
  override sleepAfter = '5m';
  private maintenance?: ReturnType<typeof reapFinishedContainerPage>;

  // biome-ignore lint/complexity/noBannedTypes: The base Container class requires this state type.
  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
    const container = ctx.container as
      | (NonNullable<DurableObjectState['container']> & { images?: Record<string, unknown> })
      | undefined;
    if (!container?.images) return;
    const start = container.start.bind(container);
    container.start = (options) =>
      start({ ...options, image: container.images?.compose, instance: 'standard-3' } as never);
  }

  override async fetch(request: Request): Promise<Response> {
    const compose = (this.env as JobsEnv).COMPOSE;
    if (compose && new URL(request.url).pathname === '/_reap' && request.method === 'POST') {
      this.maintenance ??= reapFinishedContainerPage(this.env.DB, compose, this.ctx.storage).finally(() => {
        this.maintenance = undefined;
      });
      return Response.json(await this.maintenance);
    }
    const stopped = await handleStopRequest(request, this.ctx.container!);
    return stopped ?? super.fetch(request);
  }
}

export default {
  async scheduled(_event, bindings, ctx) {
    const env = bindings as Env & JobsEnv;
    const problems = [];
    if (!env.MINIMAX_API_KEY) problems.push('缺少 MiniMax API 密钥');
    if (!catalogPricingReady(env)) problems.push('请检查 MiniMax H3 费率和成本上限');
    if (!env.YIR_API_KEY) problems.push('缺少 Yir API 密钥');
    ctx.waitUntil(sendAdminAlerts(env, site, problems.join('，')));
    await maintenance(env);
    if (env.COMPOSE && commerceEnabled(env) && !localTest(env)) await runContainerMaintenance(env.COMPOSE);
  },
  async fetch(request, bindings) {
    const url = new URL(request.url);
    const redirect = httpsRedirect(url, request.method);
    if (redirect) return redirect;
    const env = bindings as Env & JobsEnv & { RYBBIT_UPSTREAM?: string };
    // Rybbit analytics goes through this site's /stats/ and is proxied upstream here.
    const stats = await proxyRybbit(request, env.RYBBIT_UPSTREAM);
    if (stats) return stats;
    const path = url.pathname;
    if (path.startsWith('/samples/') || path.startsWith('/cards/') || path.endsWith('.webp')) {
      return publicMedia(request, bindings);
    }
    const vendor = /^\/vendor\/([^/]+)\/(.+)$/.exec(path);
    if (vendor && (request.method === 'GET' || request.method === 'HEAD')) {
      return vendorMedia(env, request, vendor[1]!, vendor[2]!);
    }
    // Only local dev picks the locale from a cookie (for zh review); production is English only and passes requests straight to TanStack Start.
    const upstream = import.meta.env.DEV
      ? await paraglideMiddleware(request, () => handler.fetch(request))
      : await handler.fetch(request);
    if (path.startsWith('/api/')) return upstream;
    const response = new Response(upstream.body, upstream);
    response.headers.set('x-content-type-options', 'nosniff');
    response.headers.set('x-frame-options', 'DENY');
    response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    if (!effects.some((effect) => effect.launched)) {
      response.headers.set('x-robots-tag', 'noindex, nofollow');
    }
    return response;
  },
} satisfies ExportedHandler<Env>;
