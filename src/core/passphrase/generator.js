import { PASSPHRASE_LIMITS } from '../../config/constants.js';
import { assertWebCryptoAvailable, getSecureRandomInt, pickSecureRandomItem } from '../crypto/random.js';
import { calculatePassphraseEntropy } from '../entropy/calculator.js';
import { validatePassphraseOptions } from '../validation/validators.js';
import { EFF_LONG_WORDLIST, WORDLIST_METADATA, ensureWordlistReady } from './wordlist.js';

/**
 * Unambiguous symbols for optional passphrase enhancement that do not collide
 * with standard passphrase separators ('-', ' ', '_', '.', ',').
 */
export const PASSPHRASE_SYMBOLS = '!@#$%^&*=+?';

/**
 * Capitalizes the first character of a word without altering remaining characters.
 * @param {string} word
 * @returns {string}
 */
function capitalizeWord(word) {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Generates a cryptographically secure passphrase from independent uniform word selections.
 * Does not impose the 20-character password limit.
 *
 * @param {{
 *   wordCount?: number,
 *   separator?: string,
 *   capitalize?: boolean,
 *   includeNumber?: boolean,
 *   includeSymbol?: boolean,
 *   wordlist?: readonly string[]
 * }} [rawOptions]
 * @param {Crypto} [cryptoProvider=globalThis.crypto]
 * @returns {{
 *   passphrase: string,
 *   words: string[],
 *   wordCount: number,
 *   characterLength: number,
 *   separator: string,
 *   wordlistSize: number,
 *   wordlistName: string,
 *   addedNumber: string | null,
 *   addedSymbol: string | null,
 *   entropy: { bitsPerWord: number, wordEntropyBits: number, bonusEntropyBits: number, bits: number }
 * }}
 */
export function generatePassphrase(rawOptions = {}, cryptoProvider = globalThis.crypto) {
  assertWebCryptoAvailable(cryptoProvider);

  const mergedOptions = {
    wordCount: PASSPHRASE_LIMITS.DEFAULT_WORDS,
    separator: '-',
    capitalize: false,
    includeNumber: false,
    includeSymbol: false,
    ...rawOptions
  };

  const options = validatePassphraseOptions(mergedOptions);
  const wordlist = rawOptions.wordlist ?? EFF_LONG_WORDLIST;

  if (!Array.isArray(wordlist) || wordlist.length < 2) {
    throw new Error('Passphrase wordlist is still loading. Please try again in a moment.');
  }

  const selectedWords = [];
  for (let i = 0; i < options.wordCount; i += 1) {
    const rawWord = pickSecureRandomItem(wordlist, cryptoProvider);
    selectedWords.push(options.capitalize ? capitalizeWord(rawWord) : rawWord);
  }

  let addedNumber = null;
  if (options.includeNumber) {
    // Uniformly choose 00..99 (100 possibilities) using Web Crypto rejection sampling
    const numValue = getSecureRandomInt(100, cryptoProvider);
    addedNumber = String(numValue).padStart(2, '0');
  }

  let addedSymbol = null;
  if (options.includeSymbol) {
    addedSymbol = pickSecureRandomItem(PASSPHRASE_SYMBOLS, cryptoProvider);
  }

  let passphrase = selectedWords.join(options.separator);
  if (addedNumber !== null || addedSymbol !== null) {
    const suffix = `${addedNumber ?? ''}${addedSymbol ?? ''}`;
    passphrase = options.separator.length > 0
      ? `${passphrase}${options.separator}${suffix}`
      : `${passphrase}${suffix}`;
  }

  const entropy = calculatePassphraseEntropy({
    wordCount: options.wordCount,
    wordlistSize: wordlist.length,
    includeNumber: options.includeNumber,
    numberPoolSize: options.includeNumber ? 100 : 0,
    includeSymbol: options.includeSymbol,
    symbolPoolSize: options.includeSymbol ? PASSPHRASE_SYMBOLS.length : 0
  });

  return {
    passphrase,
    words: selectedWords,
    wordCount: options.wordCount,
    characterLength: passphrase.length,
    separator: options.separator,
    wordlistSize: wordlist.length,
    wordlistName: rawOptions.wordlist ? 'Custom Wordlist' : WORDLIST_METADATA.name,
    addedNumber,
    addedSymbol,
    entropy
  };
}
