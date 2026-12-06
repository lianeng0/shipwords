import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { type Effect, launchEffect } from './effect-draft';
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
            // biome-ignore lint/suspicious/noArrayIndexKey: table rows are static structured facts.
            <tr key={rowIndex}>
              {row.map((cell, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: table cells are positional and never reorder.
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
  items,
  id,
}: {
  title?: string;
  items: readonly { question: string; answer: string }[];
  id?: string;
}) {
  if (!items.length) return null;
  return (
    <section className="sheet faq" id={id}>
      <p className="kicker">FAQ</p>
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

export function ProductFacts({ effect = launchEffect }: { effect?: Effect }) {
  const tier = effect.tiers[0];
  const rows: (string | ReactNode)[][] = effect.namedGreeting
    ? [
        [
          'Input photo',
          '1 empty room photo (JPG, PNG, or WebP, up to 10 MB). No real camera or video needed.',
        ],
        [
          'Spoken greeting',
          'Up to 3 children’s first names spoken in order in English (“Merry Christmas, …!”).',
        ],
        [
          'Clip format',
          `${tier?.seconds ?? 8}-second security-camera style MP4 with spoken audio, no watermark.`,
        ],
        [
          'Credit cost',
          `${tier?.credits ?? 30} credits per clip. One-time packs: ${formatPackSummary()}; purchased credits never expire.`,
        ],
        ['Failed tasks', 'Credits return automatically to your account balance.'],
        [
          'Privacy & deletion',
          <>
            Source photos expire within 24 hours; finished clips stay downloadable for 7 days or can be
            deleted immediately.{' '}
            <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
              Read photo privacy guide
            </Link>
          </>,
        ],
        ['AI disclosure', 'Fictional AI-generated holiday clip, not real surveillance footage.'],
      ]
    : [
        ['Input photo', '1 clear portrait with one visible face (JPG, PNG, or WebP, up to 10 MB).'],
        ['Clip format', `${tier?.seconds ?? 12}-second 720 × 1280 vertical MP4 at 30 fps.`],
        [
          'Credit cost',
          `${tier?.credits ?? 30} credits per clip. One-time packs: ${formatPackSummary()}; purchased credits never expire.`,
        ],
        ['Failed tasks', 'Credits return automatically to your account balance.'],
        [
          'Privacy & deletion',
          <>
            Source photos expire within 24 hours; finished clips stay downloadable for 7 days or can be
            deleted immediately.{' '}
            <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
              Read photo privacy guide
            </Link>
          </>,
        ],
      ];

  return (
    <div className="facts-block">
      <FactTable head={['Detail', 'Specification']} rows={rows} />
    </div>
  );
}
