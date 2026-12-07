import type { SiteConfig } from '@shipwords/core/site';
import site from '../../site.config';

export const ANALYTICS_OPT_OUT_KEY = 'santacamgenerator:analytics-off';
const analytics: NonNullable<SiteConfig['analytics']> = site.analytics ?? {};
const flag = analytics.ga4 ? `ga-disable-${analytics.ga4}` : 'santacamgenerator-analytics-disabled';

// Runs before any analytics tag: disables tracking on non-production origins and lets operators exclude this browser.
export const analyticsPreferenceScript = `(()=>{const key=${JSON.stringify(ANALYTICS_OPT_OUT_KEY)};const mode=new URLSearchParams(location.search).get('analytics');let off=mode==='off';try{if(mode==='off')localStorage.setItem(key,'1');if(mode==='on')localStorage.removeItem(key);off=mode==='on'?false:off||localStorage.getItem(key)==='1'}catch{}window[${JSON.stringify(flag)}]=off||location.origin!==${JSON.stringify(site.url)}})();`;

export function analyticsDisabled() {
  return (window as unknown as Record<string, unknown>)[flag] === true;
}
