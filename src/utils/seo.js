import { ROUTES } from '../config/constants.js';
import { getSiteConfig } from '../config/site.js';

export const ROUTE_SEO = Object.freeze({
  [ROUTES.HOME]: {
    title: 'Fortis — Privacy-First Password Generator & Security Analyzer',
    description:
      'Generate cryptographically secure passwords and Diceware passphrases locally in your browser using the Web Crypto API. Free, instant, and private.',
    indexable: true
  },
  [ROUTES.GENERATOR]: {
    title: 'Password & Passphrase Generator — Fortis',
    description:
      'Create unbiased cryptographic passwords (8–20 characters) and EFF wordlist passphrases (4–7 words) locally on your device without server transmission.',
    indexable: true
  },
  [ROUTES.ANALYZER]: {
    title: 'Local Password Security Analyzer — Fortis',
    description:
      'Analyze password strength, predictable patterns, and estimated guessing resistance offline in your browser without sending passwords anywhere.',
    indexable: true
  },
  [ROUTES.ABOUT]: {
    title: 'About & Security Architecture — Fortis',
    description:
      'Learn how Fortis uses Web Crypto rejection sampling, local strength estimation, strict privacy boundaries, and transparent security limitations.',
    indexable: true
  },
  [ROUTES.RESOURCES]: {
    title: 'Password Security Resources & Guides — Fortis',
    description:
      'Educational guides on password entropy, passphrases, dictionary and credential-stuffing attacks, password managers, MFA, passkeys, and phishing.',
    indexable: true
  },
  [ROUTES.PRIVACY]: {
    title: 'Privacy Policy — Fortis',
    description:
      'How Fortis processes passwords strictly in local browser memory with zero secret storage, zero breach-API lookups, and minimal non-sensitive preferences.',
    indexable: true
  },
  [ROUTES.TERMS]: {
    title: 'Terms and Conditions — Fortis',
    description:
      'Acceptable use, open-source attribution, estimation limitations, and service availability terms for Fortis.',
    indexable: true
  },
  [ROUTES.SECURITY_DISCLOSURE]: {
    title: 'Responsible Vulnerability Disclosure — Fortis',
    description:
      'Guidelines, testing boundaries, and RFC 9116 security.txt reference for responsibly reporting security vulnerabilities in Fortis.',
    indexable: true
  }
});

export const NOT_FOUND_SEO = Object.freeze({
  title: '404 Page Not Found — Fortis',
  description: 'The requested Fortis page could not be found.',
  indexable: false
});

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertStructuredData(data) {
  if (typeof document === 'undefined') return;
  const id = 'fortis-structured-data';
  let script = document.head.querySelector(`#${id}`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

/**
 * Applies unique SEO, Open Graph, Twitter/X, robots, canonical, and JSON-LD metadata for a route.
 * Never includes query parameters, hashes, or user-submitted data in canonical URLs or metadata.
 *
 * @param {string} path
 * @param {ReturnType<typeof getSiteConfig>} [siteConfig]
 */
export function applyRouteSeo(path, siteConfig = getSiteConfig()) {
  if (typeof document === 'undefined') return;

  const meta = ROUTE_SEO[path] ?? NOT_FOUND_SEO;
  const baseUrl = siteConfig.siteUrl || '';
  const canonicalUrl = baseUrl ? `${baseUrl}${path === '/' ? '/' : path}` : '';
  const ogImageUrl = baseUrl ? `${baseUrl}/og-image.png` : '/og-image.png';

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', meta.indexable ? 'index, follow' : 'noindex, nofollow');

  upsertLink('canonical', meta.indexable && canonicalUrl ? canonicalUrl : '');

  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', 'Fortis');
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:image', ogImageUrl);
  if (canonicalUrl) {
    upsertMeta('property', 'og:url', canonicalUrl);
  }

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', ogImageUrl);

  upsertStructuredData({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Fortis',
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires a modern browser supporting the Web Crypto API',
    isAccessibleForFree: true,
    description: meta.description,
    ...(baseUrl ? { url: baseUrl } : {})
  });
}
