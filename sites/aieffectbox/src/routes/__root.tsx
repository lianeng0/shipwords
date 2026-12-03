import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { SUPPORT_EMAIL } from '~/site/legal';
import appCss from '~/site/styles.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: 'utf-8' }, { name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: Document,
  component: Layout,
  notFoundComponent: () => (
    <section className="content">
      <h1>Page not found</h1>
      <Link to="/">Back to AIEffectBox</Link>
    </section>
  ),
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Layout() {
  return (
    <div className="page">
      <header className="site-header">
        <Link to="/" className="brand">
          AIEffectBox<span aria-hidden="true">.</span>
        </Link>
        <nav aria-label="Main">
          <Link to="/pricing">Pricing</Link>
          <Link to="/dashboard" search={{ job: undefined }}>
            Dashboard
          </Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>AIEffectBox</span>
        <nav aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/refunds">Refunds</Link>
          <Link to="/dmca">DMCA</Link>
          <a href={`mailto:${SUPPORT_EMAIL}`}>Contact</a>
          <Link to="/guides/$slug" params={{ slug: 'photo-privacy' }}>
            Photo privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
