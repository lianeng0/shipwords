import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { BlobSource, Input, MP4 } from 'mediabunny';
import { silentMp4 } from '../src/site/silent-mp4.ts';

for (const id of ['studio', 'court', 'rooftop']) {
  test(`silent copy preserves ${id} duration and removes audio`, async () => {
    const file = new Blob([await readFile(new URL(`../public/samples/jt-dod-${id}.mp4`, import.meta.url))]);
    const original = new Input({ source: new BlobSource(file), formats: [MP4] });
    const silent = new Input({ source: new BlobSource(await silentMp4(file)), formats: [MP4] });
    try {
      assert.ok(await original.getPrimaryAudioTrack());
      assert.equal((await silent.getAudioTracks()).length, 0);
      const before = await original.getPrimaryVideoTrack();
      const after = await silent.getPrimaryVideoTrack();
      assert.equal(await after.computeDuration(), await before.computeDuration());
      assert.equal(await after.getCodec(), await before.getCodec());
    } finally {
      original.dispose();
      silent.dispose();
    }
  });
}

test('rejects a broken download', async () => {
  await assert.rejects(silentMp4(new Blob(['invalid'])));
});
