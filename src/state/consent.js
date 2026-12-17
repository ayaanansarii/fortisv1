export const CONSENT_STORAGE_KEY = 'fortis.consent.v1';

/**
 * Returns true only when optional consent-requiring tracking/cookies are configured and enabled.
 * When false, Fortis uses essential local preference storage only and omits misleading cookie banners.
 *
 * @param {{ analyticsEnabled?: boolean, analyticsEndpoint?: string, analyticsRequiresConsent?: boolean }} siteConfig
 */
export function isConsentManagementActive(siteConfig) {
  return Boolean(
    siteConfig &&
      siteConfig.analyticsEnabled &&
      siteConfig.analyticsEndpoint &&
      siteConfig.analyticsRequiresConsent
  );
}

/**
 * @param {Storage | null} [storage]
 * @returns {{ status: 'accepted' | 'rejected' | null, updatedAt: string | null }}
 */
export function loadConsent(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { status: null, updatedAt: null };
  }

  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) {
      return { status: null, updatedAt: null };
    }
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.status === 'accepted' || parsed.status === 'rejected')) {
      return {
        status: parsed.status,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null
      };
    }
  } catch {
    return { status: null, updatedAt: null };
  }

  return { status: null, updatedAt: null };
}

/**
 * @param {'accepted' | 'rejected'} status
 * @param {Storage | null} [storage]
 */
export function saveConsent(
  status,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (status !== 'accepted' && status !== 'rejected') {
    return false;
  }
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  try {
    storage.setItem(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        status,
        updatedAt: new Date().toISOString()
      })
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Withdraws previously granted optional consent and removes stored consent choice.
 * @param {Storage | null} [storage]
 */
export function withdrawConsent(
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  if (!storage || typeof storage.removeItem !== 'function') {
    return false;
  }
  try {
    storage.removeItem(CONSENT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
