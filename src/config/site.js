function readEnv(key, fallback = '') {
  if (typeof import.meta !== 'undefined' && import.meta.env && key in import.meta.env) {
    return String(import.meta.env[key] ?? fallback).trim();
  }
  if (typeof process !== 'undefined' && process.env && key in process.env) {
    return String(process.env[key] ?? fallback).trim();
  }
  return fallback;
}

function normalizeBaseUrl(rawUrl) {
  if (!rawUrl) return '';
  return rawUrl.replace(/\/+$/, '');
}

/**
 * Runtime site & integration configuration.
 * All owner-supplied URLs and optional analytics remain disabled/hidden
 * until explicitly configured via environment variables.
 */
export function getSiteConfig(overrides = {}) {
  return {
    siteUrl: normalizeBaseUrl(overrides.siteUrl ?? readEnv('VITE_SITE_URL', '')),
    githubRepoUrl: overrides.githubRepoUrl ?? readEnv('VITE_GITHUB_URL', ''),
    securityEmail: overrides.securityEmail ?? readEnv('VITE_SECURITY_EMAIL', ''),
    pgpKeyUrl: overrides.pgpKeyUrl ?? readEnv('VITE_PGP_KEY_URL', ''),
    pgpFingerprint: overrides.pgpFingerprint ?? readEnv('VITE_PGP_FINGERPRINT', ''),
    analyticsEnabled:
      overrides.analyticsEnabled ?? readEnv('VITE_ANALYTICS_ENABLED', 'false') === 'true',
    analyticsEndpoint: overrides.analyticsEndpoint ?? readEnv('VITE_ANALYTICS_ENDPOINT', ''),
    analyticsRequiresConsent:
      overrides.analyticsRequiresConsent ??
      readEnv('VITE_ANALYTICS_REQUIRES_CONSENT', 'false') === 'true'
  };
}
