// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '../../src/config/constants.js';
import { mountApp } from '../../src/main.js';

describe('integration/analyzerUI', () => {
  let root;
  let appHandle;

  beforeEach(() => {
    window.history.replaceState(null, '', ROUTES.ANALYZER);
    root = document.createElement('div');
    root.id = 'app';
    document.body.appendChild(root);
    appHandle = mountApp(root);
  });

  afterEach(() => {
    appHandle?.destroy();
    root?.remove();
  });

  it('renders analyzer with privacy notices, disabled spellcheck/autocomplete, show/hide, and clear', () => {
    const input = root.querySelector('#az-password-input');
    const toggleBtn = root.querySelector('#az-toggle-btn');
    const clearBtn = root.querySelector('#az-clear-btn');
    const results = root.querySelector('#az-results');

    expect(input.type).toBe('password');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('autocorrect')).toBe('off');
    expect(input.getAttribute('autocapitalize')).toBe('off');
    expect(input.getAttribute('spellcheck')).toBe('false');
    expect(results.hidden).toBe(true);
    expect(root.textContent).toMatch(/does not check whether a password has appeared in a data breach/i);

    input.value = 'P@ssw0rd123!';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(results.hidden).toBe(false);
    expect(root.querySelector('#az-strength-label').textContent).toMatch(/Very Weak|Weak/);
    root.querySelector('#az-results details').open = true;
    expect(root.querySelector('#az-scenarios').children).toHaveLength(3);

    toggleBtn.click();
    expect(input.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    clearBtn.click();
    expect(input.value).toBe('');
    expect(input.type).toBe('password');
    expect(results.hidden).toBe(true);
  });

  it('safely renders XSS payloads as text without executing scripts or injecting DOM elements', () => {
    const input = root.querySelector('#az-password-input');
    const xssPayload = '<img src=x onerror="window.__xssTriggered=true"><script>alert(1)</script>';

    input.value = xssPayload;
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(window.__xssTriggered).toBeUndefined();
    expect(root.querySelectorAll('#az-results img')).toHaveLength(0);
    expect(root.querySelectorAll('#az-results script')).toHaveLength(0);
  });

  it('clears analyzer input and results when leaving /analyzer and triggers zero network calls', () => {
    const fetchSpy = vi.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy;

    try {
      const input = root.querySelector('#az-password-input');
      input.value = 'Summer2024!';
      input.dispatchEvent(new Event('input', { bubbles: true }));

      expect(fetchSpy).not.toHaveBeenCalled();

      appHandle.router.navigate(ROUTES.HOME);
      expect(input.value).toBe('');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
