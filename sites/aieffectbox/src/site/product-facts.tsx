import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import site from '../../site.config';
import { type Effect, launchEffect } from './effect-draft';
import { formatReviewDate, pageModified } from './page-dates';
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

export function EffectHeading({ effect }: { effect: Effect }) {
  const path = '/effects/' + effect.slug;
  return (
    <>
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: effect.name, path },
        ]}
      />
      <p className="mono muted">Updated {formatReviewDate(pageModified(path))}</p>
    </>
  );
}
export function ProductFacts({ effect = launchEffect }: { effect?: Effect }) {
  const rows: ReactNode[][] = [
    ...effect.facts.map(([label, value]) => [label, value]),
    ['Photo requirements', 'JPG, PNG or WebP · 10 MB per image · at least 160 pixels on each side.'],
    ['Video format', effect.format],
    ...effect.tiers.map((tier) => [
      tier.name,
      <>
        {tier.seconds} seconds · {tier.credits} credits per video.{' '}
        <Link to="/pricing" search={{ return: '/effects/' + effect.slug }}>
          Credit packs
        </Link>{' '}
        · {formatPackSummary()}
      </>,
    ]),
    ['Failed tasks', 'Credits return automatically to your account balance.'],
    [
      'Privacy & deletion',
      <>
        Source photos expire within 24 hours. Download your clips within 7 days or delete them immediately.{' '}
        <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
          Photo privacy guide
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
