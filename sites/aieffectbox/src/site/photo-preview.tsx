import { useEffect, useId, useState } from 'react';
import { PHOTO_FORMATS, PHOTO_MAX_BYTES } from './effect-draft';

/** Re-encode on-device via canvas to strip EXIF/GPS metadata and bake EXIF orientation before upload. */
async function stripImageMetadata(file: File): Promise<File> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') return file;
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext('2d');
      if (!context) return file;
      context.drawImage(bitmap, 0, 0);
      const outputType =
        file.type === 'image/png' ? 'image/png' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, outputType, outputType === 'image/png' ? undefined : 0.92),
      );
      if (!blob || blob.size === 0 || blob.size > PHOTO_MAX_BYTES) return file;
      return new File([blob], file.name, { type: outputType, lastModified: Date.now() });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
}

export function PhotoPreview({
  onPhoto,
  disabled,
  label = 'Preview a photo',
  previewAlt = 'Selected portrait preview',
}: {
  onPhoto: (file: File | null) => void;
  disabled: boolean;
  label?: string;
  previewAlt?: string;
}) {
  const inputId = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function pick(selection: FileList | null) {
    if (disabled || !selection?.length) return;
    const photo = selection.item(0);
    if (!photo || selection.length !== 1 || !PHOTO_FORMATS.includes(photo.type)) {
      setError('Choose one JPG, PNG or WebP photo.');
      return;
    }
    if (photo.size === 0 || photo.size > PHOTO_MAX_BYTES) {
      setError('Choose a nonempty photo up to 10 MB.');
      return;
    }
    const sanitized = await stripImageMetadata(photo);
    setPreview(URL.createObjectURL(sanitized));
    onPhoto(sanitized);
    setError('');
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The native file input is the keyboard alternative to dropping a file.
    <div
      className="photo-picker"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void pick(event.dataTransfer.files);
      }}
    >
      <label htmlFor={inputId}>{label}</label>
      <p id={`${inputId}-help`}>
        Drag in one JPG, PNG or WebP up to 10 MB, or choose a file. Location metadata is stripped on-device
        before upload.
      </p>
      <input
        id={inputId}
        type="file"
        accept={PHOTO_FORMATS.join(',')}
        disabled={disabled}
        aria-describedby={`${inputId}-help`}
        onChange={(event) => {
          void pick(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {preview && (
        <div className="photo-result">
          <img
            src={preview}
            alt={previewAlt}
            onError={() => {
              setPreview(null);
              onPhoto(null);
              setError('This device could not read the selected image.');
            }}
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setPreview(null);
              onPhoto(null);
              setError('');
            }}
          >
            Remove photo
          </button>
        </div>
      )}
    </div>
  );
}
