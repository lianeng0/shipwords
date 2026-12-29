import type { ReactNode } from 'react';
import { m } from '~/paraglide/messages.js';
import site from '../../site.config';
import { Breadcrumbs } from './product-facts';

export const SUPPORT_EMAIL = 'support@santacamgenerator.com';
export const OPERATOR_EMAIL = 'zen@santacamgenerator.com';

export function LegalPage({
  title,
  intro,
  path,
  children,
}: {
  title: string;
  intro: string;
  path?: string;
  children: ReactNode;
}) {
  return (
    <div className="narrow">
      {path && (
        <Breadcrumbs
          items={[
            { name: site.name, path: '/' },
            { name: title, path },
          ]}
        />
      )}
      <article className="panel article">
        <p className="kicker">Policy</p>
        <h1>{title}</h1>
        <p className="mono muted">{m.common_legal_updated({ date: m.common_legal_policy_date() })}</p>
        {(path === '/terms' || path === '/privacy') && (
          <p>
            SantaCamGenerator is operated by zen. Contact: <a href={`mailto:${OPERATOR_EMAIL}`}>{OPERATOR_EMAIL}</a>.
          </p>
        )}
        <p className="lead">{intro}</p>
        {children}
        <p className="policy-contact">
          {m.common_legal_questions()} <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </article>
    </div>
  );
}
