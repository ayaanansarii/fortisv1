// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '../../src/config/constants.js';
import { mountApp } from '../../src/main.js';
import { detectSystemTheme } from '../../src/state/preferences.js';

describe('integration/phase4DesignAndThemes', () => {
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
    vi.unstubAllGlobals();
  });

  it('detects system color scheme on first visit and persists manual theme toggle', () => {
    vi.stubGlobal('matchMedia', (query) => ({
      matches: query.includes('light'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }));

    expect(detectSystemTheme()).toBe('light');

    appHandle = mountApp(root);
    expect(document.documentElement.dataset.theme).toBe('light');

    const toggleBtn = root.querySelector('#theme-toggle-btn');
    toggleBtn.click();
    expect(document.documentElement.dataset.theme).toBe('dark');

    const stored = JSON.parse(localStorage.getItem('fortis.preferences.v1'));
    expect(stored.theme).toBe('dark');
  });

  it('renders minimal 4-link primary navigation and accessible mobile drawer', () => {
    appHandle = mountApp(root);
    const desktopLinks = [...root.querySelectorAll('.nav-pill .nav-link')];
    expect(desktopLinks.map((a) => a.textContent)).toEqual([
      'Home',
      'Generator',
      'Analyzer',
      'About'
    ]);

    const menuBtn = root.querySelector('#mobile-menu-btn');
    const drawer = root.querySelector('#mobile-nav-drawer');
    expect(drawer.hidden).toBe(true);
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');

    menuBtn.click();
    expect(drawer.hidden).toBe(false);
    expect(menuBtn.getAttribute('aria-expanded')).toBe('true');

    // Navigating closes the mobile menu automatically
    appHandle.router.navigate(ROUTES.GENERATOR);
    expect(drawer.hidden).toBe(true);
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');
  });

  it('renders landing hero visual without lazy loading and hides misleading /100 scores in analyzer', () => {
    appHandle = mountApp(root);
    const heroImg = root.querySelector('.hero-visual-img');
    expect(heroImg).not.toBeNull();
    expect(heroImg.getAttribute('loading')).not.toBe('lazy');
    expect(heroImg.getAttribute('alt').length).toBeGreaterThan(20);

    appHandle.router.navigate(ROUTES.ANALYZER);
    const input = root.querySelector('#az-password-input');
    input.value = 'Tr0ub4dor&3!';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const strengthLabel = root.querySelector('#az-strength-label').textContent;
    expect(strengthLabel).toMatch(/^Strength: (Very Weak|Weak|Fair|Strong|Very Strong)$/);
    expect(strengthLabel).not.toContain('/100');
  });
});
