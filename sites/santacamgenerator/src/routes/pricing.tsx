import { safeRelativePath } from '@shipwords/core/http';
import { useAccount, useCheckout } from '@shipwords/core/react/account';
import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router';
import { authClient } from '~/lib/auth';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { EmailSignIn } from '~/site/email-sign-in';
import { Breadcrumbs, FaqSection } from '~/site/product-facts';
import { DEFAULT_TIER } from '~/site/santa-config';
import {
  breadcrumbJsonLd,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  offersJsonLd,
  perClipEstimate,
  siteHead,
  siteIsLive,
} from '~/site/seo';
import site from '../../site.config';

const root = getRouteApi('__root__');

const PRICING_FAQ = [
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

export const Route = createFileRoute('/pricing')({
  validateSearch: (search: Record<string, unknown>): { return?: string } =>
    typeof search.return === 'string' ? { return: safeRelativePath(search.return, '/dashboard') } : {},
  loader: () => getAvailability(),
  head: () =>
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
                itemListElement: offersJsonLd(`${site.url}/pricing`),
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
  const returnTo = safeRelativePath(Route.useSearch().return, '/dashboard');
  const auth = authClient(root.useLoaderData().googleClientId);
  const session = auth.useSession();
  const account = useAccount();
  const payment = useCheckout();
  const baseCredits = DEFAULT_TIER.credits;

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
            <span className="balance-pill">Available credits: {account.data.balance.available}</span>
          </div>
          <Link to="/dashboard" search={{ job: undefined }} className="button button-secondary">
            Open dashboard
          </Link>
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
                  <p className="plan-meta">One-time purchase · Never expires</p>
                  <div className="plan-actions">
                    {checkout && session.data?.user && (
                      <button
                        className={isPopular ? 'button' : 'button button-secondary'}
                        type="button"
                        disabled={!!payment.pending}
                        onClick={() => {
                          track('checkout_start', { productId: product.id });
                          void payment.checkout(product.id, returnTo);
                        }}
                      >
                        {payment.pending === product.id ? 'Redirecting…' : 'Buy credits'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {!checkout && (
            <p className="notice-box">
              Online checkout is opening shortly. In the meantime, you can test your room photo and spoken
              greeting line free in the <Link to="/">Santa Cam viewfinder</Link>.
            </p>
          )}
          {checkout && !session.isPending && !session.data && (
            <section className="panel narrow-panel">
              <p className="kicker">Account required</p>
              <h2>Sign in to purchase a credit pack</h2>
              <EmailSignIn />
            </section>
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
          <li>One-time Stripe checkout, no recurring subscription</li>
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
