import { safeRelativePath } from '@shipwords/core/http';
import { waitForOrder } from '@shipwords/core/react/account';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { track } from '~/lib/track';
import { siteHead } from '~/site/seo';
import site from '../../../site.config';

export const Route = createFileRoute('/billing/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order : '',
    next: safeRelativePath(search.next, '/dashboard'),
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
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending'>(order ? 'checking' : 'pending');
  useEffect(() => {
    if (!order) return;
    let current = true;
    void waitForOrder(order)
      .catch(() => 'pending' as const)
      .then((value) => {
        if (current) {
          setStatus(value);
          if (value === 'paid') track('payment_confirmed');
        }
      });
    return () => {
      current = false;
    };
  }, [order]);

  return (
    <div className="narrow">
      <div className="panel article">
        <p className="kicker">Billing</p>
        <h1>Payment</h1>
        <p role="status">
          {status === 'paid'
            ? 'Your credits are ready to use.'
            : status === 'checking'
              ? 'Confirming your payment…'
              : 'Payment confirmation is still pending. Check your balance shortly.'}
        </p>
        <p>
          <a href={next} className="button">
            Continue to {site.name}
          </a>
        </p>
      </div>
    </div>
  );
}
