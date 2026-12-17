/**
 * Client-side security and privacy policy configuration.
 * Enforces strict separation between non-sensitive UI preferences and secret material.
 */
export const SECURITY_POLICY = Object.freeze({
  ALLOW_SECRET_PERSISTENCE: false,
  ALLOW_SECRET_LOGGING: false,
  ALLOW_AUTO_CLIPBOARD_COPY: false,
  ALLOW_MATH_RANDOM_FALLBACK: false,
  ALLOWED_PREFERENCE_KEYS: Object.freeze([
    'theme',
    'passwordOptions',
    'passphraseOptions'
  ]),
  SENSITIVE_KEY_PATTERNS: Object.freeze([
    /password/i,
    /passphrase/i,
    /secret/i,
    /token/i,
    /credential/i
  ])
});

/**
 * Checks whether a storage key name is permitted for local preference persistence.
 * Secret values must never be persisted to Web Storage, cookies, URLs, or IndexedDB.
 */
export function isAllowedPreferenceKey(key) {
  return typeof key === 'string' && SECURITY_POLICY.ALLOWED_PREFERENCE_KEYS.includes(key);
}
