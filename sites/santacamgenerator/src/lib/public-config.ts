import { createServerFn } from '@tanstack/react-start';
import site from '../../site.config';

// Public config the browser needs (reCAPTCHA site key, Google client ID). Values come from wrangler vars or .dev.vars, not baked into the build.
export const getPublicConfig = createServerFn({ method: 'GET' }).handler(async () => {
  const { bindings } = await import('~/core.server');
  return {
    analyticsEnabled: (bindings.APP_URL ?? site.url).replace(/\/$/, '') === site.url,
    recaptchaSiteKey: bindings.RECAPTCHA_SITE_KEY || null,
    googleClientId: bindings.GOOGLE_CLIENT_ID || null,
  };
});
