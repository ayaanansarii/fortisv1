import { PASSWORD_LIMITS } from '../../config/constants.js';
import { assertWebCryptoAvailable, pickSecureRandomItem } from '../crypto/random.js';
import { calculatePasswordEntropy } from '../entropy/calculator.js';
import { validatePasswordOptions } from '../validation/validators.js';

/**
 * Checks whether `candidate` contains at least one character from each enabled category.
 *
 * @param {string} candidate
 * @param {Array<{ key: string, chars: string }>} categories
 * @returns {boolean}
 */
export function satisfiesRequiredCategories(candidate, categories) {
  for (const category of categories) {
    let found = false;
    for (const ch of candidate) {
      if (category.chars.includes(ch)) {
        found = true;
        break;
      }
    }
    if (!found) {
      return false;
    }
  }
  return true;
}

/**
 * Generates a cryptographically secure, unbiased password.
 *
 * Strategy:
 * 1. Validate Web Crypto availability and options strictly before generation.
 * 2. Uniformly sample candidate passwords of the requested length from the combined pool.
 * 3. Reject candidates that omit any enabled character category so every valid password
 *    in the constrained space has an identical selection probability.
 *
 * @param {{
 *   length?: number,
 *   uppercase?: boolean,
 *   lowercase?: boolean,
 *   numbers?: boolean,
 *   special?: boolean,
 *   excludeAmbiguous?: boolean,
 *   excludeConfusingSymbols?: boolean
 * }} [rawOptions]
 * @param {Crypto} [cryptoProvider=globalThis.crypto]
 * @returns {{
 *   password: string,
 *   length: number,
 *   poolSize: number,
 *   enabledCategories: string[],
 *   entropy: { poolSize: number, unconstrainedBits: number, exactBits: number, bits: number },
 *   attempts: number,
 *   belowRecommendedSingleFactorLength: boolean
 * }}
 */
export function generatePassword(rawOptions = {}, cryptoProvider = globalThis.crypto) {
  assertWebCryptoAvailable(cryptoProvider);

  const mergedOptions = {
    length: PASSWORD_LIMITS.DEFAULT_LENGTH,
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
    excludeAmbiguous: false,
    excludeConfusingSymbols: false,
    ...rawOptions
  };

  const { options, pools } = validatePasswordOptions(mergedOptions);
  const { categories, combinedPool, poolSize } = pools;

  for (let attempt = 1; attempt <= PASSWORD_LIMITS.MAX_CANDIDATE_ATTEMPTS; attempt += 1) {
    let candidate = '';
    for (let i = 0; i < options.length; i += 1) {
      candidate += pickSecureRandomItem(combinedPool, cryptoProvider);
    }

    if (satisfiesRequiredCategories(candidate, categories)) {
      const entropy = calculatePasswordEntropy(options.length, categories);
      return {
        password: candidate,
        length: options.length,
        poolSize,
        enabledCategories: categories.map((c) => c.key),
        entropy,
        attempts: attempt,
        belowRecommendedSingleFactorLength:
          options.length < PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH
      };
    }
  }

  throw new Error(
    'Password generation exceeded maximum candidate attempts without satisfying all character categories.'
  );
}
