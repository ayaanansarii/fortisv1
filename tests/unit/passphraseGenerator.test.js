import { describe, expect, it } from 'vitest';
import { PASSPHRASE_LIMITS } from '../../src/config/constants.js';
import { CryptoUnavailableError } from '../../src/core/crypto/random.js';
import { PASSPHRASE_SYMBOLS, generatePassphrase } from '../../src/core/passphrase/generator.js';
import { EFF_LONG_WORDLIST, WORDLIST_METADATA } from '../../src/core/passphrase/wordlist.js';

describe('core/passphrase/generator', () => {
  it('bundles the full 7,776-word EFF Large Wordlist with metadata', () => {
    expect(EFF_LONG_WORDLIST).toHaveLength(7776);
    expect(WORDLIST_METADATA.wordCount).toBe(7776);
    expect(WORDLIST_METADATA.license).toMatch(/CC BY 3\.0/i);
  });

  it('defaults to 6 words separated by hyphen and allows exceeding 20 characters', () => {
    const result = generatePassphrase();
    expect(result.wordCount).toBe(PASSPHRASE_LIMITS.DEFAULT_WORDS);
    expect(result.words).toHaveLength(6);
    expect(result.passphrase.split('-')).toHaveLength(6);
    expect(result.characterLength).toBeGreaterThan(20);
  });

  it('supports every valid word count from 4 to 7', () => {
    for (const wordCount of [4, 5, 6, 7]) {
      const result = generatePassphrase({ wordCount });
      expect(result.wordCount).toBe(wordCount);
      expect(result.words).toHaveLength(wordCount);
    }
  });

  it('supports space, hyphen, underscore, period, comma, empty, and custom separators', () => {
    for (const separator of [' ', '-', '_', '.', ',', '']) {
      const result = generatePassphrase({ wordCount: 4, separator });
      expect(result.separator).toBe(separator);
      expect(result.passphrase).toBe(result.words.join(separator));
    }

    const custom = generatePassphrase({ wordCount: 4, separator: '::' });
    expect(custom.passphrase.split('::')).toHaveLength(4);
  });

  it('supports optional capitalization, random number, and random symbol', () => {
    const mockCrypto = {
      getRandomValues(arr) {
        arr[0] = 0;
        return arr;
      }
    };

    const result = generatePassphrase(
      {
        wordCount: 4,
        separator: '-',
        capitalize: true,
        includeNumber: true,
        includeSymbol: true
      },
      mockCrypto
    );

    expect(result.words.every((w) => /^[A-Z]/.test(w))).toBe(true);
    expect(result.addedNumber).toBe('00');
    expect(result.addedSymbol).toBe(PASSPHRASE_SYMBOLS[0]);
    expect(result.passphrase.endsWith(`-00${PASSPHRASE_SYMBOLS[0]}`)).toBe(true);
  });

  it('fails securely when Web Crypto is unavailable', () => {
    expect(() => generatePassphrase({ wordCount: 6 }, null)).toThrow(CryptoUnavailableError);
  });
});
