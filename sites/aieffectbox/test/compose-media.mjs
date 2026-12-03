import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildFfmpegArgs, buildSilentArgs } from '../../../packages/jobs/compose/compose.mjs';
import { DELIVERY_FORMAT, effectDraft } from '../src/site/effect-draft.ts';

const ffmpeg = (args) =>
  execFileSync('ffmpeg', args, { timeout: 90_000, stdio: ['ignore', 'ignore', 'pipe'] });

function probe(file) {
  return JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_streams', '-of', 'json', file], {
      encoding: 'utf8',
      timeout: 30_000,
    }),
  );
}

test('Photo Dance composes the advertised video and separates the audio track', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'aieffectbox-media-'));
  try {
    const video = join(directory, 'fixture.mp4');
    const audio = join(directory, 'fixture.m4a');
    const composed = join(directory, 'composed.mp4');
    const silent = join(directory, 'silent.mp4');
    const seconds = effectDraft.tiers[0].seconds;
    ffmpeg([
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'testsrc2=size=256x448:rate=24:duration=10.25',
      '-an',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-pix_fmt',
      'yuv420p',
      video,
    ]);
    ffmpeg([
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      `sine=frequency=440:duration=${seconds + 1}`,
      '-c:a',
      'aac',
      audio,
    ]);
    const source = probe(video).streams[0];
    ffmpeg(
      buildFfmpegArgs({
        ...DELIVERY_FORMAT,
        segments: [{ file: video, duration: Number(source.duration), target: seconds, fit: 'stretch' }],
        audio: { file: audio, start: 0, duration: seconds },
        output: composed,
      }),
    );
    ffmpeg(buildSilentArgs(composed, silent));

    const fullStreams = probe(composed).streams;
    const silentStreams = probe(silent).streams;
    assert.deepEqual(
      fullStreams.map((stream) => stream.codec_type),
      ['video', 'audio'],
    );
    assert.equal(fullStreams[1].codec_name, 'aac');
    assert.ok(Math.abs(Number(fullStreams[1].duration) - seconds) <= 1 / DELIVERY_FORMAT.fps);
    assert.deepEqual(
      silentStreams.map((stream) => stream.codec_type),
      ['video'],
    );
    for (const stream of [fullStreams[0], silentStreams[0]]) {
      assert.equal(stream.codec_name, 'h264');
      assert.equal(stream.pix_fmt, 'yuv420p');
      assert.equal(stream.width, DELIVERY_FORMAT.width);
      assert.equal(stream.height, DELIVERY_FORMAT.height);
      assert.equal(stream.avg_frame_rate, `${DELIVERY_FORMAT.fps}/1`);
      assert.equal(Number(stream.nb_read_packets), seconds * DELIVERY_FORMAT.fps);
      assert.equal(Number(stream.duration), seconds);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
