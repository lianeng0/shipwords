import { useEffect, useId, useRef, useState } from 'react';
import { PHOTO_FORMATS, PHOTO_MAX_BYTES } from './effect-draft';

export function previewSize(width: number, height: number) {
  const scale = Math.min(1, 2048 / Math.max(width, height));
  const w = Math.round(width * scale),
    h = Math.round(height * scale);
  return Math.min(w, h) >= 160 ? { width: w, height: h } : null;
}

async function prepare(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const size = previewSize(bitmap.width, bitmap.height);
    if (!size) throw Error('Choose a less narrow photo with both sides at least 160 pixels after resizing.');
    const canvas = document.createElement('canvas');
    Object.assign(canvas, size);
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, size.width, size.height);
      context.drawImage(bitmap, 0, 0, size.width, size.height);
      for (const quality of [0.92, 0.82, 0.7]) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', quality),
        );
        if (blob?.size && blob.type === 'image/jpeg' && blob.size <= PHOTO_MAX_BYTES)
          return new File([blob], 'photo.jpg', { type: blob.type });
      }
    }
    throw Error('Could not prepare this photo. Try a smaller image.');
  } finally {
    bitmap.close();
  }
}
export function PhotoPreview({
  file,
  cast = false,
  onPhoto,
  onProcessing,
  disabled,
  label = 'Preview a photo',
  previewAlt = 'Selected portrait preview',
}: {
  file?: File | null | undefined;
  cast?: boolean;
  onProcessing: (pending: boolean) => void;
  onPhoto: (file: File | null) => void;
  disabled: boolean;
  label?: string;
  previewAlt?: string;
}) {
  const inputId = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const selectionId = useRef(0);
  useEffect(() => {
    const url = file ? URL.createObjectURL(file) : null;
    setPreview(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  async function pick(selection: FileList | null) {
    if (disabled || !selection?.length) return;
    const id = ++selectionId.current;
    onPhoto(null);
    onProcessing(false);
    const photo = selection.item(0);
    if (!photo || selection.length !== 1 || !PHOTO_FORMATS.includes(photo.type)) {
      setError('Choose one JPG, PNG or WebP photo.');
      return;
    }
    if (photo.size === 0 || photo.size > PHOTO_MAX_BYTES) {
      setError('Choose a nonempty photo up to 10 MB.');
      return;
    }
    onProcessing(true);
    setError('');
    try {
      const sanitized = await prepare(photo);
      if (id === selectionId.current) {
        onPhoto(sanitized);
        setError('');
      }
    } catch (e) {
      if (id === selectionId.current)
        setError(
          e instanceof Error && e.message.startsWith('Choose')
            ? e.message
            : 'Could not read or safely re-encode this photo. Try a smaller JPG.',
        );
    } finally {
      if (id === selectionId.current) onProcessing(false);
    }
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The native file input is the keyboard alternative to dropping a file.
    <div
      className="photo-picker"
      data-dragging={dragging || undefined}
      onDragEnter={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled && !dragging) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void pick(event.dataTransfer.files);
      }}
    >
      <label htmlFor={inputId}>{label}</label>
      <p id={`${inputId}-help`}>
        {cast
          ? 'JPG, PNG or WebP · up to 10 MB'
          : 'Drag in one JPG, PNG or WebP up to 10 MB, or choose a file. Location metadata is stripped on-device before upload.'}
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
          {label} · {error}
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
          <div className="photo-result-bar">
            <span className="photo-ready-badge">✓ Ready · EXIF stripped on-device</span>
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
        </div>
      )}
    </div>
  );
}
