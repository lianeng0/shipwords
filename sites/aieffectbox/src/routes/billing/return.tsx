import { safeRelativePath } from '@shipwords/core/http';
import { waitForOrder } from '@shipwords/core/react/account';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/billing/return')({
  validateSearch: (search: Record<string, unknown>) => ({
    order: typeof search.order === 'string' ? search.order : '',
    next: safeRelativePath(search.next, '/dashboard'),
  }),
  head: () => ({ meta: [{ title: 'Payment | AIEffectBox' }, { name: 'robots', content: 'noindex' }] }),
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
        if (current) setStatus(value);
      });
    return () => {
      current = false;
    };
  }, [order]);
  return (
    <section className="content">
      <h1>Payment</h1>
      <p role="status">
        {status === 'paid'
          ? 'Your credits are available.'
          : status === 'checking'
            ? 'Checking your payment…'
            : 'Payment confirmation is pending. Check your balance shortly.'}
      </p>
      <a href={next}>Continue to AIEffectBox</a>
    </section>
  );
}
