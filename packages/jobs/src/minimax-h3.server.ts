import { type PollResult, type SubmitInput, type UpstreamAdapter, UpstreamError } from './upstream';

export interface MiniMaxEnv {
  MINIMAX_API_KEY?: string;
  MINIMAX_BASE_URL?: string;
  /** Contract prices in USD, keyed by resolution. See docs/site-launch.md. */
  MINIMAX_H3_RATES?: string;
}

function invalid(message: string): never {
  throw new UpstreamError('minimax_invalid_input', message, false);
}

const roles = {
  first_frame: 'image_url',
  last_frame: 'image_url',
  middle_frame: 'image_url',
  reference_image: 'image_url',
  reference_video: 'video_url',
  reference_audio: 'audio_url',
} as const;
const ratios = ['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16'];

export function h3Parameters(params: Readonly<Record<string, unknown>>, visual: boolean) {
  for (const key of Object.keys(params)) {
    if (!['duration', 'resolution', 'ratio', 'aspect_ratio', 'aigc_watermark'].includes(key))
      invalid(`unsupported H3 parameter: ${key}`);
  }
  const duration = Number(params.duration ?? 5);
  const resolution = String(params.resolution ?? '768P').toUpperCase();
  if (!Number.isInteger(duration) || duration < 4 || duration > 15) invalid('duration must be 4–15 seconds');
  if (resolution !== '768P' && resolution !== '2K') invalid('resolution must be 768P or 2K');
  const aspect = params.ratio ?? params.aspect_ratio;
  const ratio = aspect === 'auto' || aspect === undefined ? (visual ? 'adaptive' : '16:9') : String(aspect);
  if (!ratios.includes(ratio) || (ratio === 'adaptive' && !visual)) invalid('invalid H3 ratio');
  if (params.aigc_watermark !== undefined && typeof params.aigc_watermark !== 'boolean')
    invalid('invalid watermark flag');
  return {
    duration,
    resolution,
    ratio,
    ...(params.aigc_watermark !== undefined ? { aigc_watermark: params.aigc_watermark } : {}),
  };
}

