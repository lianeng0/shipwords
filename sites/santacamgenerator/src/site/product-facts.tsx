import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { DEFAULT_TIER, type SantaSample } from './santa-config';
import { formatPackSummary } from './seo';

export function FactTable({
  head,
  rows,
}: {
  head: readonly string[];
  rows: readonly (readonly (string | ReactNode)[])[];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((cell, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: header cells are positional and never reorder.
              <th key={index}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static structured rows.
            <tr key={rowIndex}>
              {row.map((cell, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: positional table cells.
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: readonly { name: string; path: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={item.path}>
              {last ? <span aria-current="page">{item.name}</span> : <Link to={item.path}>{item.name}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function FaqSection({
  title = 'Frequently asked questions',
  kicker = 'FAQ',
  items,
  id,
}: {
  title?: string;
  kicker?: string;
  items: readonly { question: string; answer: string }[];
  id?: string;
}) {
  if (!items.length) return null;
  return (
    <section className="panel faq" id={id}>
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      <div className="faq-list">
        {items.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function SampleVideoCard({ sample }: { sample: SantaSample }) {
  return (
    <figure className="sample-card">
      <div className="sample-card-media">
        <video
          src={sample.src}
          poster={sample.poster}
          width={sample.width}
          height={sample.height}
          controls
          playsInline
          preload="none"
          aria-label={sample.title}
        >
          <track kind="captions" src={sample.captions} srcLang="en" label="English captions" />
        </video>
      </div>
      <figcaption className="sample-card-body">
        <h3>{sample.title}</h3>
        <p className="sample-quote">{sample.captionLine}</p>
        <p className="sample-specs mono">
          {sample.seconds}s · {sample.width} × {sample.height} · {sample.fps} fps · Audio + VTT · Published{' '}
          {sample.publishedOn}
        </p>
      </figcaption>
    </figure>
  );
}

export function SantaFactsTable() {
  const rows: (string | ReactNode)[][] = [
    [
      'Input photo',
      '1 empty room or front-porch photo (JPG, PNG, or WebP, up to 10 MB). Works with a phone photo or a Ring-style doorbell view.',
    ],
    [
      'Free preview',
      'On-device security-camera framing, camera-tint preview, and exact spoken line check before signing in.',
    ],
    [
      'Spoken greeting',
      'Santa says 1 to 3 children’s first names in order in spoken English (“Merry Christmas, …!”).',
    ],
    [
      'Output clip',
      `${DEFAULT_TIER.seconds}-second MP4 video with native spoken audio, adaptive aspect ratio, and no watermark.`,
    ],
    [
      'Camera presets',
      <>
        <Link to="/">Living Room / Tree</Link>, <Link to="/santa-doorbell-camera">Doorbell Camera</Link>, and{' '}
        <Link to="/santa-security-camera">Indoor Security Camera</Link>.
      </>,
    ],
    [
      'Pricing & refunds',
      `${DEFAULT_TIER.credits} credits per clip. One-time packs: ${formatPackSummary()} — no subscription, credits never expire, failed tasks refund credits automatically.`,
    ],
    [
      'Privacy & deletion',
      <>
        EXIF/GPS stripped on upload; source photos expire within 24 hours; finished clips stay downloadable
        behind your login for 7 days or can be deleted immediately.{' '}
        <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
          Photo privacy guide
        </Link>
      </>,
    ],
    [
      'AI disclosure',
      'Fictional AI-generated holiday video, never real security-camera footage. Label clips as AI when posting publicly.',
    ],
  ];

  return <FactTable head={['Feature', 'Specification']} rows={rows} />;
}
