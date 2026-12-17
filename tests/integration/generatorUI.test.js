// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '../../src/config/constants.js';
import { mountApp } from '../../src/main.js';

describe('integration/generatorUI', () => {
  let root;
  let appHandle;
  let writeTextMock;

  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', ROUTES.GENERATOR);
    root = document.createElement('div');
    root.id = 'app';
    document.body.appendChild(root);

    writeTextMock = vi.fn().mockResolvedValue(undefined);
    appHandle = mountApp(root, {
      clipboardApi: { writeText: writeTextMock }
    });
  });

  afterEach(() => {
    appHandle?.destroy();
    root?.remove();
    localStorage.clear();
  });

  it('generates, toggles visibility, copies only on click, and clears password', async () => {
    const pwOutput = root.querySelector('#pw-output');
    const generateBtn = root.querySelector('#pw-generate-btn');
    const regenBtn = root.querySelector('#pw-regenerate-btn');
    const toggleBtn = root.querySelector('#pw-toggle-btn');
    const copyBtn = root.querySelector('#pw-copy-btn');
    const clearBtn = root.querySelector('#pw-clear-btn');

    expect(pwOutput.value).toBe('');
    expect(pwOutput.type).toBe('password');

    generateBtn.click();
    const firstPassword = pwOutput.value;
    expect(firstPassword).toHaveLength(16);
    expect(writeTextMock).not.toHaveBeenCalled(); // Never auto-copy

    toggleBtn.click();
    expect(pwOutput.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    await copyBtn.click();
    await Promise.resolve();
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).toHaveBeenCalledWith(firstPassword);

    regenBtn.click();
    expect(pwOutput.value).toHaveLength(16);

    clearBtn.click();
    expect(pwOutput.value).toBe('');
    expect(pwOutput.type).toBe('password');
  });

  it('displays single-factor advisory when length < 15 and error banner when all categories disabled', () => {
    const lengthNumber = root.querySelector('#pw-length-number');
    const advisory = root.querySelector('#pw-length-advisory');

    lengthNumber.value = '12';
    lengthNumber.dispatchEvent(new Event('input', { bubbles: true }));
    expect(advisory.textContent).toMatch(/below the recommended 15\+ characters/i);

    for (const id of [
      '#pw-opt-uppercase',
      '#pw-opt-lowercase',
      '#pw-opt-numbers',
      '#pw-opt-special'
    ]) {
      const box = root.querySelector(id);
      box.checked = false;
      box.dispatchEvent(new Event('change', { bubbles: true }));
    }

    root.querySelector('#pw-generate-btn').click();
    const errBanner = root.querySelector('#pw-error-banner');
    expect(errBanner.hidden).toBe(false);
    expect(errBanner.textContent).toMatch(/at least one character category/i);
  });

  it('switches to Passphrase mode, generates >20 char passphrase, and clears secrets on route exit', () => {
    const passphraseTab = root.querySelector('#tab-passphrase-mode');
    passphraseTab.click();

    const ppGenerateBtn = root.querySelector('#pp-generate-btn');
    const ppOutput = root.querySelector('#pp-output');

    ppGenerateBtn.click();
    expect(ppOutput.value.split('-')).toHaveLength(6);
    expect(ppOutput.value.length).toBeGreaterThan(20);

    // Navigating away must clear secret state in DOM
    appHandle.router.navigate(ROUTES.HOME);
    expect(ppOutput.value).toBe('');
  });

  it('displays an explicit error and refuses insecure fallback when Web Crypto is missing', () => {
    appHandle.destroy();
    appHandle = mountApp(root, { cryptoProvider: null });

    root.querySelector('#pw-generate-btn').click();
    const errBanner = root.querySelector('#pw-error-banner');
    expect(errBanner.hidden).toBe(false);
    expect(errBanner.textContent).toMatch(/Web Crypto API/i);
    expect(root.querySelector('#pw-output').value).toBe('');
  });
});
