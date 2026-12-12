import { safeRelativePath } from '@shipwords/core/http';
import { waitForOrder } from '@shipwords/core/react/account';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { notifyAccountRefresh } from '~/lib/studio-state';
import { trackOutcome } from '~/lib/track';
import { siteHead } from '~/site/seo';
import site from '../../../site.config';

const DEFAULT_NEXT_PATH = '/?resume=1#generator';

export const Route = createFileRoute('/billing/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order.trim() : '',
    next: safeRelativePath(search.next, DEFAULT_NEXT_PATH),
  }),
  head: () =>
    siteHead({
      title: `Payment | ${site.name}`,
      description: `Confirming your credit pack purchase on ${site.name}.`,
      path: '/billing/return',
      noindex: true,
    }),
  component: PaymentReturn,
});

function PaymentReturn() {
  const { order, next } = Route.useSearch();
  return <OrderStatus key={order} order={order} next={next} />;
}

function OrderStatus({ order, next }: { order: string; next: string }) {
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending'>(order ? 'checking' : 'pending');
  useEffect(() => {
    if (!order || status !== 'checking') return;
    let current = true;
    void waitForOrder(order)
      .catch(() => 'pending' as const)
      .then((value) => {
        if (current) {
          setStatus(value);
          if (value === 'paid') {
            notifyAccountRefresh();
            trackOutcome('payment_confirmed', order);
          }
        }
      });
    return () => {
      current = false;
    };
  }, [order, status]);

  const returningToDashboard = next.startsWith('/dashboard');

  return (
    <div className="narrow">
      <div className="panel article">
        <p className="kicker">Billing</p>
        <h1>
          {!order
            ? 'Order reference missing'
            : status === 'paid'
              ? 'Credits added to your account'
              : status === 'checking'
                ? 'Confirming your payment…'
                : 'Payment confirmation pending'}
        </h1>
        <p className={status === 'paid' ? 'notice-box notice-success' : 'notice-box'} role="status">
          {!order
            ? 'We can’t identify a payment from this link. Check your balance and recent payments on the dashboard before buying more credits.'
            : status === 'paid'
              ? 'Your credits are ready to use right away. Return to the studio to generate your Santa Cam video.'
              : status === 'checking'
                ? 'Checking payment status with Stripe… this usually takes a couple of seconds.'
                : 'Your payment is still syncing. Check the status again before making another purchase.'}
        </p>
        <div className="studio-actions" style={{ marginTop: '1.25rem' }}>
          {order && status === 'pending' && (
            <button
              type="button"
              className="button button-lg"
              onClick={() => {
                setStatus('checking');
              }}
            >
              Check again
            </button>
          )}
          <a
            href={next}
            className={
              status === 'paid' || (!order && returningToDashboard)
                ? 'button button-lg'
                : 'button button-secondary'
            }
          >
            {returningToDashboard ? 'Open Dashboard →' : 'Return to Santa Cam Generator →'}
          </a>
          {!returningToDashboard && (
            <Link
              to="/dashboard"
              search={{ job: undefined }}
              className={order ? 'button button-secondary' : 'button button-lg'}
            >
              Open Dashboard
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
