import { useState } from 'react';
import { renderSVG } from 'uqr';
import { track } from '../lib/track';
import type { EffectSoundGuidance } from './effect-draft';

export function soundQrDataUrl(url: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    renderSVG(url, { border: 2, whiteColor: '#fcfbf7', blackColor: '#132122' }),
  )}`;
}

export function TikTokSoundAction({
  guidance,
  compact = false,
}: {
  guidance: EffectSoundGuidance;
  compact?: boolean;
}) {
  const qr = soundQrDataUrl(guidance.soundUrl);
  return (
    <div className={compact ? 'sound-handoff sound-handoff-compact' : 'sound-handoff'}>
      <div className="sound-handoff-copy">
        <a
          className={compact ? 'button' : 'button button-secondary'}
          href={guidance.soundUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {guidance.soundLabel} ↗
        </a>
        <p className="sound-handoff-note">
          Opens the TikTok {guidance.soundName} sound directly for <strong>Use this sound</strong>. Start at{' '}
          <span className="mono">{guidance.startAt}</span> with scissors.
        </p>
      </div>
      <figure className="sound-qr">
        <img
          src={qr}
          alt={`QR code to open the TikTok ${guidance.soundName} sound`}
          width={96}
          height={96}
          decoding="async"
        />
        <figcaption>Scan on phone for TikTok “Use this sound”</figcaption>
      </figure>
    </div>
  );
}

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
    <div className="tiktok-sound-box">
      <TikTokSoundAction guidance={guidance} />
      <details className="tiktok-steps">
        <summary>
          How to sync {guidance.soundName} in TikTok (start at {guidance.startAt})
        </summary>
        <ol>
          <li>
            Tap{' '}
            <a href={guidance.soundUrl} target="_blank" rel="noopener noreferrer">
              {guidance.soundLabel} ↗
            </a>{' '}
            (or scan the QR code on desktop) and choose <strong>Use this sound</strong>.
          </li>
          <li>
            Tap <strong>Upload</strong> and choose <strong>{guidance.silentFilename}</strong>. If you picked
            the beat version instead, set Original sound to 0 under Volume.
          </li>
          <li>{guidance.syncCue}</li>
        </ol>
        <p>
          {guidance.fallbackNote} Only use tracks available for your post. For promotions, choose commercially
          cleared music.
        </p>
      </details>
    </div>
  );
}
