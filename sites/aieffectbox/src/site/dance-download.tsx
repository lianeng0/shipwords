import { useState } from 'react';
import { track } from '~/lib/track';
import { JT_DOD } from './effect-draft';

export function SilentDownload({ url }: { url: string }) {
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
      link.download = 'jt-dod-silent.mp4';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setState('idle');
      track('result_download', { slug: JT_DOD, kind: 'silent' });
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

export function TikTokSteps() {
  return (
    <details>
      <summary>How to add DOD in TikTok</summary>
      <ol>
        <li>
          <a
            href="https://www.tiktok.com/search?q=JT%20DOD%20dance"
            target="_blank"
            rel="noopener noreferrer"
          >
            Find a DOD dance on TikTok ↗
          </a>
          . Open a video with the version you like, tap the sound name at the bottom and choose{' '}
          <strong>Use this sound</strong>.
        </li>
        <li>
          Tap <strong>Upload</strong> and choose <strong>jt-dod-silent.mp4</strong>. If you picked the beat
          version instead, set Original sound to 0 under Volume.
        </li>
        <li>
          Preview the first finger point. Tap the scissors and slide the sound until the point lands on a
          beat. Check the hands-up finish, then turn on the AI-generated label before posting.
        </li>
      </ol>
      <p>
        Already uploaded? Tap <strong>Add sound</strong> and search for “DOD” by JT. Only use tracks available
        for your post. For promotions, choose commercially cleared music.
      </p>
    </details>
  );
}
