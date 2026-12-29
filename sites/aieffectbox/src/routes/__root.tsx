import { analyticsScripts } from '@shipwords/core/analytics';
import { captureAttribution } from '@shipwords/core/react/attribution';
import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';
import { type ReactNode, useEffect } from 'react';
import { analyticsPreferenceScript } from '~/lib/analytics-preferences';
import { authClient } from '~/lib/auth';
import { getPublicConfig } from '~/lib/public-config';
import { identify, track } from '~/lib/track';
import { m } from '~/paraglide/messages.js';
import { getLocale, setLocale } from '~/paraglide/runtime.js';
import { effectCardTitle, effects } from '~/site/effect-draft';
import { visibleGuides } from '~/site/guides';
import { OPERATOR_EMAIL, SUPPORT_EMAIL } from '~/site/legal';
import { THEME_COLOR } from '~/site/seo';
import { openSignIn, promptGoogleOneTap, SignInDialog } from '~/site/sign-in';
import { pruneDrafts } from '~/site/studio-draft';
import appCss from '~/site/styles.css?url';
import site from '../../site.config';

export const Route = createRootRoute({
  loader: () => getPublicConfig(),
  staleTime: 5 * 60_000,
  head: ({ loaderData }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: THEME_COLOR },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'preload',
        href: '/fonts/bricolage-grotesque-latin-wght-normal.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'preload',
        href: '/fonts/plus-jakarta-sans-latin-wght-normal.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
    // Analytics scripts are skipped in local dev and non-production builds so test traffic stays out of reports.
    scripts:
      import.meta.env.DEV || !loaderData?.analyticsEnabled
        ? []
        : [{ children: analyticsPreferenceScript }, ...analyticsScripts(site)],
  }),
  shellComponent: Document,
  component: Layout,
  notFoundComponent: NotFound,
});

