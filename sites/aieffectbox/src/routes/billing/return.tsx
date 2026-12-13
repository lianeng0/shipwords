import { safeRelativePath } from '@shipwords/core/http';
import { waitForOrder } from '@shipwords/core/react/account';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { track } from '~/lib/track';
import { effects } from '~/site/effect-draft';
import { siteHead } from '~/site/seo';
import { useBalance, useViewer } from '~/site/studio';

export const Route = createFileRoute('/billing/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order : '',
    next: safeRelativePath(search.next, '/dashboard'),
  }),
  head: () =>
    siteHead({
      title: 'Payment | AIEffectBox',
      description: 'Confirming your credit pack purchase on AIEffectBox.',
      path: '/billing/return',
      noindex: true,
    }),
  component: PaymentReturn,
});

function PaymentReturn() {
  const { order, next } = Route.useSearch();
  const viewer = useViewer();
  const effect = effects.find((item) => item.launched && next === '/effects/' + item.slug);
  const [status, setStatus] = useState<'checking' | 'paid' | 'pending'>(order ? 'checking' : 'pending');
  const { balance } = useBalance(status === 'paid' ? viewer.data?.user.id : undefined);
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
    <section className="content">
      <div className="sheet legal">
        <p className="kicker">Billing</p>
        <h1>Payment</h1>
        <p role="status">
          {status === 'paid'
            ? 'Your credits are available.'
            : status === 'checking'
              ? 'Checking your payment…'
              : 'Payment confirmation is pending. Check your balance shortly.'}
        </p>
        {balance !== undefined && <p>Available balance · {balance} credits</p>}
        <p>
          <a href={next} className="button">
            {effect
              ? 'Back to ' + effect.name
              : next === '/dashboard'
                ? 'Open dashboard'
                : 'Continue to AIEffectBox'}
          </a>
        </p>
      </div>
    </section>
  );
}
