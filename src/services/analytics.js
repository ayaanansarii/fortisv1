import { ROUTES } from '../config/constants.js';
import { getSiteConfig } from '../config/site.js';
import { isConsentManagementActive, loadConsent } from '../state/consent.js';
import { normalizePath } from '../utils/dom.js';

/**
 * Sensitive tool routes are strictly excluded from analytics collection.
 */
export const ANALYTICS_EXCLUDED_ROUTES = new Set([
  ROUTES.GENERATOR,
  ROUTES.ANALYZER
]);

/**
 * Creates a privacy-friendly page-level analytics client.
 * Disabled by default; never collects passwords, inputs, clipboard events, or keystrokes;
 * never runs on /generator or /analyzer; and waits for consent when consent is required.
 *
 * @param {{
 *   siteConfig?: ReturnType<typeof getSiteConfig>,
 *   storage?: Storage | null,
 *   transport?: (endpoint: string, payload: { event: string, path: string }) => Promise<void> | void
 * }} [options]
 */
export function createAnalyticsClient(options = {}) {
  const siteConfig = options.siteConfig ?? getSiteConfig();
  const storage = options.storage;
  const transport =
    options.transport ??
    (async (endpoint, payload) => {
      if (typeof fetch !== 'function') return;
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      });
    });

  function canTrack(pathname) {
    if (!siteConfig.analyticsEnabled || !siteConfig.analyticsEndpoint) {
      return false;
    }

    const cleanPath = normalizePath(pathname);
    if (ANALYTICS_EXCLUDED_ROUTES.has(cleanPath)) {
      return false;
    }

    if (isConsentManagementActive(siteConfig)) {
      const consent = loadConsent(storage);
      if (consent.status !== 'accepted') {
        return false;
      }
    }

    return true;
  }

  /**
   * Records a minimal pageview containing only the normalized path (no query params or hashes).
   * @param {string} pathname
   */
  async function trackPageView(pathname) {
    if (!canTrack(pathname)) {
      return { sent: false };
    }

    const cleanPath = normalizePath(pathname);
    try {
      await transport(siteConfig.analyticsEndpoint, {
        event: 'pageview',
        path: cleanPath
      });
      return { sent: true, path: cleanPath };
    } catch {
      return { sent: false };
    }
  }

  return {
    canTrack,
    trackPageView
  };
}
