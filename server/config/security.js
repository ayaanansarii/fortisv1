export const PRODUCTION_CSP_DIRECTIVES = Object.freeze([
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'"
]);

export const SERVER_SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': PRODUCTION_CSP_DIRECTIVES.join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
});

export const HSTS_HEADER_VALUE = 'max-age=31536000; includeSubDomains';

export const KNOWN_CLIENT_ROUTES = new Set([
  '/',
  '/generator',
  '/analyzer',
  '/about',
  '/resources',
  '/privacy',
  '/terms',
  '/security/disclosure'
]);

/**
 * Determines whether HSTS should be emitted for the current request.
 * Only enabled in production over HTTPS to avoid breaking local HTTP development.
 *
 * @param {import('express').Request} req
 * @param {{ nodeEnv?: string, forceHsts?: boolean }} [config]
 * @returns {boolean}
 */
export function shouldEnableHsts(req, config = {}) {
  const nodeEnv = config.nodeEnv ?? process.env.NODE_ENV;
  if (nodeEnv !== 'production') {
    return false;
  }

  const forceHsts = config.forceHsts ?? process.env.FORCE_HSTS === 'true';
  const isHttps =
    Boolean(req.secure) ||
    String(req.headers['x-forwarded-proto'] ?? '')
      .split(',')[0]
      .trim()
      .toLowerCase() === 'https';

  return forceHsts || isHttps;
}

/**
 * Express middleware applying strict HTTP security headers.
 * @param {{ nodeEnv?: string, forceHsts?: boolean }} [config]
 */
export function createSecurityHeadersMiddleware(config = {}) {
  return function securityHeadersMiddleware(req, res, next) {
    for (const [header, value] of Object.entries(SERVER_SECURITY_HEADERS)) {
      res.setHeader(header, value);
    }

    if (shouldEnableHsts(req, config)) {
      res.setHeader('Strict-Transport-Security', HSTS_HEADER_VALUE);
    }

    next();
  };
}

export const securityHeadersMiddleware = createSecurityHeadersMiddleware();
