import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app.js';
import { generatePassphrase } from '../../src/core/passphrase/generator.js';
import { generatePassword } from '../../src/core/password/generator.js';
import { savePreference } from '../../src/state/preferences.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

function collectSourceFiles(dirPath) {
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (entry.name.endsWith('.js')) {
      results.push(full);
    }
  }
  return results;
}

describe('integration/privacyAndSecurity', () => {
  it('never uses Math.random in executable logic across src/ or server/', () => {
    const files = [
      ...collectSourceFiles(path.join(ROOT_DIR, 'src')),
      ...collectSourceFiles(path.join(ROOT_DIR, 'server'))
    ].filter((f) => !f.endsWith(`${path.sep}aboutPage.js`));

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content).not.toMatch(/\bMath\.random\b/);
    }
  });

  it('rejects persisting any secret-named preference keys', () => {
    const mockStorage = { setItem: vi.fn(), getItem: vi.fn() };
    expect(savePreference('password', 'abc', mockStorage)).toBe(false);
    expect(savePreference('passwordOptions', { password: 'leak' }, mockStorage)).toBe(false);
    expect(mockStorage.setItem).not.toHaveBeenCalled();
  });

  it('performs zero network requests when generating passwords and passphrases', () => {
    const fetchSpy = vi.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy;

    try {
      const pw = generatePassword({ length: 16 });
      const pp = generatePassphrase({ wordCount: 6 });
      expect(pw.password).toHaveLength(16);
      expect(pp.words).toHaveLength(6);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('serves /api/health with strict security headers and no-store cache policy', async () => {
    const app = createApp();
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const response = await fetch(`http://127.0.0.1:${addr.port}/api/health`);
      expect(response.status).toBe(200);
      expect(response.headers.get('x-powered-by')).toBeNull();
      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      expect(response.headers.get('x-frame-options')).toBe('DENY');
      expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(response.headers.get('content-security-policy')).toContain("default-src 'self'");

      const body = await response.json();
      expect(body).toEqual({ status: 'ok', service: 'fortis', phase: '05' });
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
