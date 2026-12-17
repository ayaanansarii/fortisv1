import { describe, expect, it } from 'vitest';
import { createApp } from '../../server/app.js';

async function startTestServer(appOptions = {}) {
  const app = createApp(appOptions);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

describe('integration/backendSecurity', () => {
  it('sets strict security headers and omits HSTS on non-HTTPS/non-production requests', async () => {
    const srv = await startTestServer({ nodeEnv: 'development' });
    try {
      const res = await fetch(`${srv.baseUrl}/api/health`);
      const csp = res.headers.get('content-security-policy');
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("script-src 'self'");
      expect(csp).toContain("style-src 'self'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).not.toContain('unsafe-inline');
      expect(csp).not.toContain('unsafe-eval');
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
      expect(res.headers.get('permissions-policy')).toContain('camera=()');
      expect(res.headers.get('strict-transport-security')).toBeNull();
    } finally {
      await srv.close();
    }
  });

  it('enables HSTS in production when HTTPS proxy header is present', async () => {
    const srv = await startTestServer({ nodeEnv: 'production' });
    try {
      const httpRes = await fetch(`${srv.baseUrl}/api/health`);
      expect(httpRes.headers.get('strict-transport-security')).toBeNull();

      const httpsRes = await fetch(`${srv.baseUrl}/api/health`, {
        headers: { 'X-Forwarded-Proto': 'https' }
      });
      expect(httpsRes.headers.get('strict-transport-security')).toBe(
        'max-age=31536000; includeSubDomains'
      );
    } finally {
      await srv.close();
    }
  });

  it('serves RFC 9116 /.well-known/security.txt template', async () => {
    const srv = await startTestServer();
    try {
      const res = await fetch(`${srv.baseUrl}/.well-known/security.txt`);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toMatch(/text\/plain/);
      const body = await res.text();
      expect(body).toContain('Contact:');
      expect(body).toContain('Expires:');
      expect(body).toContain('Preferred-Languages:');
      expect(body).toContain('Policy:');
      expect(body).toContain('Canonical:');
      expect(body).not.toContain('Encryption:');
    } finally {
      await srv.close();
    }
  });

  it('enforces rate limits on /api/* and returns 404 for removed /api/contact and password endpoints', async () => {
    const srv = await startTestServer({
      nodeEnv: 'production',
      rateLimitWindowMs: 60_000,
      rateLimitMaxRequests: 2
    });

    try {
      const contactRes = await fetch(`${srv.baseUrl}/api/contact`, { method: 'POST' });
      expect(contactRes.status).toBe(404);

      const pwRes = await fetch(`${srv.baseUrl}/api/password`);
      expect(pwRes.status).toBe(404);

      const rateLimited = await fetch(`${srv.baseUrl}/api/health`);
      expect(rateLimited.status).toBe(429);
    } finally {
      await srv.close();
    }
  });
});
