import { describe, expect, it, vi } from 'vitest';
import {
  CryptoUnavailableError,
  assertWebCryptoAvailable,
  getSecureRandomInt,
  pickSecureRandomItem
} from '../../src/core/crypto/random.js';

function createSequenceCrypto(values) {
  let idx = 0;
  return {
    getRandomValues(typedArray) {
      for (let i = 0; i < typedArray.length; i += 1) {
        if (idx >= values.length) {
          throw new Error('Deterministic sequence exhausted');
        }
        typedArray[i] = values[idx];
        idx += 1;
      }
      return typedArray;
    }
  };
}

describe('core/crypto/random', () => {
  it('fails securely with CryptoUnavailableError when Web Crypto is missing', () => {
    expect(() => assertWebCryptoAvailable(null)).toThrow(CryptoUnavailableError);
    expect(() => assertWebCryptoAvailable({})).toThrow(CryptoUnavailableError);
    expect(() => getSecureRandomInt(10, null)).toThrow(CryptoUnavailableError);

    vi.stubGlobal('crypto', undefined);
    try {
      expect(() => assertWebCryptoAvailable()).toThrow(CryptoUnavailableError);
      expect(() => getSecureRandomInt(10)).toThrow(CryptoUnavailableError);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('fails securely with CryptoUnavailableError when getRandomValues throws', () => {
    const brokenCrypto = {
      getRandomValues() {
        throw new Error('Hardware RNG failure');
      }
    };

    expect(() => getSecureRandomInt(10, brokenCrypto)).toThrow(CryptoUnavailableError);
  });

  it('rejects out-of-range or non-integer upper bounds', () => {
    const mockCrypto = createSequenceCrypto([0]);
    expect(() => getSecureRandomInt(0, mockCrypto)).toThrow(RangeError);
    expect(() => getSecureRandomInt(-5, mockCrypto)).toThrow(RangeError);
    expect(() => getSecureRandomInt(2.5, mockCrypto)).toThrow(RangeError);
    expect(() => getSecureRandomInt(0x100000001, mockCrypto)).toThrow(RangeError);
  });

  it('performs unbiased rejection sampling and discards values >= limit', () => {
    // For max = 10, UINT32_RANGE = 4294967296, limit = 4294967290.
    // Values 4294967295, 4294967292, 4294967290 must be rejected; 4294967289 accepted (mod 10 === 9).
    const mockCrypto = createSequenceCrypto([4294967295, 4294967292, 4294967290, 4294967289]);
    const spy = vi.spyOn(mockCrypto, 'getRandomValues');

    const result = getSecureRandomInt(10, mockCrypto);
    expect(result).toBe(9);
    expect(spy).toHaveBeenCalledTimes(4);
  });

  it('returns 0 when max is 1 after checking Web Crypto availability', () => {
    const mockCrypto = createSequenceCrypto([]);
    expect(getSecureRandomInt(1, mockCrypto)).toBe(0);
    expect(() => getSecureRandomInt(1, null)).toThrow(CryptoUnavailableError);
  });

  it('picks items uniformly using deterministic crypto values', () => {
    const mockCrypto = createSequenceCrypto([2]);
    expect(pickSecureRandomItem(['a', 'b', 'c', 'd'], mockCrypto)).toBe('c');
    expect(() => pickSecureRandomItem([], mockCrypto)).toThrow(RangeError);
  });
});
