import { env } from 'cloudflare:test';
import { describe, expect, it, vi } from 'vitest';
import { buildH3Request, MiniMaxH3Adapter } from '../src/minimax-h3.server';
import type { SubmitInput } from '../src/upstream';
import { createAdapters } from '../src/workflow';

const input: SubmitInput = {
  kind: 'video',
  upstreamModel: 'MiniMax-H3',
  prompt: 'Dance',
  parameters: {},
  references: [],
};
const config = {
  MINIMAX_BASE_URL: 'https://gateway.test/hailuo',
  MINIMAX_API_KEY: 'fixture',
  MINIMAX_H3_RATES: JSON.stringify({
    '768P': { outputSecond: 0.1, inputImage: 0.01, inputVideoSecond: 0.02 },
  }),
};

describe('MiniMax-H3 channel', () => {
  it('maps multimodal content to the native API and reserves input-video cost', async () => {
    const submit = vi.fn(async () => Response.json({ task_id: 'task-1' }));
    const adapter = new MiniMaxH3Adapter(config, env.OUTPUTS, submit);
    const refs = [
      { role: 'reference_video', url: 'https://site.test/v.mp4' },
      { role: 'reference_image', url: 'https://site.test/i.png' },
    ];
    const request = { ...input, references: refs, maxCost: '0.81' };
    await expect(adapter.submit({ ...request, maxCost: '0.80' }, 'low-budget')).rejects.toMatchObject({
      code: 'max_cost_exceeded',
    });
    await expect(adapter.submit(request, 'replay')).resolves.toEqual({ upstreamJobId: 'task-1' });
    await expect(adapter.submit(request, 'replay')).resolves.toEqual({ upstreamJobId: 'task-1' });
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith(
      'https://gateway.test/hailuo/v2/video_generation',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer fixture' }),
        body: JSON.stringify({
          model: 'MiniMax-H3',
          content: [
            { type: 'text', text: 'Dance' },
            { type: 'video_url', role: 'reference_video', video_url: { url: refs[0]!.url } },
            { type: 'image_url', role: 'reference_image', image_url: { url: refs[1]!.url } },
          ],
          duration: 5,
          resolution: '768P',
          ratio: 'adaptive',
        }),
      }),
    );
  });
  it('protects concurrent submissions and ambiguous network failures', async () => {
    const post = vi.fn(async () => {
      throw new Error('lost response');
    });
    const adapter = new MiniMaxH3Adapter(config, env.OUTPUTS, post);
    const results = await Promise.allSettled([adapter.submit(input, 'lost'), adapter.submit(input, 'lost')]);
    expect(results.every((r) => r.status === 'rejected')).toBe(true);
    await expect(adapter.submit(input, 'lost')).rejects.toMatchObject({ code: 'minimax_submit_pending' });
    expect(post).toHaveBeenCalledTimes(1);
  });
  it('rejects redirects without forwarding credentials to the redirect target', async () => {
    const fetcher = vi.fn(async () => Response.redirect('https://different.test/path', 307));
    const adapter = new MiniMaxH3Adapter(config, env.OUTPUTS, fetcher);
    await expect(adapter.submit(input, 'redirect')).rejects.toMatchObject({
      code: 'minimax_unexpected_redirect',
      retryable: false,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(
      'https://gateway.test/hailuo/v2/video_generation',
      expect.objectContaining({ redirect: 'manual' }),
    );
  });
  it('validates model-specific duration, resolution and references', () => {
    expect(
      buildH3Request({ ...input, parameters: { resolution: '2k', duration: 15, aspect_ratio: '9:16' } }),
    ).toMatchObject({ resolution: '2K', duration: 15, ratio: '9:16' });
    for (const parameters of [
      { duration: 16 },
      { duration: 3 },
      { resolution: '720p' },
      { ratio: 'adaptive' },
      { generate_audio: true },
    ])
      expect(() => buildH3Request({ ...input, parameters })).toThrow();
    expect(() =>
      buildH3Request({
        ...input,
        references: [
          { url: 'https://test/a', role: 'first_frame' },
          { url: 'https://test/b', role: 'reference_image' },
        ],
      }),
    ).toThrow();
  });
  it('maps native status and returns the video without credentials', async () => {
    const query = vi.fn<typeof fetch>();
    const adapter = new MiniMaxH3Adapter(config, env.OUTPUTS, query);
    for (const status of [
      'scheduled',
      'moderating',
      'queued',
      'running',
      'failed',
      'cancelled',
      'blocked',
      'succeeded',
    ] as const) {
      query.mockResolvedValueOnce(
        Response.json({ task: { status, content: { url: 'https://cdn.test/result.mp4' } } }),
      );
      const result = await adapter.poll('a/b');
      expect(result.state).toBe(
        {
          scheduled: 'running',
          moderating: 'running',
          queued: 'running',
          running: 'running',
          failed: 'failed',
          cancelled: 'failed',
          blocked: 'failed',
          succeeded: 'succeeded',
        }[status],
      );
      if (result.state === 'succeeded')
        expect(result.files).toEqual([{ url: 'https://cdn.test/result.mp4', mediaType: 'video/mp4' }]);
    }
    expect(query).toHaveBeenCalledWith(
      'https://gateway.test/hailuo/v2/query/video_generation/a%2Fb',
      expect.objectContaining({ method: 'GET' }),
    );
    query.mockResolvedValueOnce(Response.json({ error: { http_code: 429, message: 'busy' } }));
    await expect(adapter.poll('x')).rejects.toMatchObject({ retryable: true });
    query.mockResolvedValueOnce(Response.json({ RetCode: 8039, Message: 'Resource not found' }));
    await expect(adapter.poll('missing')).resolves.toMatchObject({
      state: 'failed',
      code: 'minimax_api_error',
      message: 'Resource not found',
    });
  });
  it('routes both channels to the local mock', () => {
    const adapters = createAdapters({ ...env, UPSTREAM_MOCK: '1', APP_URL: 'http://localhost' });
    expect(adapters['minimax-h3']).toBe(adapters.yir);
    expect(adapters.yir?.name).toBe('mock');
  });
});
