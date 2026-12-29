import { analyticsScripts } from '@shipwords/core/analytics';
import { captureAttribution } from '@shipwords/core/react/attribution';
import { createRootRoute, HeadContent, Link, Outlet, Scripts } from '@tanstack/react-router';
import { type ReactNode, useEffect } from 'react';
import { analyticsPreferenceScript } from '~/lib/analytics-preferences';
import { authClient } from '~/lib/auth';
import { getPublicConfig } from '~/lib/public-config';
import { useAccountSource, ViewerAccountContext } from '~/lib/studio-state';
import { identify, track } from '~/lib/track';
import { m } from '~/paraglide/messages.js';
import { getLocale, setLocale } from '~/paraglide/runtime.js';
import { visibleGuides } from '~/site/guides';
import { OPERATOR_EMAIL, SUPPORT_EMAIL } from '~/site/legal';
import { DEFAULT_TIER } from '~/site/santa-config';
import { THEME_COLOR } from '~/site/seo';
import { openSignIn, promptGoogleOneTap, SignInDialog } from '~/site/sign-in';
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
        href: '/fonts/newsreader-latin-wght-normal.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'preload',
        href: '/fonts/dm-sans-latin-wght-normal.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
    ],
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
  const guides = visibleGuides();
  return (
    <section className="panel article">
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
          <Link to="/santa-doorbell-camera">Santa Doorbell Camera Generator</Link>
        </li>
        <li>
          <Link to="/santa-security-camera">Santa Security Camera Generator</Link>
        </li>
        <li>
          <Link to="/samples">Verified Santa Cam Samples</Link>
        </li>
        <li>
          <Link to="/pricing">{m.common_nav_pricing()}</Link>
        </li>
        {guides.map((guide) => (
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
  const account = useAccountSource(user?.id);
  const guides = visibleGuides();
  const navCredits = account.data?.balance.available;
  const navLowCredits = navCredits !== undefined && navCredits < DEFAULT_TIER.credits;

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    if (session.isPending || session.data || !config.googleClientId) return;
    promptGoogleOneTap(config.googleClientId);
  }, [session.isPending, session.data, config.googleClientId]);

  useEffect(() => {
    if (user?.id) identify(user.id);
  }, [user?.id]);

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <img className="brand-mark" src="/logo.svg" alt="" width={32} height={32} />
            <span className="brand-word">
              SantaCam<span className="brand-accent">Generator</span>
            </span>
          </Link>
          <nav className="nav nav-pages" aria-label="Main">
            <Link to="/santa-doorbell-camera">Doorbell Cam</Link>
            <Link to="/santa-security-camera">Security Cam</Link>
            <Link to="/samples">Samples</Link>
            <Link to="/pricing" onClick={() => track('pricing_open', { ui_location: 'nav' })}>
              {m.common_nav_pricing()}
            </Link>
            <Link to="/dashboard" search={{ job: undefined }}>
              {m.common_nav_dashboard()}
            </Link>
          </nav>
          <nav className="nav nav-account" aria-label="Account">
            {import.meta.env.DEV && <LocaleToggle />}
            {!session.isPending &&
              (user ? (
                <>
                  {navCredits !== undefined && (
                    <Link
                      to={navLowCredits ? '/pricing' : '/dashboard'}
                      search={navLowCredits ? { return: '/?resume=1#generator' } : { job: undefined }}
                      aria-label={
                        navLowCredits ? `Buy more credits. ${navCredits} credits available` : undefined
                      }
                      className={navLowCredits ? 'nav-credits nav-credits-low' : 'nav-credits'}
                      onClick={() => {
                        if (navLowCredits) track('pricing_open', { ui_location: 'nav_credits' });
                      }}
                    >
                      {navCredits} credits{navLowCredits && <span className="nav-buy">&nbsp;· Buy</span>}
                    </Link>
                  )}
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
                </>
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
        </div>
      </header>
      <main className="container">
        <ViewerAccountContext.Provider value={account}>
          <Outlet />
        </ViewerAccountContext.Provider>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <div className="footer-brand">
              <Link to="/" className="brand brand-sm">
                <img className="brand-mark" src="/logo.svg" alt="" width={26} height={26} />
                <span className="brand-word">SantaCamGenerator</span>
              </Link>
              <p className="footer-tagline">
                Fictional AI Santa caught on camera clips from one photo of your room or front porch — with
                spoken children’s names, 24-hour photo auto-delete, and automatic credit returns on failed
                tasks.
              </p>
            </div>
            <div className="footer-cols">
              <nav className="footer-col" aria-label="Camera views">
                <span className="footer-col-title">Camera views</span>
                <Link to="/">Living Room Cam</Link>
                <Link to="/santa-doorbell-camera">Doorbell Camera</Link>
                <Link to="/santa-security-camera">Indoor Security Cam</Link>
                <Link to="/personalized-santa-video">Personalized Santa Video</Link>
                <Link to="/catch-santa-in-my-house">Catch Santa in My House</Link>
                <Link to="/samples">Verified Samples</Link>
              </nav>
              <nav className="footer-col" aria-label="Guides">
                <span className="footer-col-title">Guides</span>
                {guides.map((guide) => (
                  <Link key={guide.slug} to="/guides/$slug" params={{ slug: guide.slug }}>
                    {guide.title}
                  </Link>
                ))}
              </nav>
              <nav className="footer-col" aria-label="Company and policies">
                <span className="footer-col-title">Policies</span>
                <Link to="/about">{m.common_footer_about()}</Link>
                <Link to="/pricing">{m.common_nav_pricing()}</Link>
                <Link to="/privacy">{m.common_footer_privacy()}</Link>
                <Link to="/terms">{m.common_footer_terms()}</Link>
                <Link to="/refunds">{m.common_footer_refunds()}</Link>
                <Link to="/dmca">{m.common_footer_dmca()}</Link>
                <a href={`mailto:${SUPPORT_EMAIL}`}>{m.common_footer_contact()}</a>
              </nav>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              Operated by zen · Contact: <a href={`mailto:${OPERATOR_EMAIL}`}>{OPERATOR_EMAIL}</a>
            </span>
            <span>{m.common_footer_notice({ year: new Date().getFullYear(), name: site.name })}</span>
            <span>All clips are fictional AI-generated holiday videos, not real camera footage.</span>
          </div>
        </div>
      </footer>
      <SignInDialog />
    </div>
  );
}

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
        border: '1px solid #cbd5e1',
        borderRadius: 999,
        background: '#ffffff',
        color: '#141922',
        font: '600 12px/1.6 monospace',
        cursor: 'pointer',
      }}
    >
      {zh ? 'ZH' : 'EN'}
    </button>
  );
}
