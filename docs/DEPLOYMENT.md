# Fortis Deployment & Production Readiness Guide

## 1. Portable Production Architecture

Fortis is packaged as a single Node.js + Express application (`server/index.js`) serving the Vite-built static bundle (`dist/`), RFC 9116 `/.well-known/security.txt`, `/robots.txt`, `/sitemap.xml`, and `/api/health`.

A portable multi-stage [Dockerfile](../Dockerfile) and [.dockerignore](../.dockerignore) are included for container platforms (Fly.io, Render, Cloud Run, AWS ECS, or self-hosted Docker behind Nginx/Caddy).

### Build & Startup Commands

```bash
npm ci
npm run build
NODE_ENV=production node server/index.js
```

### Recommended Reverse Proxy Setup (TLS + Rate Limiting)

1. Terminate TLS (HTTPS) at a trusted reverse proxy (Caddy, Nginx, Cloudflare, or cloud load balancer) and redirect all `http://` traffic to `https://`.
2. Set `NODE_ENV=production`, `TRUST_PROXY=true`, `HOST=0.0.0.0`, `PORT=3000`, and `SITE_URL=https://<your-domain>`.
3. For multi-instance deployments, enforce shared/edge rate limiting on `/api/*` (the built-in `rateLimit.js` bucket is per-process memory).
4. **No Service Worker:** Fortis intentionally does not register a Service Worker so password-related views and API responses are never cached in a Service Worker cache.
5. **Cache Policies:**
   - `/assets/*` (hashed filenames): `Cache-Control: public, max-age=31536000, immutable`
   - HTML SPA routes: `Cache-Control: no-cache`
   - `/api/*`: `Cache-Control: no-store`

---

## 2. Pre-Deployment Manual Checklist

### Mandatory Launch Blockers

- [ ] **Domain & HTTPS:** Provision production domain and enable valid TLS certificate with HTTP → HTTPS redirect.
- [ ] **Site URL Env Vars:** Set `SITE_URL` and `VITE_SITE_URL` (build-time) to the real `https://` origin.
- [ ] **security.txt Update:** Replace placeholder `Contact`, `Policy`, and `Canonical` values in `public/.well-known/security.txt` and ensure `Expires` remains < 1 year in the future.
- [ ] **Legal Review:** Have owner/counsel review and finalize `/privacy`, `/terms`, and `/security/disclosure`.
- [ ] **License File:** Select and commit an explicit `LICENSE` file in the repository root.
- [ ] **Verify Live Headers:** Run `curl -I https://<your-domain>/` and `curl -I https://<your-domain>/.well-known/security.txt` to confirm `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.

### Optional Improvements

- [ ] Configure `VITE_GITHUB_URL` to surface the official source repository on `/about`.
- [ ] Configure `VITE_SECURITY_EMAIL`, `VITE_PGP_KEY_URL`, and `VITE_PGP_FINGERPRINT` if publishing direct vulnerability disclosure details.
- [ ] Enable privacy-friendly first-party analytics (`VITE_ANALYTICS_ENABLED`, `VITE_ANALYTICS_ENDPOINT`, `VITE_ANALYTICS_REQUIRES_CONSENT`).
- [ ] Enable MFA on hosting, DNS, and GitHub accounts.
- [ ] Perform real-device testing on physical iOS and Android devices and commission an independent security review if required by organizational policy.
