import { useEffect, useId, useState } from 'react';
import { PHOTO_FORMATS, PHOTO_MAX_BYTES } from './effect-draft';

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

  function pick(selection: FileList | null) {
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
    setPreview(URL.createObjectURL(photo));
    onPhoto(photo);
    setError('');
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: The native file input is the keyboard alternative to dropping a file.
    <div
      className="photo-picker"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        pick(event.dataTransfer.files);
      }}
    >
      <label htmlFor={inputId}>{label}</label>
      <p id={`${inputId}-help`}>
        Drag in one JPG, PNG or WebP up to 10 MB, or choose a file. The preview stays on this device.
      </p>
      <input
        id={inputId}
        type="file"
        accept={PHOTO_FORMATS.join(',')}
        disabled={disabled}
        aria-describedby={`${inputId}-help`}
        onChange={(event) => {
          pick(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
      />
      {error && <p role="alert">{error}</p>}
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
