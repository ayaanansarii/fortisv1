import { describe, expect, it } from 'vitest';
import { PASSWORD_LIMITS } from '../../src/config/constants.js';
import { CryptoUnavailableError } from '../../src/core/crypto/random.js';
import {
  AMBIGUOUS_CHARS,
  CHARSETS,
  VISUALLY_CONFUSING_SYMBOLS,
  buildCharacterPools
} from '../../src/core/password/charsets.js';
import { generatePassword, satisfiesRequiredCategories } from '../../src/core/password/generator.js';

function createDeterministicCrypto(indices) {
  let pos = 0;
  return {
    getRandomValues(typedArray) {
      for (let i = 0; i < typedArray.length; i += 1) {
        typedArray[i] = indices[pos % indices.length];
        pos += 1;
      }
      return typedArray;
    }
  };
}

describe('core/password/generator', () => {
  it('generates default 16-character passwords with all 4 categories included', () => {
    const result = generatePassword();
    expect(result.length).toBe(PASSWORD_LIMITS.DEFAULT_LENGTH);
    expect(result.password).toHaveLength(16);
    expect(result.enabledCategories).toEqual(['uppercase', 'lowercase', 'numbers', 'special']);
    expect(result.belowRecommendedSingleFactorLength).toBe(false);
    expect(/[A-Z]/.test(result.password)).toBe(true);
    expect(/[a-z]/.test(result.password)).toBe(true);
    expect(/[0-9]/.test(result.password)).toBe(true);
    expect(/[^A-Za-z0-9]/.test(result.password)).toBe(true);
  });

  it('supports minimum (8) and maximum (20) lengths and flags < 15 single-factor advisory', () => {
    const minRes = generatePassword({ length: 8 });
    expect(minRes.password).toHaveLength(8);
    expect(minRes.belowRecommendedSingleFactorLength).toBe(true);

    const fourteenRes = generatePassword({ length: 14 });
    expect(fourteenRes.belowRecommendedSingleFactorLength).toBe(true);

    const fifteenRes = generatePassword({ length: 15 });
    expect(fifteenRes.belowRecommendedSingleFactorLength).toBe(false);

    const maxRes = generatePassword({ length: 20 });
    expect(maxRes.password).toHaveLength(20);
    expect(maxRes.belowRecommendedSingleFactorLength).toBe(false);
  });

  it('guarantees category inclusion across every valid character category combination (all 15)', () => {
    const keys = ['uppercase', 'lowercase', 'numbers', 'special'];

    for (let mask = 1; mask < 16; mask += 1) {
      const options = { length: 12 };
      for (let i = 0; i < keys.length; i += 1) {
        options[keys[i]] = (mask & (1 << i)) !== 0;
      }

      const result = generatePassword(options);
      const { categories } = buildCharacterPools(options);
      expect(result.password).toHaveLength(12);
      expect(satisfiesRequiredCategories(result.password, categories)).toBe(true);

      // Verify no characters outside enabled categories appear
      const allowedSet = new Set(categories.flatMap((c) => [...c.chars]));
      for (const ch of result.password) {
        expect(allowedSet.has(ch)).toBe(true);
      }
    }
  });

  it('excludes ambiguous characters and visually confusing symbols when requested', () => {
    for (let i = 0; i < 15; i += 1) {
      const ambiguousFiltered = generatePassword({
        length: 20,
        excludeAmbiguous: true
      });
      for (const ch of AMBIGUOUS_CHARS) {
        expect(ambiguousFiltered.password.includes(ch)).toBe(false);
      }

      const confusingFiltered = generatePassword({
        length: 20,
        excludeConfusingSymbols: true
      });
      for (const ch of VISUALLY_CONFUSING_SYMBOLS) {
        expect(confusingFiltered.password.includes(ch)).toBe(false);
      }

      const bothFiltered = generatePassword({
        length: 20,
        excludeAmbiguous: true,
        excludeConfusingSymbols: true
      });
      for (const ch of AMBIGUOUS_CHARS + VISUALLY_CONFUSING_SYMBOLS) {
        expect(bothFiltered.password.includes(ch)).toBe(false);
      }
    }
  });

  it('rejects candidates missing a required category and retries cleanly (deterministic)', () => {
    // Combined pool order: uppercase (0..25), lowercase (26..51), numbers (52..61), special (62..)
    // First 8 indices all pick 'A' (index 0) -> candidate "AAAAAAAA" lacks lowercase, numbers, special -> rejected.
    // Next 8 indices pick 'A' (0), 'a' (26), '0' (52), '!' (62), and four 'A's -> accepted on attempt 2.
    const sequence = [
      0, 0, 0, 0, 0, 0, 0, 0,
      0, 26, 52, 62, 0, 0, 0, 0
    ];
    const mockCrypto = createDeterministicCrypto(sequence);

    const result = generatePassword({ length: 8 }, mockCrypto);
    expect(result.attempts).toBe(2);
    expect(result.password).toBe(`${CHARSETS.uppercase[0]}${CHARSETS.lowercase[0]}${CHARSETS.numbers[0]}${CHARSETS.special[0]}AAAA`);
  });

  it('throws CryptoUnavailableError when Web Crypto is unavailable', () => {
    expect(() => generatePassword({ length: 16 }, null)).toThrow(CryptoUnavailableError);
  });
});
