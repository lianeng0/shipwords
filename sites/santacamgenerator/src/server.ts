import { proxyRybbit } from '@shipwords/core/analytics';
import { sendAdminAlerts } from '@shipwords/jobs/admin-mail.server';
import { defineGenerationWorkflow, type JobsEnv } from '@shipwords/jobs/workflow';
import handler from '@tanstack/react-start/server-entry';
import { paraglideMiddleware } from '~/paraglide/server.js';
import site from '../site.config';
import models from './models.server';
import { httpsRedirect } from './site/crawl.server';
import { maintenance, vendorMedia } from './site/media.server';
import { SITE_LAUNCHED } from './site/santa-config';
import { delivery, pricingReady } from './site/submissions.server';

export const GenerationWorkflow = defineGenerationWorkflow(models, site, delivery);

export default {
  async scheduled(_event, bindings, ctx) {
    const env = bindings as Env & JobsEnv;
    const problem = !env.MINIMAX_API_KEY
      ? '缺少 MiniMax API 密钥'
      : !pricingReady(env)
        ? '请检查 MiniMax H3 费率和成本上限'
        : undefined;
    ctx.waitUntil(sendAdminAlerts(env, site, problem));
    await maintenance(env);
  },
  async fetch(request, bindings) {
    const url = new URL(request.url);
    const redirect = httpsRedirect(url, request.method);
    if (redirect) return redirect;
    const env = bindings as Env & JobsEnv & { RYBBIT_UPSTREAM?: string };
    const stats = await proxyRybbit(request, env.RYBBIT_UPSTREAM);
    if (stats) return stats;
    const path = url.pathname;
    const vendor = /^\/vendor\/([^/]+)\/(.+)$/.exec(path);
    if (vendor && (request.method === 'GET' || request.method === 'HEAD')) {
      return vendorMedia(env, request, vendor[1]!, vendor[2]!);
    }
    const upstream = import.meta.env.DEV
      ? await paraglideMiddleware(request, () => handler.fetch(request))
      : await handler.fetch(request);
    if (path.startsWith('/api/')) return upstream;
    const response = new Response(upstream.body, upstream);
    response.headers.set('x-content-type-options', 'nosniff');
    response.headers.set('x-frame-options', 'DENY');
    response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    if (!SITE_LAUNCHED) {
      response.headers.set('x-robots-tag', 'noindex, nofollow');
    }
    return response;
  },
} satisfies ExportedHandler<Env>;
