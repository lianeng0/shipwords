import site from '../../site.config';

export const ANALYTICS_OPT_OUT_KEY = 'aieffectbox:analytics-off';
const flag = `ga-disable-${site.analytics.ga4}`;

// Runs before the Google tag: disables GA4 on non-production origins and lets operators exclude this browser without filtering a country.
export const analyticsPreferenceScript = `(()=>{const key=${JSON.stringify(ANALYTICS_OPT_OUT_KEY)};const mode=new URLSearchParams(location.search).get('analytics');let off=mode==='off';try{if(mode==='off')localStorage.setItem(key,'1');if(mode==='on')localStorage.removeItem(key);off=mode==='on'?false:off||localStorage.getItem(key)==='1'}catch{}window[${JSON.stringify(flag)}]=off||location.origin!==${JSON.stringify(site.url)}})();`;

export function analyticsDisabled() {
  return (window as unknown as Record<string, unknown>)[flag] === true;
}
