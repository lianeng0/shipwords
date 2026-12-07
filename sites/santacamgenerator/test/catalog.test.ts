import { describe, expect, it } from 'vitest';
import models from '../src/models.server';
import { validateSantaCatalog } from '../src/site/catalog.server';
import { SANTA_SAMPLES, SANTA_SCENES, SANTA_TIERS } from '../src/site/santa-config';

describe('SantaCamGenerator catalog validation', () => {
  it('accepts the live camera scenes, MiniMax H3 tier, and verified samples', () => {
    expect(() => validateSantaCatalog(SANTA_SCENES, SANTA_TIERS, SANTA_SAMPLES, models)).not.toThrow();
  });

  it('rejects duplicate scenes, mismatched tier credits, or fewer than three verified samples', () => {
    expect(() =>
      validateSantaCatalog([SANTA_SCENES[0]!, SANTA_SCENES[0]!], SANTA_TIERS, SANTA_SAMPLES, models),
    ).toThrow('duplicate scene id');

    const badTier = [{ ...SANTA_TIERS[0]!, credits: 999 }];
    expect(() => validateSantaCatalog(SANTA_SCENES, badTier, SANTA_SAMPLES, models)).toThrow(
      'matching native-audio MiniMax H3 video model',
    );

    expect(() => validateSantaCatalog(SANTA_SCENES, SANTA_TIERS, SANTA_SAMPLES.slice(0, 2), models)).toThrow(
      'three distinct verified samples',
    );
  });
});
