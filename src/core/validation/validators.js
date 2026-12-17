import { PASSWORD_LIMITS, PASSPHRASE_LIMITS } from '../../config/constants.js';
import { buildCharacterPools } from '../password/charsets.js';

export class ValidationError extends Error {
  /**
   * @param {string} message
   * @param {string} [code='VALIDATION_ERROR']
   * @param {string} [field='']
   */
  constructor(message, code = 'VALIDATION_ERROR', field = '') {
    super(message);
    this.name = 'ValidationError';
    this.code = code;
    this.field = field;
  }
}

function assertPlainObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ValidationError(`${label} must be a valid configuration object.`, 'MALFORMED_INPUT');
  }
}

function assertBoolean(value, fieldName, defaultValue = undefined) {
  if (value === undefined && defaultValue !== undefined) {
    return defaultValue;
  }
  if (typeof value !== 'boolean') {
    throw new ValidationError(
      `Option "${fieldName}" must be a boolean.`,
      'INVALID_OPTION_TYPE',
      fieldName
    );
  }
  return value;
}

/**
 * Validates and normalizes password generator options.
 * Prevents empty character sets, invalid lengths, impossible configurations, and malformed input.
 *
 * @param {Record<string, unknown>} rawOptions
 */
export function validatePasswordOptions(rawOptions) {
  assertPlainObject(rawOptions, 'Password options');

  const { length } = rawOptions;
  if (typeof length !== 'number' || !Number.isInteger(length)) {
    throw new ValidationError(
      `Password length must be a whole number between ${PASSWORD_LIMITS.MIN_LENGTH} and ${PASSWORD_LIMITS.MAX_LENGTH}.`,
      'INVALID_LENGTH',
      'length'
    );
  }

  if (length < PASSWORD_LIMITS.MIN_LENGTH || length > PASSWORD_LIMITS.MAX_LENGTH) {
    throw new ValidationError(
      `Password length must be between ${PASSWORD_LIMITS.MIN_LENGTH} and ${PASSWORD_LIMITS.MAX_LENGTH} characters.`,
      'LENGTH_OUT_OF_RANGE',
      'length'
    );
  }

  const normalized = {
    length,
    uppercase: assertBoolean(rawOptions.uppercase, 'uppercase', true),
    lowercase: assertBoolean(rawOptions.lowercase, 'lowercase', true),
    numbers: assertBoolean(rawOptions.numbers, 'numbers', true),
    special: assertBoolean(rawOptions.special, 'special', true),
    excludeAmbiguous: assertBoolean(rawOptions.excludeAmbiguous, 'excludeAmbiguous', false),
    excludeConfusingSymbols: assertBoolean(
      rawOptions.excludeConfusingSymbols,
      'excludeConfusingSymbols',
      false
    )
  };

  const pools = buildCharacterPools(normalized);

  if (pools.categories.length === 0) {
    throw new ValidationError(
      'Select at least one character category (uppercase, lowercase, numbers, or special characters).',
      'EMPTY_CHARACTER_SET',
      'categories'
    );
  }

  for (const category of pools.categories) {
    if (category.chars.length === 0) {
      throw new ValidationError(
        `The "${category.label}" category has no remaining characters after applying exclusions.`,
        'EMPTY_CHARACTER_SET',
        category.key
      );
    }
  }

  if (pools.poolSize === 0) {
    throw new ValidationError(
      'Character pool is empty after applying exclusions.',
      'EMPTY_CHARACTER_SET',
      'categories'
    );
  }

  if (normalized.length < pools.categories.length) {
    throw new ValidationError(
      `Password length (${normalized.length}) cannot be smaller than the number of enabled categories (${pools.categories.length}).`,
      'IMPOSSIBLE_CONFIGURATION',
      'length'
    );
  }

  return {
    options: normalized,
    pools
  };
}

/**
 * Validates and normalizes passphrase generator options.
 *
 * @param {Record<string, unknown>} rawOptions
 */
export function validatePassphraseOptions(rawOptions) {
  assertPlainObject(rawOptions, 'Passphrase options');

  const { wordCount, separator = '-' } = rawOptions;

  if (typeof wordCount !== 'number' || !Number.isInteger(wordCount)) {
    throw new ValidationError(
      `Word count must be a whole number between ${PASSPHRASE_LIMITS.MIN_WORDS} and ${PASSPHRASE_LIMITS.MAX_WORDS}.`,
      'INVALID_WORD_COUNT',
      'wordCount'
    );
  }

  if (wordCount < PASSPHRASE_LIMITS.MIN_WORDS || wordCount > PASSPHRASE_LIMITS.MAX_WORDS) {
    throw new ValidationError(
      `Word count must be between ${PASSPHRASE_LIMITS.MIN_WORDS} and ${PASSPHRASE_LIMITS.MAX_WORDS} words.`,
      'WORD_COUNT_OUT_OF_RANGE',
      'wordCount'
    );
  }

  if (typeof separator !== 'string') {
    throw new ValidationError(
      'Passphrase separator must be a string.',
      'INVALID_SEPARATOR',
      'separator'
    );
  }

  if (separator.length > PASSPHRASE_LIMITS.MAX_SEPARATOR_LENGTH) {
    throw new ValidationError(
      `Passphrase separator must be at most ${PASSPHRASE_LIMITS.MAX_SEPARATOR_LENGTH} characters.`,
      'INVALID_SEPARATOR',
      'separator'
    );
  }

  if (/[\x00-\x1F\x7F]/.test(separator)) {
    throw new ValidationError(
      'Passphrase separator cannot contain control characters.',
      'INVALID_SEPARATOR',
      'separator'
    );
  }

  const normalized = {
    wordCount,
    separator,
    capitalize: assertBoolean(rawOptions.capitalize, 'capitalize', false),
    includeNumber: assertBoolean(rawOptions.includeNumber, 'includeNumber', false),
    includeSymbol: assertBoolean(rawOptions.includeSymbol, 'includeSymbol', false)
  };

  if (rawOptions.wordlist !== undefined) {
    if (
      !Array.isArray(rawOptions.wordlist) ||
      rawOptions.wordlist.length < 2 ||
      rawOptions.wordlist.some((word) => typeof word !== 'string' || word.trim().length === 0)
    ) {
      throw new ValidationError(
        'Wordlist must be an array containing at least two non-empty word strings.',
        'INVALID_WORDLIST',
        'wordlist'
      );
    }
  }

  return normalized;
}