function NotFound() {
  const { disabled } = Route.useLoaderData();
  const guides = visibleGuides(disabled);
  return (
    <section className="sheet legal">
      <title>{m.common_not_found_title({ name: site.name })}</title>
      <meta name="robots" content="noindex" />
      <p className="kicker">404</p>
      <h1>{m.common_not_found_heading()}</h1>
      <p>{m.common_not_found_intro()}</p>
      <ul>
        <li>
          <Link to="/">{m.common_not_found_home()}</Link>
        </li>
        <li>
          <Link to="/" hash="effects">
            Browse effects
          </Link>
        </li>
        <li>
          <Link to="/guides">AI video guides & photo tips</Link>
        </li>
        <li>
          <Link to="/pricing">{m.common_nav_pricing()}</Link>
        </li>
        {guides.slice(0, 6).map((guide) => (
          <li key={guide.slug}>
            <Link to="/guides/$slug" params={{ slug: guide.slug }}>
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang={getLocale()}>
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
  const config = Route.useLoaderData();
  const auth = authClient(config.googleClientId);
  const session = auth.useSession();
  const user = session.data?.user;
  const { disabled } = config;
  const liveEffects = effects.filter((e) => e.launched && !disabled.includes(e.slug));
  const guides = visibleGuides(disabled);

  useEffect(() => {
    captureAttribution();
    pruneDrafts();
    const timer = setInterval(() => pruneDrafts(), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Show Google One Tap when signed out; skipped when Google is not configured.
    if (session.isPending || session.data || !config.googleClientId) return;
    promptGoogleOneTap(config.googleClientId);
  }, [session.isPending, session.data, config.googleClientId]);

  useEffect(() => {
    if (user?.id) identify(user.id);
  }, [user?.id]);

  return (
    <div className="page">
      <header className="site-header">
        <Link to="/" className="brand">
          <img className="brand-mark" src="/logo.svg" alt="" width={32} height={32} />
          <span>
            AIEffectBox
            <span className="brand-dot" aria-hidden="true">
              .
            </span>
          </span>
        </Link>
        <nav aria-label="Main">
          <Link to="/" hash="effects">
            Effects
          </Link>
          <Link to="/guides">Guides</Link>
          <Link to="/pricing" onClick={() => track('pricing_open', { ui_location: 'nav' })}>
            {m.common_nav_pricing()}
          </Link>
          <Link to="/dashboard" search={{ job: undefined }}>
            {m.common_nav_dashboard()}
          </Link>
          <Link to="/about">{m.common_footer_about()}</Link>
          {import.meta.env.DEV && <LocaleToggle />}
          {!session.isPending &&
            (user ? (
              <Link
                to="/dashboard"
                search={{ job: undefined }}
                className="nav-avatar"
                title={user.email}
                aria-label={`${m.common_nav_dashboard()} (${user.email})`}
              >
                {user.image ? (
                  <img src={user.image} alt="" referrerPolicy="no-referrer" />
                ) : (
                  (user.name || user.email).slice(0, 1).toUpperCase()
                )}
              </Link>
            ) : (
              <a
                href="/login"
                className="nav-sign-in"
                onClick={(e) => {
                  e.preventDefault();
                  openSignIn();
                }}
              >
                {m.common_nav_sign_in()}
              </a>
            ))}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand brand-sm">
              <img className="brand-mark" src="/logo.svg" alt="" width={26} height={26} />
              <span>AIEffectBox</span>
            </Link>
            <p className="footer-tagline">
              Photo-to-video AI effects with verified samples, no watermark, 24-hour source photo expiry, and
              automatic credit returns on failed tasks.
            </p>
          </div>
          {liveEffects.length > 0 && (
            <nav className="footer-col" aria-label="Live effects">
              <p className="footer-col-title">Effects</p>
              {liveEffects.map((effect) => (
                <Link key={effect.slug} to="/effects/$slug" params={{ slug: effect.slug }}>
                  {effectCardTitle(effect)}
                </Link>
              ))}
            </nav>
          )}
          <nav className="footer-col" aria-label="Guides">
            <p className="footer-col-title">Guides</p>
            <Link to="/guides">All photo & trend guides</Link>
            {guides.slice(0, 6).map((guide) => (
              <Link key={guide.slug} to="/guides/$slug" params={{ slug: guide.slug }}>
                {guide.title}
              </Link>
            ))}
          </nav>
          <nav className="footer-col" aria-label="Company and policies">
            <p className="footer-col-title">Company & trust</p>
            <Link to="/pricing">{m.common_nav_pricing()}</Link>
            <Link to="/dashboard" search={{ job: undefined }}>
              {m.common_nav_dashboard()}
            </Link>
            <Link to="/about">{m.common_footer_about()}</Link>
            <Link to="/privacy">{m.common_footer_privacy()}</Link>
            <Link to="/terms">{m.common_footer_terms()}</Link>
            <Link to="/refunds">{m.common_footer_refunds()}</Link>
            <Link to="/dmca">{m.common_footer_dmca()}</Link>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{m.common_footer_contact()}</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>
            Operated by zen · Contact: <a href={`mailto:${OPERATOR_EMAIL}`}>{OPERATOR_EMAIL}</a>
          </span>
          <span>{m.common_footer_notice({ year: new Date().getFullYear(), name: site.name })}</span>
          <span className="mono muted">No subscription · Watermark-free MP4 · 24h photo expiry</span>
        </div>
      </footer>
      <SignInDialog />
    </div>
  );
}

// For local review: the header button toggles en/zh (sets a cookie and reloads). Production is English only; DEV is false in builds so this never renders.
// Dev-only, so styles are inline rather than in styles.css.
function LocaleToggle() {
  const zh = getLocale() === 'zh';
  const label = zh ? 'Switch to English' : 'Switch to Chinese';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setLocale(zh ? 'en' : 'zh')}
      style={{
        padding: '0.2rem 0.6rem',
        border: '1px solid rgb(238 243 240 / 0.2)',
        borderRadius: 999,
        background: 'transparent',
        color: '#eef3f0',
        font: '600 12px/1.6 monospace',
        cursor: 'pointer',
      }}
    >
      {zh ? 'ZH' : 'EN'}
    </button>
  );
}
