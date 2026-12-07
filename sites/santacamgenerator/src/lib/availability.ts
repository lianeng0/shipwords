import { createServerFn } from '@tanstack/react-start';

export const getAvailability = createServerFn({ method: 'GET' }).handler(async () => {
  const { bindings, checkoutEnabled } = await import('~/core.server');
  const { commerceEnabled, localTest } = await import('~/site/submissions.server');
  return { commerce: commerceEnabled(bindings), test: localTest(bindings), checkout: checkoutEnabled() };
});
