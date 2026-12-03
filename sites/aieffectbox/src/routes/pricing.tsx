import { useAccount, useCheckout } from '@shipwords/core/react/account';
import { createFileRoute, Link } from '@tanstack/react-router';
import { auth } from '~/lib/auth';
import { getAvailability } from '~/lib/availability';
import { EmailSignIn } from '~/site/email-sign-in';
import site from '../../site.config';

export const Route = createFileRoute('/pricing')({
  loader: () => getAvailability(),
  head: () => ({ meta: [{ title: 'Pricing | AIEffectBox' }] }),
  component: Pricing,
});

function Pricing() {
  const { commerce, test, checkout } = Route.useLoaderData();
  const session = auth.useSession();
  const account = useAccount();
  const payment = useCheckout();
  return (
    <section className="content">
      <h1>Pricing</h1>
      {commerce ? (
        <>
          <p>
            {test
              ? 'Local test prices.'
              : 'Buy credits once and use them across AIEffectBox. Purchased credits do not expire.'}
          </p>
          {account.data && <p>Available credits: {account.data.balance.available}</p>}
          <ul className="task-list">
            {site.products.map((product) => (
              <li className="task-card" key={product.id}>
                <strong>{product.name}</strong>
                <p>
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: product.price.currency,
                  }).format(product.price.amount / 100)}
                </p>
                {checkout && session.data?.user && (
                  <button
                    className="button"
                    type="button"
                    disabled={!!payment.pending}
                    onClick={() => void payment.checkout(product.id, '/dashboard')}
                  >
                    Buy credits
                  </button>
                )}
              </li>
            ))}
          </ul>
          {checkout && !session.isPending && !session.data && <EmailSignIn />}
          {payment.error && <p role="alert">{payment.error}</p>}
          <p>
            Failed generation returns used credits. <Link to="/refunds">About payment refunds</Link>
          </p>
        </>
      ) : (
        <p>Credit packs will be published when the first effect is ready to buy.</p>
      )}
    </section>
  );
}
