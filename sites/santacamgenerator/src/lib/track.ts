import type { SiteConfig } from '@shipwords/core/site';
import site from '../../site.config';
import { analyticsDisabled } from './analytics-preferences';

const analytics: NonNullable<SiteConfig['analytics']> = site.analytics;

type Props = Record<string, string | number | boolean>;
type Rybbit = { event(name: string, props?: Props): void; identify?(userId: string): void };

const queue: (() => void)[] = [];
let waiting = false;

function rybbit(): Rybbit | undefined {
  return (window as { rybbit?: Rybbit }).rybbit;
}

function gtag() {
  return (window as { gtag?: (command: string, name: string, props?: Props) => void }).gtag;
}

function flush() {
  const client = rybbit();
  if ((analytics.rybbit && !client) || (analytics.ga4 && !gtag())) return false;
  for (const send of queue.splice(0)) send();
  return true;
}

function later(send: () => void) {
  if (queue.length >= 100) queue.shift();
  queue.push(send);
  if (waiting || flush()) return;
  waiting = true;
  let tries = 0;
  const timer = setInterval(() => {
    if (flush() || ++tries > 30) {
      clearInterval(timer);
      waiting = false;
    }
  }, 500);
}

export function track(name: string, props?: Props) {
  if (
    typeof window === 'undefined' ||
    import.meta.env.DEV ||
    window.location.origin !== site.url ||
    analyticsDisabled() ||
    (!analytics.rybbit && !analytics.ga4)
  ) {
    return;
  }
  later(() => {
    if (analytics.rybbit) rybbit()?.event(name, props);
    if (analytics.ga4) gtag()?.('event', name, props);
  });
}

let identified: string | null = null;

/** After sign-in, links the visitor session to the user id (no email sent). */
export function identify(userId: string) {
  if (
    typeof window === 'undefined' ||
    import.meta.env.DEV ||
    window.location.origin !== site.url ||
    analyticsDisabled() ||
    !analytics.rybbit ||
    identified === userId
  ) {
    return;
  }
  identified = userId;
  later(() => rybbit()?.identify?.(userId));
}

// Keep identifiers local. A refresh or another poll must not count the same result twice.
const seenOutcomes = new Set<string>();

export function trackOutcome(name: 'result_ready' | 'payment_confirmed', id: string, props?: Props) {
  if (typeof window === 'undefined' || analyticsDisabled()) return;
  const key = `santacamgenerator:${name}:${id}`;
  if (seenOutcomes.has(key)) return;
  seenOutcomes.add(key);
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    // In-memory deduplication still works when storage is restricted.
  }
  track(name, props);
}
