import { createServerFn } from '@tanstack/react-start';

export const getAvailability = createServerFn({ method: 'GET' }).handler(async () => {
  const { bindings, checkoutEnabled } = await import('~/core.server');
  const { commerceEnabled, localTest } = await import('~/site/submissions.server');
  const { disabledEffects } = await import('~/site/cast.server');
  const disabled = await disabledEffects(bindings);
  return {
    disabled,
    fullPricePaused: disabled.includes('he-wanna-pay-full-price'),
    commerce: commerceEnabled(bindings),
    test: localTest(bindings),
    checkout: checkoutEnabled(),
  };
});
