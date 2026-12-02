import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { containerComposer } from '../src/compose';

// A finished job has to shut its container down: memory and disk are billed for as long as the instance lives.
describe('compose client', () => {
  const namespace = (fetch: (url: string, init?: RequestInit) => Promise<Response>) =>
    ({
      idFromName: (name: string) => name,
      get: () => ({ fetch }),
    }) as unknown as DurableObjectNamespace;

  it('posts /_stop to the instance of that job', async () => {
    const calls: { url: string; method?: string }[] = [];
    const composer = containerComposer(
      namespace(async (url, init) => {
        calls.push({ url, method: init?.method });
        return new Response(null, { status: 204 });
      }),
      {} as R2Bucket,
    );
    await composer.stop?.('job_abc');
    expect(calls).toEqual([{ url: 'http://compose/_stop', method: 'POST' }]);
  });

  it('throws when the instance refuses, so the failure is visible in the workflow log', async () => {
    const composer = containerComposer(
      namespace(async () => new Response('nope', { status: 500 })),
      {} as R2Bucket,
    );
    await expect(composer.stop?.('job_abc')).rejects.toThrow(/compose stop failed: 500/);
  });

  it('cancels a failed silent-copy response before returning the error', async () => {
    await env.OUTPUTS.put('test/compose-audio', 'audio');
    let canceled = false;
    const failure = new Response(
      new ReadableStream({
        cancel() {
          canceled = true;
        },
      }),
      { status: 500 },
    );
    const composer = containerComposer(
      namespace(async (url) => (url.endsWith('/silent.mp4') ? failure : new Response('song'))),
      env.OUTPUTS,
    );
    await expect(
      composer.compose({
        jobId: 'job_abc',
        segments: [],
        audio: { key: 'test/compose-audio', start: 0, duration: 1 },
        width: 720,
        height: 1280,
        fps: 24,
      }),
    ).rejects.toThrow('compose silent copy failed: 500');
    expect(canceled).toBe(true);
  });
});
