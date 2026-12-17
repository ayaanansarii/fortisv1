import { describe, expect, it } from 'vitest';
import { analyzeSecret, classifyStrength } from '../../src/core/analysis/analyzer.js';
import {
  calculateObservedPasswordEntropy,
  calculatePassphraseEntropy,
  calculatePasswordEntropy
} from '../../src/core/entropy/calculator.js';

describe('core/entropy and core/analysis', () => {
  it('calculates exact and unconstrained password entropy accurately', () => {
    const categories = [
      { key: 'uppercase', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
      { key: 'lowercase', chars: 'abcdefghijklmnopqrstuvwxyz' },
      { key: 'numbers', chars: '0123456789' },
      { key: 'special', chars: '!@#$%^&*()-_=+' }
    ];
    const result = calculatePasswordEntropy(16, categories);
    expect(result.poolSize).toBe(76);
    expect(result.unconstrainedBits).toBeCloseTo(16 * Math.log2(76), 1);
    expect(result.exactBits).toBeLessThanOrEqual(result.unconstrainedBits);
    expect(result.exactBits).toBeGreaterThan(95);
  });

  it('returns 0 entropy for invalid or impossible password entropy inputs', () => {
    expect(calculatePasswordEntropy(0, [])).toEqual({
      poolSize: 0,
      unconstrainedBits: 0,
      exactBits: 0,
      bits: 0
    });
    expect(calculatePasswordEntropy(2, [{ key: 'a', chars: 'ab' }, { key: 'b', chars: 'cd' }, { key: 'c', chars: 'ef' }]).bits).toBe(0);
    expect(calculateObservedPasswordEntropy('')).toEqual({ poolSize: 0, bits: 0 });
  });

  it('calculates passphrase entropy accurately without inflating for deterministic capitalization', () => {
    const base = calculatePassphraseEntropy({
      wordCount: 6,
      wordlistSize: 7776,
      includeNumber: false,
      includeSymbol: false
    });
    expect(base.bitsPerWord).toBeCloseTo(Math.log2(7776), 2);
    expect(base.wordEntropyBits).toBeCloseTo(6 * Math.log2(7776), 1);
    expect(base.bonusEntropyBits).toBe(0);

    const withBonus = calculatePassphraseEntropy({
      wordCount: 6,
      wordlistSize: 7776,
      includeNumber: true,
      numberPoolSize: 100,
      includeSymbol: true,
      symbolPoolSize: 11
    });
    expect(withBonus.bonusEntropyBits).toBeCloseTo(Math.log2(100) + Math.log2(11), 1);
    expect(withBonus.bits).toBeGreaterThan(base.bits);
  });

  it('flags weak patterns and recommends >= 15 characters for single-factor passwords', () => {
    const shortAnalysis = analyzeSecret('Ab1!xy9@zQ2#');
    expect(shortAnalysis.recommendations.some((r) => r.includes('15 characters'))).toBe(true);

    const weakPattern = analyzeSecret('abcd1234aaaa');
    expect(weakPattern.warnings.length).toBeGreaterThanOrEqual(2);
    expect(['very-weak', 'weak']).toContain(weakPattern.strength.level);

    expect(classifyStrength(0, 0).level).toBe('none');
  });
});
