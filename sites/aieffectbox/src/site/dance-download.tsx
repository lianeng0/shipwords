import { useState } from 'react';
import { track } from '~/lib/track';
import type { EffectSoundGuidance } from './effect-draft';

export function SilentDownload({ url, slug, filename }: { url: string; slug: string; filename: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  async function save() {
    setState('busy');
    try {
      const { silentMp4 } = await import('./silent-mp4');
      const response = await fetch(url, { mode: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw Error('Video unavailable');
      const video = await silentMp4(await response.blob());
      const link = document.createElement('a');
      link.href = URL.createObjectURL(video);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setState('idle');
      track('result_download', { slug, kind: 'silent' });
    } catch {
      setState('error');
    }
  }
  return (
    <>
      <button type="button" className="button" disabled={state === 'busy'} onClick={save}>
        {state === 'busy' ? 'Removing audio…' : 'TikTok · Download silent MP4'}
      </button>
      {state === 'error' && (
        <p role="alert">
          Couldn’t save a silent copy. Retry or download the beat version and set original volume to zero in
          TikTok.
        </p>
      )}
    </>
  );
}

export function TikTokSteps({ guidance }: { guidance: EffectSoundGuidance }) {
  return (
    <details>
      <summary>How to add {guidance.soundName} in TikTok</summary>
      <ol>
        <li>
          <a href={guidance.searchUrl} target="_blank" rel="noopener noreferrer">
            {guidance.searchLabel} ↗
          </a>
          . Open a video with the version you like, tap the sound name at the bottom and choose{' '}
          <strong>Use this sound</strong>.
        </li>
        <li>
          Tap <strong>Upload</strong> and choose <strong>{guidance.silentFilename}</strong>. If you picked the
          beat version instead, set Original sound to 0 under Volume.
        </li>
        <li>{guidance.syncCue}</li>
      </ol>
      <p>
        {guidance.fallbackNote} Only use tracks available for your post. For promotions, choose commercially
        cleared music.
      </p>
    </details>
  );
}
