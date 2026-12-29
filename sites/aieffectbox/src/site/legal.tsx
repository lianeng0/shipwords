import type { ReactNode } from 'react';
import { m } from '~/paraglide/messages.js';
import site from '../../site.config';
import { formatReviewDate, pageModified } from './page-dates';
import { Breadcrumbs } from './product-facts';

// Shared layout for the privacy, terms, refunds and DMCA pages. Text lives in messages/legal; write it for this site before launch
// and remove every TODO (check-site blocks on them). Each page has its own review date.

/** Support email, forwarded to your inbox by Cloudflare Email Routing. new-site sets the domain; check-site rejects example.com. */
export const SUPPORT_EMAIL = 'support@aieffectbox.com';
export const OPERATOR_EMAIL = 'zen@aieffectbox.com';

export function LegalPage({
  title,
  intro,
  path,
  children,
}: {
  title: string;
  intro: string;
  path: string;
  children: ReactNode;
}) {
  return (
    <div className="content">
      {path && (
        <Breadcrumbs
          items={[
            { name: site.name, path: '/' },
            { name: title, path },
          ]}
        />
      )}
      <article className="sheet legal">
        <p className="kicker">Policy</p>
        <h1>{title}</h1>
        <p className="mono muted">{m.common_legal_updated({ date: formatReviewDate(pageModified(path)) })}</p>
        {(path === '/terms' || path === '/privacy') && (
          <p>
            AI Effect Box is operated by zen. Contact: <a href={`mailto:${OPERATOR_EMAIL}`}>{OPERATOR_EMAIL}</a>.
          </p>
        )}
        <p>{intro}</p>
        {children}
        <p>
          {m.common_legal_questions()} <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </article>
    </div>
  );
}
