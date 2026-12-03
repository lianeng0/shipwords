import { Container } from '@cloudflare/containers';
import { reapFinishedContainerPage, runContainerMaintenance } from '@shipwords/jobs/container-cleanup';
import { handleStopRequest } from '@shipwords/jobs/stop-hook';
import { defineGenerationWorkflow, type JobsEnv } from '@shipwords/jobs/workflow';
import handler from '@tanstack/react-start/server-entry';
import site from '../site.config';
import models from './models.server';
import { effects } from './site/effect-draft';
import { maintenance, vendorMedia } from './site/media.server';
import { commerceEnabled, delivery, localTest } from './site/submissions.server';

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
      this.maintenance ??= reapFinishedContainerPage(this.env.DB, compose, this.ctx.storage).finally(
        () => {
          this.maintenance = undefined;
        },
      );
      return Response.json(await this.maintenance);
    }
    const stopped = await handleStopRequest(request, this.ctx.container!);
    return stopped ?? super.fetch(request);
  }
}

export default {
  async scheduled(_event, bindings) {
    const env = bindings as Env & JobsEnv;
    await maintenance(env);
    if (env.COMPOSE && commerceEnabled(env) && !localTest(env)) await runContainerMaintenance(env.COMPOSE);
  },
  async fetch(request, bindings) {
    const env = bindings as Env & JobsEnv;
    const path = new URL(request.url).pathname;
    const vendor = /^\/vendor\/([^/]+)\/(.+)$/.exec(path);
    if (vendor && (request.method === 'GET' || request.method === 'HEAD')) {
      return vendorMedia(env, request, vendor[1]!, vendor[2]!);
    }
    const upstream = await handler.fetch(request);
    if (effects.some((effect) => effect.launched) || path.startsWith('/api/')) return upstream;
    const response = new Response(upstream.body, upstream);
    response.headers.set('x-robots-tag', 'noindex, nofollow');
    return response;
  },
} satisfies ExportedHandler<Env>;
