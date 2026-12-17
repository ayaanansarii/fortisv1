export const APP_NAME = 'Fortis';
export const APP_PHASE = 'Phase 05 — Production Hardening & Quality Assurance';

export const PASSWORD_LIMITS = Object.freeze({
  MIN_LENGTH: 8,
  MAX_LENGTH: 20,
  DEFAULT_LENGTH: 16,
  RECOMMENDED_SINGLE_FACTOR_LENGTH: 15,
  MAX_CANDIDATE_ATTEMPTS: 10000
});

export const PASSPHRASE_LIMITS = Object.freeze({
  MIN_WORDS: 4,
  MAX_WORDS: 7,
  DEFAULT_WORDS: 6,
  MAX_SEPARATOR_LENGTH: 4,
  RANDOM_NUMBER_DIGITS: 2,
  RANDOM_NUMBER_MIN: 10,
  RANDOM_NUMBER_MAX: 99
});

export const PASSPHRASE_SEPARATORS = Object.freeze([
  { id: 'hyphen', label: 'Hyphen (-)', value: '-' },
  { id: 'space', label: 'Space ( )', value: ' ' },
  { id: 'underscore', label: 'Underscore (_)', value: '_' },
  { id: 'period', label: 'Period (.)', value: '.' },
  { id: 'comma', label: 'Comma (,)', value: ',' },
  { id: 'none', label: 'None (concatenated)', value: '' }
]);

export const ROUTES = Object.freeze({
  HOME: '/',
  GENERATOR: '/generator',
  ANALYZER: '/analyzer',
  ABOUT: '/about',
  RESOURCES: '/resources',
  PRIVACY: '/privacy',
  TERMS: '/terms',
  SECURITY_DISCLOSURE: '/security/disclosure'
});

export const PREFERENCE_STORAGE_KEY = 'fortis.preferences.v1';
