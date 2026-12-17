export const CHARSETS = Object.freeze({
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  special: '!@#$%^&*()-_=+[]{}\\|;:\'",.<>/?~`'
});

/**
 * Characters commonly confused visually in sans-serif/monospace fonts.
 */
export const AMBIGUOUS_CHARS = 'Il1O0';

/**
 * Symbols that are frequently misread, act as shell/code delimiters,
 * or look visually similar across typefaces.
 * Excluding these leaves: !@#$%^&*-_=+?
 */
export const VISUALLY_CONFUSING_SYMBOLS = '\'"`\\|/:;,.<>~()[]{}';

export const CATEGORY_DEFINITIONS = Object.freeze([
  { key: 'uppercase', label: 'Uppercase (A-Z)', chars: CHARSETS.uppercase },
  { key: 'lowercase', label: 'Lowercase (a-z)', chars: CHARSETS.lowercase },
  { key: 'numbers', label: 'Numbers (0-9)', chars: CHARSETS.numbers },
  { key: 'special', label: 'Special characters', chars: CHARSETS.special }
]);

/**
 * Filters a character string by removing any characters present in the exclusion set.
 * @param {string} source
 * @param {Set<string>} excludedSet
 * @returns {string}
 */
function filterExcludedChars(source, excludedSet) {
  if (excludedSet.size === 0) {
    return source;
  }

  let filtered = '';
  for (const ch of source) {
    if (!excludedSet.has(ch)) {
      filtered += ch;
    }
  }
  return filtered;
}

/**
 * Builds active character category pools for the requested password options.
 *
 * @param {{
 *   uppercase?: boolean,
 *   lowercase?: boolean,
 *   numbers?: boolean,
 *   special?: boolean,
 *   excludeAmbiguous?: boolean,
 *   excludeConfusingSymbols?: boolean
 * }} options
 * @returns {{
 *   categories: Array<{ key: string, label: string, chars: string }>,
 *   combinedPool: string,
 *   poolSize: number
 * }}
 */
export function buildCharacterPools(options) {
  const excludedSet = new Set();

  if (options.excludeAmbiguous) {
    for (const ch of AMBIGUOUS_CHARS) {
      excludedSet.add(ch);
    }
  }

  if (options.excludeConfusingSymbols) {
    for (const ch of VISUALLY_CONFUSING_SYMBOLS) {
      excludedSet.add(ch);
    }
  }

  const categories = [];
  let combinedPool = '';

  for (const def of CATEGORY_DEFINITIONS) {
    if (options[def.key] === true) {
      const filteredChars = filterExcludedChars(def.chars, excludedSet);
      categories.push({
        key: def.key,
        label: def.label,
        chars: filteredChars
      });
      combinedPool += filteredChars;
    }
  }

  return {
    categories,
    combinedPool,
    poolSize: combinedPool.length
  };
}
