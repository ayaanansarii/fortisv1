import { describe, expect, it } from 'vitest';
import {
  ValidationError,
  validatePassphraseOptions,
  validatePasswordOptions
} from '../../src/core/validation/validators.js';

describe('core/validation/validators', () => {
  describe('validatePasswordOptions', () => {
    it('accepts valid minimum (8), default (16), and maximum (20) lengths', () => {
      for (const length of [8, 16, 20]) {
        const res = validatePasswordOptions({
          length,
          uppercase: true,
          lowercase: true,
          numbers: true,
          special: true
        });
        expect(res.options.length).toBe(length);
        expect(res.pools.categories).toHaveLength(4);
      }
    });

    it('rejects invalid lengths and malformed inputs', () => {
      expect(() => validatePasswordOptions(null)).toThrow(ValidationError);
      expect(() => validatePasswordOptions([])).toThrow(ValidationError);
      expect(() => validatePasswordOptions({ length: 7 })).toThrow(ValidationError);
      expect(() => validatePasswordOptions({ length: 21 })).toThrow(ValidationError);
      expect(() => validatePasswordOptions({ length: 12.5 })).toThrow(ValidationError);
      expect(() => validatePasswordOptions({ length: Number.NaN })).toThrow(ValidationError);
      expect(() => validatePasswordOptions({ length: '16' })).toThrow(ValidationError);
      expect(() =>
        validatePasswordOptions({ length: 16, uppercase: 'yes' })
      ).toThrow(ValidationError);
    });

    it('rejects empty character sets when all categories are disabled', () => {
      expect(() =>
        validatePasswordOptions({
          length: 16,
          uppercase: false,
          lowercase: false,
          numbers: false,
          special: false
        })
      ).toThrow(/at least one character category/i);
    });
  });

  describe('validatePassphraseOptions', () => {
    it('accepts valid word counts 4 through 7 and custom separators', () => {
      for (const wordCount of [4, 5, 6, 7]) {
        const res = validatePassphraseOptions({
          wordCount,
          separator: '::',
          capitalize: true,
          includeNumber: true,
          includeSymbol: true
        });
        expect(res.wordCount).toBe(wordCount);
        expect(res.separator).toBe('::');
      }
    });

    it('rejects out-of-range word counts, control chars, and invalid wordlists', () => {
      expect(() => validatePassphraseOptions(null)).toThrow(ValidationError);
      expect(() => validatePassphraseOptions({ wordCount: 3 })).toThrow(ValidationError);
      expect(() => validatePassphraseOptions({ wordCount: 8 })).toThrow(ValidationError);
      expect(() => validatePassphraseOptions({ wordCount: 5.5 })).toThrow(ValidationError);
      expect(() =>
        validatePassphraseOptions({ wordCount: 6, separator: '-----' })
      ).toThrow(ValidationError);
      expect(() =>
        validatePassphraseOptions({ wordCount: 6, separator: '\n' })
      ).toThrow(ValidationError);
      expect(() =>
        validatePassphraseOptions({ wordCount: 6, wordlist: ['only-one'] })
      ).toThrow(ValidationError);
      expect(() =>
        validatePassphraseOptions({ wordCount: 6, wordlist: ['valid', '   '] })
      ).toThrow(ValidationError);
    });
  });
});
