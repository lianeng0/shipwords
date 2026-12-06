import { safeRelativePath } from '@shipwords/core/http';
import { createFileRoute } from '@tanstack/react-router';
import { m } from '~/paraglide/messages.js';
import { siteHead } from '~/site/seo';
import { SignInPanel } from '~/site/sign-in';
import site from '../../site.config';

const safeNext = (value: unknown) => safeRelativePath(value, '/dashboard');

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): { next?: string } =>
    typeof search.next === 'string' ? { next: safeNext(search.next) } : {},
  head: () =>
    siteHead({
      title: m.common_login_title({ name: site.name }),
      description: m.common_login_description(),
      path: '/login',
      noindex: true,
    }),
  component: LoginPage,
});

function LoginPage() {
  const next = safeNext(Route.useSearch().next);
  return (
    <section className="content">
      <div className="task-card login">
        <p className="kicker">Account</p>
        <h1>{m.common_sign_in_submit()}</h1>
        <p className="muted">{m.common_sign_in_dialog_note()}</p>
        <SignInPanel onDone={() => window.location.assign(next)} />
      </div>
    </section>
  );
}
