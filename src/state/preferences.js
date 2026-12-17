import { PREFERENCE_STORAGE_KEY } from '../config/constants.js';
import { SECURITY_POLICY, isAllowedPreferenceKey } from '../config/security.js';

export function detectSystemTheme() {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  }
  return 'dark';
}

function getDefaultPreferences() {
  return {
    theme: detectSystemTheme(),
    passwordOptions: {
      length: 16,
      uppercase: true,
      lowercase: true,
      numbers: true,
      special: true,
      excludeAmbiguous: false,
      excludeConfusingSymbols: false
    },
    passphraseOptions: {
      wordCount: 6,
      separator: '-',
      capitalize: false,
      includeNumber: false,
      includeSymbol: false
    }
  };
}

function hasSensitiveKey(obj) {
  if (!obj || typeof obj !== 'object') {
    return false;
  }
  return Object.keys(obj).some((key) =>
    SECURITY_POLICY.SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key))
  );
}

/**
 * Loads non-sensitive UI/generator preferences from localStorage.
 * Never reads or stores passwords, passphrases, or secrets.
 */
export function loadPreferences(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const defaults = getDefaultPreferences();

  if (!storage || typeof storage.getItem !== 'function') {
    return defaults;
  }

  try {
    const raw = storage.getItem(PREFERENCE_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }

    const resolvedTheme =
      parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : defaults.theme;

    return {
      theme: resolvedTheme,
      passwordOptions: {
        ...defaults.passwordOptions,
        ...(parsed.passwordOptions && typeof parsed.passwordOptions === 'object'
          ? parsed.passwordOptions
          : {})
      },
      passphraseOptions: {
        ...defaults.passphraseOptions,
        ...(parsed.passphraseOptions && typeof parsed.passphraseOptions === 'object'
          ? parsed.passphraseOptions
          : {})
      }
    };
  } catch {
    return defaults;
  }
}

/**
 * Saves allowed non-sensitive preference keys to localStorage.
 */
export function savePreference(
  key,
  value,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (!isAllowedPreferenceKey(key) || hasSensitiveKey(value)) {
    return false;
  }

  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    const current = loadPreferences(storage);
    current[key] = value;
    storage.setItem(PREFERENCE_STORAGE_KEY, JSON.stringify(current));
    return true;
  } catch {
    return false;
  }
}
