import { afterEach, describe, expect, it, vi } from 'vitest';
import { acceptsUpload, uploadReference } from '../src/react';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('reference uploads', () => {
  it('sends a browser-decoded HEIC as JPEG and releases the bitmap', async () => {
    const file = new File(['photo'], 'PHOTO.HEIC');
    const image = { width: 4000, height: 3000, close: vi.fn() };
    const jpeg = new Blob(['converted'], { type: 'image/jpeg' });
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ fillStyle: '', fillRect: vi.fn(), drawImage: vi.fn() }),
      toBlob: (callback: (blob: Blob) => void) => callback(jpeg),
    };
    const fetch = vi.fn(async () => Response.json({ path: '/files/uploads/up_photo.jpg' }));
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => image),
    );
    vi.stubGlobal('document', { createElement: () => canvas });
    vi.stubGlobal('fetch', fetch);

    expect(acceptsUpload(file)).toBe(true);
    await expect(uploadReference(file)).resolves.toBe('/files/uploads/up_photo.jpg');
    expect(canvas).toMatchObject({ width: 2560, height: 1920 });
    expect(image.close).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith('/api/uploads', {
      method: 'POST',
      headers: { 'content-type': 'image/jpeg' },
      body: jpeg,
    });
  });

  it('reports a format the browser cannot decode before making an upload request', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('decode failed')));
    vi.stubGlobal('fetch', fetch);

    await expect(uploadReference(new File(['photo'], 'photo.heif'))).rejects.toMatchObject({
      code: 'unsupported_type',
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
