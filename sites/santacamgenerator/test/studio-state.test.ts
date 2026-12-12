import { describe, expect, it } from 'vitest';
import site from '../site.config';
import {
  creditShortfall,
  editableRejection,
  formatMissingSteps,
  missingGenerateSteps,
  recommendedCreditPack,
  studioReturnPath,
} from '../src/lib/studio-state';
import { DEFAULT_TIER } from '../src/site/santa-config';

const CREDIT_PACKS = site.products.filter((product) => product.kind === 'credits');

describe('SantaStudio credit and readiness helpers', () => {
  it('only unlocks confirmed input failures and preserves uncertain submissions for idempotent retry', () => {
    for (const code of ['photo_expired', 'invalid_first_name', 'photo_already_used']) {
      expect(editableRejection(code)).toBe(true);
    }
    for (const code of [
      undefined,
      'request_conflict',
      'dispatch_pending',
      'insufficient_credits',
      'unknown',
    ]) {
      expect(editableRejection(code)).toBe(false);
    }
  });

  it('computes credit shortfall accurately without negative values', () => {
    expect(creditShortfall(0, DEFAULT_TIER.credits)).toBe(30);
    expect(creditShortfall(10, DEFAULT_TIER.credits)).toBe(20);
    expect(creditShortfall(30, DEFAULT_TIER.credits)).toBe(0);
    expect(creditShortfall(90, DEFAULT_TIER.credits)).toBe(0);
    expect(creditShortfall(-5, DEFAULT_TIER.credits)).toBe(30);
  });

  it('picks the smallest one-time pack that covers the shortfall', () => {
    expect(recommendedCreditPack(CREDIT_PACKS, 30)?.id).toBe('credits_30');
    expect(recommendedCreditPack(CREDIT_PACKS, 15)?.id).toBe('credits_30');
    expect(recommendedCreditPack(CREDIT_PACKS, 45)?.id).toBe('credits_90');
    expect(recommendedCreditPack(CREDIT_PACKS, 500)?.id).toBe('credits_300');
    expect(recommendedCreditPack([], 30)).toBeUndefined();
  });

  it('builds safe same-origin resume return paths for all generator pages', () => {
    expect(studioReturnPath('/', '/')).toBe('/?resume=1#generator');
    expect(studioReturnPath('/santa-doorbell-camera', '/')).toBe('/santa-doorbell-camera?resume=1#generator');
    expect(studioReturnPath('/personalized-santa-video?foo=1#top', '/')).toBe(
      '/personalized-santa-video?resume=1#generator',
    );
    expect(studioReturnPath('//evil.example/phish', '/')).toBe('/?resume=1#generator');
    expect(studioReturnPath('https://evil.example', '/santa-security-camera')).toBe(
      '/santa-security-camera?resume=1#generator',
    );
  });

  it('explains every missing requirement before generation is enabled', () => {
    const allMissing = missingGenerateSteps({
      hasPhoto: false,
      hasDraft: false,
      nameReady: false,
      consent: false,
    });
    expect(allMissing).toHaveLength(3);
    expect(formatMissingSteps(allMissing)).toContain('Step 2');
    expect(formatMissingSteps(allMissing)).toContain('Step 3');
    expect(formatMissingSteps(allMissing)).toContain('permission');

    const consentOnly = missingGenerateSteps({
      hasPhoto: true,
      hasDraft: false,
      nameReady: true,
      consent: false,
    });
    expect(formatMissingSteps(consentOnly)).toBe('To generate, check the permission box above.');

    expect(
      missingGenerateSteps({
        hasPhoto: false,
        hasDraft: true,
        nameReady: true,
        consent: false,
      }),
    ).toEqual([]);
  });
});
