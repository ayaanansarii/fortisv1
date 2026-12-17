// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ROUTES } from '../../src/config/constants.js';
import { mountApp } from '../../src/main.js';

describe('integration/router', () => {
  let root;
  let appHandle;

  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    root = document.createElement('div');
    root.id = 'app';
    document.body.appendChild(root);
    appHandle = mountApp(root);
  });

  afterEach(() => {
    appHandle?.destroy();
    root?.remove();
  });

  it('renders every defined application route and a custom 404 fallback (including /contact)', () => {
    const expectedHeadings = [
      [ROUTES.HOME, /Advanced Password Security/i],
      [ROUTES.GENERATOR, /Password Generator/i],
      [ROUTES.ANALYZER, /Password Analyzer/i],
      [ROUTES.ABOUT, /A Privacy-First Password Utility/i],
      [ROUTES.RESOURCES, /Password Security Resources/i],
      [ROUTES.PRIVACY, /Privacy Policy/i],
      [ROUTES.TERMS, /Terms and Conditions/i],
      [ROUTES.SECURITY_DISCLOSURE, /Responsible Vulnerability Disclosure/i]
    ];

    for (const [routePath, headingPattern] of expectedHeadings) {
      appHandle.router.navigate(routePath);
      const h1 = root.querySelector('h1');
      expect(h1).not.toBeNull();
      expect(h1.textContent).toMatch(headingPattern);
    }

    // /contact and unknown routes both fall back to custom 404
    for (const missingRoute of ['/contact', '/does-not-exist-route']) {
      appHandle.router.navigate(missingRoute);
      expect(root.querySelector('h1').textContent).toMatch(/Page Not Found/i);
    }
  });
});