export function buildH3Request(input: SubmitInput) {
  if (input.kind !== 'video' || input.upstreamModel !== 'MiniMax-H3' || !input.prompt.trim())
    invalid('MiniMax-H3 requires a video request with a prompt');
  const counts = { image_url: 0, video_url: 0, audio_url: 0 };
  const frames = new Set<string>();
  const media = input.references.map(({ url, role }) => {
    if (!Object.hasOwn(roles, role) || !/^https:\/\//i.test(url)) invalid('invalid H3 reference role or URL');
    const type = roles[role as keyof typeof roles];
    counts[type]++;
    if (role.endsWith('_frame')) {
      if (role !== 'middle_frame' && frames.has(role)) invalid('duplicate H3 frame');
      frames.add(role);
    }
    return { type, role, [type]: { url } };
  });
  if (
    counts.image_url > 9 ||
    counts.video_url > 3 ||
    counts.audio_url > 3 ||
    (frames.size && media.some((item) => item.role.startsWith('reference_')))
  )
    invalid('invalid H3 media combination');
  const visual = counts.image_url + counts.video_url > 0;
  return {
    model: input.upstreamModel,
    content: [{ type: 'text', text: input.prompt }, ...media],
    ...h3Parameters(input.parameters, visual),
  };
}

// The native API has no max_cost field. Reserve the full 15s input-video allowance against the configured contract rates.
export function checkH3Budget(
  input: { maxCost?: string; references: readonly { role: string }[] },
  body: Pick<ReturnType<typeof buildH3Request>, 'resolution' | 'duration'>,
  rates?: string,
) {
  if (input.maxCost === undefined) return;
  let row: Record<string, unknown> | undefined;
  try {
    row = JSON.parse(rates ?? '{}')[body.resolution];
  } catch {
    throw new UpstreamError('minimax_pricing', 'Invalid H3 rates JSON', false);
  }
  if (!row) throw new UpstreamError('minimax_pricing', `Missing H3 rates for ${body.resolution}`, false);
  const micros = (value: unknown, field: string): number => {
    if ((typeof value !== 'number' && typeof value !== 'string') || !/^\d+(\.\d{1,6})?$/.test(String(value)))
      throw new UpstreamError(
        'minimax_pricing',
        `Invalid H3 ${field} for ${body.resolution}: expected USD with up to six decimal places`,
        false,
      );
    const result = Math.round(Number(value) * 1e6);
    if (!Number.isSafeInteger(result)) invalid('invalid H3 price');
    return result;
  };
  const images = input.references.filter(
    (ref) => roles[ref.role as keyof typeof roles] === 'image_url',
  ).length;
  const video = input.references.some((ref) => ref.role === 'reference_video');
  const estimate =
    body.duration * micros(row.outputSecond, 'outputSecond') +
    images * micros(row.inputImage, 'inputImage') +
    (video ? 15 : 0) * micros(row.inputVideoSecond, 'inputVideoSecond');
  if (estimate > micros(input.maxCost, 'maxCost'))
    throw new UpstreamError('max_cost_exceeded', 'H3 estimate exceeds the task cost cap', false);
}

interface H3Response {
  task_id?: string;
  task?: { status?: string; content?: { url?: string }; error?: { message?: string } };
  base_resp?: { status_code?: number; status_msg?: string };
  error?: { http_code?: number; code?: number; message?: string };
  RetCode?: number;
  Message?: string;
}

export class MiniMaxH3Adapter implements UpstreamAdapter {
  readonly name = 'minimax-h3';
  constructor(
    private readonly env: MiniMaxEnv,
    private readonly bucket: R2Bucket,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  private async request(path: string, payload?: ReturnType<typeof buildH3Request>) {
    if (!this.env.MINIMAX_API_KEY)
      throw new UpstreamError('minimax_not_configured', 'MINIMAX_API_KEY is missing', false);
    const base = this.env.MINIMAX_BASE_URL ?? 'https://api.minimax.io';
    if (!/^https:\/\//i.test(base)) invalid('MINIMAX_BASE_URL requires HTTPS');
    const fetcher = this.fetcher;
    const response = await fetcher(base.replace(/\/+$/, '') + path, {
      method: payload ? 'POST' : 'GET',
      redirect: 'manual',
      headers: { Authorization: `Bearer ${this.env.MINIMAX_API_KEY}`, 'Content-Type': 'application/json' },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    if (response.type === 'opaqueredirect' || (response.status >= 300 && response.status < 400)) {
      throw new UpstreamError('minimax_unexpected_redirect', 'H3 endpoint returned a redirect', false);
    }
    const data = await response.json<H3Response>().catch(() => null);
    if (!response.ok || !data || data.error || data.base_resp?.status_code || data.RetCode) {
      const status =
        Number(data?.error?.http_code ?? data?.error?.code ?? data?.base_resp?.status_code) ||
        response.status;
      throw new UpstreamError(
        'minimax_api_error',
        data?.error?.message ?? data?.base_resp?.status_msg ?? data?.Message ?? `MiniMax HTTP ${status}`,
        !payload &&
          [status, response.status].some(
            (code) => code === 429 || code === 408 || (code >= 500 && code < 600),
          ),
      );
    }
    return data;
  }

  async submit(input: SubmitInput, key: string) {
    const body = buildH3Request(input);
    checkH3Budget(input, body, this.env.MINIMAX_H3_RATES);
    const record = `private/minimax-h3/submits/${encodeURIComponent(key)}`;
    const claim = await this.bucket.put(record, '', { onlyIf: new Headers({ 'If-None-Match': '*' }) });
    if (!claim) {
      const previous = await this.bucket.get(record);
      const upstreamJobId = await previous?.text();
      if (upstreamJobId) return { upstreamJobId };
      // Another execution may still be saving the response. Retry the read, never the paid POST.
      throw new UpstreamError('minimax_submit_pending', 'H3 submission has no confirmed task ID', true);
    }
    const data = await this.request('/v2/video_generation', body);
    if (typeof data.task_id !== 'string' || !data.task_id.trim())
      throw new UpstreamError('minimax_missing_id', 'H3 returned no task ID', false);
    await this.bucket.put(record, data.task_id);
    return { upstreamJobId: data.task_id };
  }

  async poll(id: string): Promise<PollResult> {
    let data: H3Response;
    try {
      data = await this.request(`/v2/query/video_generation/${encodeURIComponent(id)}`);
    } catch (e) {
      if (e instanceof UpstreamError && !e.retryable)
        return { state: 'failed', code: e.code, message: e.message };
      throw e;
    }
    const task = data.task;
    switch (task?.status) {
      case 'scheduled':
      case 'moderating':
      case 'queued':
      case 'running':
        return { state: 'running' };
      case 'succeeded': {
        const url = task.content?.url;
        if (typeof url === 'string' && /^https:\/\//i.test(url))
          return { state: 'succeeded', files: [{ url, mediaType: 'video/mp4' }] };
        return { state: 'failed', code: 'minimax_missing_result', message: 'H3 returned no video URL' };
      }
      case 'cancelled':
      case 'blocked':
      case 'failed':
        return {
          state: 'failed',
          code: `upstream_${task.status}`,
          message: task.error?.message ?? task.status,
        };
      default:
        return { state: 'failed', code: 'minimax_unknown_status', message: 'Unrecognized H3 task status' };
    }
  }

  async cancel(_id: string) {
    // H3 has no native cancel endpoint. The workflow stops delivery and releases local credits.
  }
}
