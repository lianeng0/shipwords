import { safeRelativePath } from '@shipwords/core/http';
import { useCheckout } from '@shipwords/core/react/account';
import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { authClient } from '~/lib/auth';
import { getAvailability } from '~/lib/availability';
import { useViewerAccount } from '~/lib/studio-state';
import { track } from '~/lib/track';
import { Breadcrumbs, FaqSection } from '~/site/product-facts';
import { DEFAULT_TIER } from '~/site/santa-config';
import {
  breadcrumbJsonLd,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  offersJsonLd,
  perClipEstimate,
  REMAKE_FAQ,
  siteHead,
  siteIsLive,
} from '~/site/seo';
import { openSignIn } from '~/site/sign-in';
import site from '../../site.config';

const root = getRouteApi('__root__');

const PRICING_FAQ = [
  REMAKE_FAQ,
  {
    question: 'Do SantaCamGenerator credits expire?',
    answer: 'No. Credit packs are one-time purchases with no subscription and never expire.',
  },
  {
    question: 'What happens if a Santa Cam generation fails?',
    answer:
      'Credits spent on a task that ends in technical failure are returned automatically to your SantaCamGenerator balance.',
  },
  {
    question: 'Can I request a payment refund on an unused credit pack?',
    answer:
      'Yes. Fully unused credit packs are eligible for a refund to your original payment method within 14 days of purchase. See our refund policy for details.',
  },
  {
    question: 'Can I use one credit pack across Living Room, Doorbell, and Security Camera presets?',
    answer:
      'Yes. Credits belong to your SantaCamGenerator account and work on every camera preset on the site.',
  },
] as const;

const DEFAULT_RETURN_PATH = '/?resume=1#generator';

export const Route = createFileRoute('/pricing')({
  validateSearch: (search: Record<string, unknown>): { return?: string } =>
    typeof search.return === 'string' ? { return: safeRelativePath(search.return, DEFAULT_RETURN_PATH) } : {},
  loader: () => getAvailability(),
  head: ({ loaderData }) =>
    siteHead({
      title: `Pricing & One-Time Credit Packs | ${site.name}`,
      description: `One-time credit packs for SantaCamGenerator AI Santa Cam videos: ${formatPackSummary()}. No subscription, credits never expire, failed renders refund credits automatically.`,
      path: '/pricing',
      noindex: !siteIsLive,
      jsonLd: [
        breadcrumbJsonLd([
          { name: site.name, path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ]),
        ...(siteIsLive
          ? [
              {
                '@type': 'OfferCatalog',
                name: `${site.name} Credit Packs`,
                url: `${site.url}/pricing`,
                itemListElement: offersJsonLd(!!loaderData?.checkout),
              },
              faqJsonLd(PRICING_FAQ),
            ]
          : []),
      ],
    }),
  component: PricingPage,
});

function PricingPage() {
  const { commerce, test, checkout } = Route.useLoaderData();
  const returnTo = safeRelativePath(Route.useSearch().return, DEFAULT_RETURN_PATH);
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const viewer = session.data?.user;
  const account = useViewerAccount(viewer?.id);
  const payment = useCheckout();
  const baseCredits = DEFAULT_TIER.credits;

  function buy(productId: string) {
    const start = () => {
      track('checkout_start', { productId, ui_location: 'pricing' });
      void payment.checkout(productId, returnTo);
    };
    if (viewer) start();
    else openSignIn(start, 'pricing_plan');
  }

  return (
    <div className="stack">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ]}
      />
      <header className="hero-head">
        <p className="kicker">One-time credit packs</p>
        <h1>Simple, transparent pricing</h1>
        <p className="lead">
          {test
            ? 'Local test prices enabled for development verification.'
            : `Every ${DEFAULT_TIER.seconds}-second spoken Santa Cam clip uses ${baseCredits} credits. No subscriptions — buy once and use across Living Room, Doorbell, and Security Camera presets.`}
        </p>
      </header>

      {account.data && (
        <div className="account-bar">
          <div className="account-bar-info">
            <span className="muted">Signed in</span>
            <span
              className={
                account.data.balance.available < baseCredits
                  ? 'balance-pill balance-pill-low'
                  : 'balance-pill'
              }
            >
              Available credits: {account.data.balance.available}
            </span>
          </div>
          <div className="studio-actions" style={{ marginTop: 0 }}>
            {account.data.balance.available >= baseCredits && (
              <Link to="/" hash="generator" className="button">
                Generate video
              </Link>
            )}
            <Link to="/dashboard" search={{ job: undefined }} className="button button-secondary">
              Open dashboard
            </Link>
          </div>
        </div>
      )}

      {commerce ? (
        <>
          <ul className="plans">
            {site.products.map((product, index) => {
              const isPopular = index === 1;
              const clips = Math.floor(product.credits / baseCredits);
              return (
                <li className={isPopular ? 'plan-card plan-featured' : 'plan-card'} key={product.id}>
                  {isPopular && <span className="plan-badge">Most popular</span>}
                  <div className="plan-name">{product.name}</div>
                  <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                  <p className="plan-meta mono">
                    {clips} {clips === 1 ? 'Santa clip' : 'Santa clips'} ·{' '}
                    {perClipEstimate(baseCredits, product)}
                  </p>
                  <p className="plan-meta">8s MP4 · English voice · No watermark</p>
                  <p className="plan-meta">
                    Santa says 1–3 names. Failed renders return credits automatically.
                  </p>
                  {clips > 1 && (
                    <p className="plan-meta">
                      <strong>1 free remake</strong> via support for pronunciation or quality issues
                    </p>
                  )}
                  <div className="plan-actions">
                    {checkout && (
                      <button
                        className={isPopular ? 'button' : 'button button-secondary'}
                        type="button"
                        disabled={!!payment.pending}
                        onClick={() => buy(product.id)}
                      >
                        {payment.pending === product.id ? 'Redirecting to Stripe…' : 'Buy credits'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {!checkout && (
            <p className="notice-box">
              New credit purchases are paused. You can still use existing credits or preview your photo and
              greeting text free in the <Link to="/">Santa Cam viewfinder</Link>.
            </p>
          )}
          {checkout && !session.isPending && !viewer && (
            <p className="notice-box">
              Choose any pack above to continue — you’ll sign in with Google or email first and go straight to
              Stripe checkout.
            </p>
          )}
          {payment.error && (
            <p className="error" role="alert">
              {payment.error}
            </p>
          )}
        </>
      ) : (
        <section className="panel">
          <p className="kicker">Preview</p>
          <h2>Planned one-time credit packs</h2>
          <p>
            Planned one-time packs are {formatPackSummary()} ({baseCredits} credits per clip).
          </p>
          <p>
            <Link to="/" className="button">
              Back to Santa Cam Generator
            </Link>
          </p>
        </section>
      )}

      <div className="before-pay">
        <ul className="plan-trust">
          {checkout && <li>One-time Stripe checkout, no recurring subscription</li>}
          <li>Failed generation returns used credits automatically</li>
          <li>14-day refund eligibility on unused credit packs</li>
        </ul>
        <p className="plan-fine">
          Credit returns go back to your balance; payment refunds return to your original payment method.{' '}
          <Link to="/refunds">Read refund policy</Link>
        </p>
      </div>

      <FaqSection title="Pricing & credit questions" items={PRICING_FAQ} />
    </div>
  );
}
