# Security Policy

## Reporting a Vulnerability

Fortis publishes a machine-readable vulnerability disclosure template at `/.well-known/security.txt` ([public/.well-known/security.txt](public/.well-known/security.txt)) following RFC 9116.

> **Pre-Deployment Notice:** Placeholder values (`security@example.com` and `https://example.com/...`) in `public/.well-known/security.txt` must be replaced by the site owner with verified production contact details prior to public launch.

### Reporting Guidelines

- Report suspected vulnerabilities privately through the verified security contact listed in `/.well-known/security.txt` (or via `/security/disclosure` once configured).
- Do not include real user passwords, personal credentials, or sensitive private data in vulnerability reports.
- Do not test against production users, attempt denial-of-service, or access data belonging to others.

## Security Architecture Summary

- **Client-Side Cryptography:** Password and passphrase generation runs locally via `crypto.getRandomValues()` with 32-bit rejection sampling (`src/core/crypto/random.js`) and zero fallback to `Math.random()`.
- **Offline Password Analysis:** Password evaluation runs locally using bundled `@zxcvbn-ts/core` and language dictionaries (`src/core/analysis/analyzer.js`) with zero remote API or breach-database requests.
- **Zero Secret Persistence:** Secrets remain in temporary memory only and are cleared on explicit Clear, mode switch, route exit, or `pagehide`.
- **Hardened Server Surface:** Express serves static assets, security headers (strict CSP without `unsafe-inline`/`unsafe-eval`, production HTTPS-only HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`), and a rate-limited `/api/health` endpoint. No password-related or contact backend endpoints exist.

For full audit details, see [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).
For technical architecture controls, see [docs/SECURITY.md](docs/SECURITY.md).
