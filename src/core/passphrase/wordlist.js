const wordsBuffer = [];
let wordlistLoadPromise = null;

export const WORDLIST_METADATA = Object.freeze({
  name: 'EFF Large Wordlist (Long Wordlist)',
  source: 'Electronic Frontier Foundation (https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases)',
  license: 'CC BY 3.0 (Creative Commons Attribution 3.0 Unported)',
  wordCount: 7776
});

/**
 * Populates the local EFF wordlist array (called by lazy browser loader or Vitest setup).
 * @param {readonly string[]} words
 */
export function initWordlist(words) {
  if (wordsBuffer.length === 0 && Array.isArray(words)) {
    wordsBuffer.push(...words);
  }
  return wordsBuffer;
}

export function isWordlistReady() {
  return wordsBuffer.length > 0;
}

/**
 * Dynamically imports the locally bundled 7,776-word EFF Large Wordlist on demand
 * so the landing page bundle remains minimal.
 */
export async function ensureWordlistReady() {
  if (wordsBuffer.length > 0) {
    return wordsBuffer;
  }
  if (!wordlistLoadPromise) {
    wordlistLoadPromise = import('../../assets/wordlists/eff-large-wordlist.json')
      .then((mod) => initWordlist(mod.default ?? mod))
      .catch((error) => {
        wordlistLoadPromise = null;
        throw error;
      });
  }
  return wordlistLoadPromise;
}

export const EFF_LONG_WORDLIST = wordsBuffer;
