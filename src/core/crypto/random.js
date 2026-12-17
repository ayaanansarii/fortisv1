const UINT32_RANGE = 0x100000000; // 2^32
const MAX_REJECTION_ATTEMPTS = 10000;

/**
 * Thrown when the browser Web Crypto API is unavailable or fails.
 * Fortis strictly prohibits falling back to any non-cryptographic PRNG source.
 */
export class CryptoUnavailableError extends Error {
  constructor(
    message = 'Cryptographically secure random number generation (Web Crypto API) is unavailable in this environment.',
    options = undefined
  ) {
    super(message, options);
    this.name = 'CryptoUnavailableError';
  }
}

/**
 * Validates that a Web Crypto provider with getRandomValues() is available.
 * @param {Crypto | undefined | null} cryptoProvider
 */
export function assertWebCryptoAvailable(cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider || typeof cryptoProvider.getRandomValues !== 'function') {
    throw new CryptoUnavailableError();
  }
}

/**
 * Generates an unbiased random integer in the half-open interval [0, max)
 * using Web Crypto API and rejection sampling to eliminate modulo bias.
 *
 * @param {number} max - Exclusive upper bound (integer, 1 <= max <= 2^32).
 * @param {Crypto} [cryptoProvider=globalThis.crypto] - Optional Web Crypto provider (for deterministic tests).
 * @returns {number} Unbiased random integer in [0, max).
 */
export function getSecureRandomInt(max, cryptoProvider = globalThis.crypto) {
  assertWebCryptoAvailable(cryptoProvider);

  if (!Number.isInteger(max) || max < 1 || max > UINT32_RANGE) {
    throw new RangeError(`max must be an integer between 1 and ${UINT32_RANGE}.`);
  }

  if (max === 1) {
    return 0;
  }

  // Largest multiple of `max` that fits within [0, 2^32].
  // Values >= limit are rejected so every residue in [0, max) occurs with equal probability.
  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  const buffer = new Uint32Array(1);

  for (let attempt = 0; attempt < MAX_REJECTION_ATTEMPTS; attempt += 1) {
    try {
      cryptoProvider.getRandomValues(buffer);
    } catch (error) {
      throw new CryptoUnavailableError(
        'Web Crypto random generation failed. Generation aborted securely.',
        { cause: error }
      );
    }

    const value = buffer[0];
    if (value < limit) {
      return value % max;
    }
  }

  throw new CryptoUnavailableError(
    'Web Crypto rejection sampling exceeded maximum attempts. Generation aborted securely.'
  );
}

/**
 * Picks a uniformly random element from a non-empty string or array.
 *
 * @template T
 * @param {string | readonly T[]} collection
 * @param {Crypto} [cryptoProvider=globalThis.crypto]
 * @returns {string | T}
 */
export function pickSecureRandomItem(collection, cryptoProvider = globalThis.crypto) {
  if (!collection || typeof collection.length !== 'number' || collection.length < 1) {
    throw new RangeError('Cannot select an item from an empty collection.');
  }

  const index = getSecureRandomInt(collection.length, cryptoProvider);
  return collection[index];
}
