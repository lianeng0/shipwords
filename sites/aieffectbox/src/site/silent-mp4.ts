import { BlobSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output } from 'mediabunny';

export async function silentMp4(file: Blob) {
  const input = new Input({ source: new BlobSource(file), formats: [MP4] });
  try {
    const target = new BufferTarget();
    const output = new Output({ format: new Mp4OutputFormat(), target });
    const conversion = await Conversion.init({
      input,
      output,
      audio: { discard: true },
      showWarnings: false,
    });
    if (!conversion.isValid) throw Error('No usable video track');
    await conversion.execute();
    if (!target.buffer?.byteLength) throw Error('Empty video');
    return new Blob([target.buffer], { type: 'video/mp4' });
  } finally {
    input.dispose();
  }
}
