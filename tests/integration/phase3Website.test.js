// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '../../src/config/constants.js';
import { mountApp } from '../../src/main.js';

describe('integration/phase3Website', () => {
  let root;
  let appHandle;

  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    root = document.createElement('div');
    root.id = 'app';
    document.body.appendChild(root);
  });

  afterEach(() => {
    appHandle?.destroy();
    root?.remove();
    localStorage.clear();
  });

  it('applies unique SEO metadata, canonical URLs, and noindex on 404 / removed routes', () => {
    appHandle = mountApp(root, {
      siteConfig: {
        siteUrl: 'https://fortis.example.org',
        analyticsEnabled: false,
        analyticsRequiresConsent: false
      }
    });

    const titleHome = document.title;
    const descHome = document.head.querySelector('meta[name="description"]').getAttribute('content');
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(
      'https://fortis.example.org/'
    );
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe(
      'index, follow'
    );

    appHandle.router.navigate(ROUTES.RESOURCES);
    expect(document.title).not.toBe(titleHome);
    expect(document.head.querySelector('meta[name="description"]').getAttribute('content')).not.toBe(
      descHome
    );
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe(
      'https://fortis.example.org/resources'
    );

    appHandle.router.navigate('/contact');
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe(
      'noindex, nofollow'
    );
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('hides cookie banner by default and enforces consent + tool-page exclusion when enabled', () => {
    appHandle = mountApp(root);
    expect(root.querySelector('#consent-banner').hidden).toBe(true);
    expect(root.querySelector('#footer-privacy-prefs-btn')).toBeNull();
    appHandle.destroy();

    const analyticsTransport = vi.fn();
    appHandle = mountApp(root, {
      analyticsTransport,
      siteConfig: {
        siteUrl: 'https://fortis.example.org',
        analyticsEnabled: true,
        analyticsEndpoint: '/api/analytics',
        analyticsRequiresConsent: true
      }
    });

    const banner = root.querySelector('#consent-banner');
    expect(banner.hidden).toBe(false);
    expect(analyticsTransport).not.toHaveBeenCalled();

    root.querySelector('#consent-reject-btn').click();
    expect(banner.hidden).toBe(true);
    appHandle.router.navigate(ROUTES.ABOUT);
    expect(analyticsTransport).not.toHaveBeenCalled();

    root.querySelector('#footer-privacy-prefs-btn').click();
    expect(banner.hidden).toBe(false);
    root.querySelector('#consent-accept-btn').click();
    expect(analyticsTransport).toHaveBeenCalledWith('/api/analytics', {
      event: 'pageview',
      path: ROUTES.ABOUT
    });

    analyticsTransport.mockClear();
    appHandle.router.navigate(ROUTES.GENERATOR);
    appHandle.router.navigate(ROUTES.ANALYZER);
    expect(analyticsTransport).not.toHaveBeenCalled();

    root.querySelector('#footer-privacy-prefs-btn').click();
    root.querySelector('#consent-manage-btn').click();
    root.querySelector('#consent-withdraw-btn').click();
    analyticsTransport.mockClear();
    appHandle.router.navigate(ROUTES.RESOURCES);
    expect(analyticsTransport).not.toHaveBeenCalled();
  });

  it('removes all Contact links from header and footer while retaining Responsible Disclosure', () => {
    appHandle = mountApp(root);
    expect(root.querySelector('a[href="/contact"]')).toBeNull();
    expect(root.querySelector(`a[href="${ROUTES.SECURITY_DISCLOSURE}"]`)).not.toBeNull();
  });

  it('hides unconfigured GitHub URL on /about and states no external audit/certification', () => {
    appHandle = mountApp(root, {
      siteConfig: { githubRepoUrl: '' }
    });
    appHandle.router.navigate(ROUTES.ABOUT);

    expect(root.textContent).toMatch(/has not undergone independent certification or external security auditing/i);
    expect(root.querySelector('a[href*="github.com"]')).toBeNull();
  });
});
