import { safeRelativePath } from '@shipwords/core/http';
import { useCheckout } from '@shipwords/core/react/account';
import { createFileRoute, Link } from '@tanstack/react-router';
import { getAvailability } from '~/lib/availability';
import { track } from '~/lib/track';
import { effectCardTitle, effects, launchEffect } from '~/site/effect-draft';
import { EmailSignIn } from '~/site/email-sign-in';
import { PackExamples } from '~/site/pack-examples';
import { Breadcrumbs, FaqSection } from '~/site/product-facts';
import {
  breadcrumbJsonLd,
  faqJsonLd,
  formatMoney,
  formatPackSummary,
  offersJsonLd,
  perClipRange,
  siteHead,
  siteIsLive,
} from '~/site/seo';
import { openSignIn } from '~/site/sign-in';
import { useBalance, useViewer } from '~/site/studio';
import site from '../../site.config';

const PRICING_FAQ = [
  {
    question: 'Do AIEffectBox credits expire?',
    answer: 'No. Purchased credit packs are one-time purchases and do not expire.',
  },
  {
    question: 'What happens if a video generation fails?',
    answer:
      'Credits spent on a task that ends in failure are returned automatically to your AIEffectBox credit balance.',
  },
  {
    question: 'Can I request a refund on an unused credit pack?',
    answer:
      'Yes. Fully unused credit packs are eligible for a payment refund within 14 days of purchase. See our refund policy for details.',
  },
  {
    question: 'Can I use my credits across multiple effects?',
    answer:
      'Yes. Credits belong to your AIEffectBox account and work across any published effect on the site.',
  },
] as const;

export const Route = createFileRoute('/pricing')({
  validateSearch: (search: Record<string, unknown>): { return?: string } =>
    typeof search.return === 'string' ? { return: safeRelativePath(search.return, '/dashboard') } : {},
  loader: () => getAvailability(),
  head: () =>
    siteHead({
      title: 'Pricing & Credit Packs | AIEffectBox',
      description: `One-time credit packs for AIEffectBox photo-to-video effects: ${formatPackSummary()}. No subscription; purchased credits never expire; failed tasks return credits automatically.`,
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
                name: 'AIEffectBox Credit Packs',
                url: `${site.url}/pricing`,
                itemListElement: offersJsonLd(`${site.url}/pricing`),
              },
              faqJsonLd(PRICING_FAQ),
            ]
          : []),
      ],
    }),
  component: Pricing,
});

function Pricing() {
  const { commerce, test, checkout, disabled } = Route.useLoaderData();
  const liveEffects = effects.filter((effect) => effect.launched && !disabled.includes(effect.slug));
  const tierGroups = [...new Set(liveEffects.map((e) => e.tiers[0]?.credits).filter((c): c is number => !!c))]
    .sort((a, b) => a - b)
    .map((credits) => {
      const names = liveEffects.filter((e) => e.tiers[0]?.credits === credits).map(effectCardTitle);
      return `${credits} credits (${perClipRange(credits)}) for ${names.join(', ')}`;
    });
  const returnTo = safeRelativePath(Route.useSearch().return, '/dashboard');
  const session = useViewer();
  const { balance } = useBalance(session.data?.user.id);
  const payment = useCheckout();

  return (
    <div className="content">
      <Breadcrumbs
        items={[
          { name: site.name, path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ]}
      />
      <header className="effect-header">
        <p className="kicker">Credit packs</p>
        <h1>Simple one-time pricing</h1>
        <p className="lead">
          {test
            ? 'Local test prices enabled for development verification.'
            : 'Buy credits once and use them across AIEffectBox. No subscription, and purchased credits never expire.'}
        </p>
      </header>

      <div className="direct-answer direct-answer-dark">
        <strong>Pricing at a glance</strong>
        <p>
          One-time credit packs are {formatPackSummary()} with no subscription and no expiration.
          {tierGroups.length > 0 ? ` Current live rates: ${tierGroups.join('; ')}.` : ''} Failed generations
          return credits automatically.
        </p>
      </div>

      {balance !== undefined && (
        <div className="account-bar">
          <div className="account-bar-info">
            <span className="muted">Signed in</span>
            <span className="balance-pill">Available credits: {balance}</span>
          </div>
          <Link to="/dashboard" search={{ job: undefined }} className="button button-secondary">
            Open dashboard
          </Link>
        </div>
      )}

      {returnTo.startsWith('/effects/') && (
        <p>
          <a href={returnTo}>← Back to your video</a>
        </p>
      )}
      {commerce ? (
        <>
          {!checkout && (
            <p role="status">Credit purchases are temporarily unavailable. Please try again later.</p>
          )}
          <ul className="plans">
            {site.products.map((product, index) => {
              const isPopular = index === 1;
              const baseUnit = site.products[0]!.price.amount / site.products[0]!.credits;
              const savingsPct = Math.round((1 - product.price.amount / product.credits / baseUnit) * 100);
              return (
                <li className={isPopular ? 'plan-card plan-featured' : 'plan-card'} key={product.id}>
                  {isPopular ? (
                    <span className="plan-badge">Most popular · Save {savingsPct}%</span>
                  ) : savingsPct > 0 ? (
                    <span className="plan-badge plan-badge-subtle">Best value · Save {savingsPct}%</span>
                  ) : null}
                  <div className="plan-name">{product.name}</div>
                  <p className="plan-price">{formatMoney(product.price.amount, product.price.currency)}</p>
                  <PackExamples product={product} catalog={liveEffects} />
                  <p className="plan-meta">One-time purchase · Never expires</p>
                  <div className="plan-actions">
                    {checkout && (
                      <button
                        className={isPopular ? 'button' : 'button button-secondary'}
                        type="button"
                        disabled={session.isPending || !!payment.pending}
                        onClick={() => {
                          const start = () => {
                            track('checkout_start', { productId: product.id });
                            void payment.checkout(product.id, returnTo);
                          };
                          if (session.data?.user) start();
                          else openSignIn(start, 'pricing');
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
          {checkout && !session.isPending && !session.data && (
            <div className="band">
              <h2>Sign in to purchase credits</h2>
              <EmailSignIn />
            </div>
          )}
          {payment.error && (
            <p className="error" role="alert">
              {payment.error}
            </p>
          )}
        </>
      ) : (
        <section className="sheet">
          <p className="kicker">Coming soon</p>
          <h2>Planned credit packs</h2>
          <p>
            Checkout opens as soon as our first effect is verified and published. Planned one-time packs are{' '}
            {formatPackSummary()}.
          </p>
          <p>
            <Link to="/effects/$slug" params={{ slug: launchEffect.slug }} className="button">
              Preview {launchEffect.name}
            </Link>
          </p>
        </section>
      )}

      <div className="before-pay">
        <ul className="plan-trust">
          <li>One-time payment via Stripe, no auto-renewal</li>
          <li>Failed generation returns used credits automatically</li>
          <li>14-day refund eligibility on unused credit packs</li>
        </ul>
        <p className="plan-fine">
          Credit returns go back to your balance; payment refunds return to your original payment method.{' '}
          <Link to="/refunds">About payment refunds</Link>
        </p>
      </div>

      <FaqSection title="Pricing & credit questions" items={PRICING_FAQ} />
    </div>
  );
}
