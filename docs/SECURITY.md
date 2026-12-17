# Security Architecture Decisions

## 1. Cryptographic Randomness (`src/core/crypto/random.js`)

- **CSPRNG Source**: Exclusively `crypto.getRandomValues()` via the browser Web Crypto API.
- **No Insecure Fallback**: If `crypto.getRandomValues()` is missing or throws, Fortis throws `CryptoUnavailableError` and displays an error banner. Non-cryptographic PRNGs are strictly prohibited.
- **Unbiased Integer Selection**: `getSecureRandomInt(max)` uses 32-bit unsigned rejection sampling (`limit = 2^32 - (2^32 % max)`) to eliminate modulo bias completely.

## 2. Unbiased Password Generation (`src/core/password/generator.js`)

- Fortis samples full candidate strings uniformly from the combined active character pool and rejects any candidate missing an enabled category. Every valid password containing all enabled categories has identical selection probability.

## 3. Entropy & Guessing Resistance Methodology (`src/core/entropy/calculator.js`, `src/core/analysis/analyzer.js`)

### Generated Passwords & Passphrases (Mathematical Entropy)
- **Passwords**: Computes exact constrained combinatorial entropy via BigInt inclusion-exclusion over enabled character categories (respecting `excludeAmbiguous` and `excludeConfusingSymbols`), alongside unconstrained `L * log2(N)`.
- **Passphrases**: Computes `wordCount * log2(7776)` plus exact `log2` contributions from optional independent random numbers (`100` choices) and symbols (`11` choices). Deterministic capitalization and manually chosen separators add `0` bits and are never counted toward random entropy.

### User-Entered Passwords (Model-Based Guessing Resistance)
- User-chosen passwords are **never** evaluated using naive character-pool entropy (`L * log2(pool)`), because humans follow predictable patterns that dramatically reduce effective search space.
- `/analyzer` runs locally bundled `@zxcvbn-ts/core` (`@zxcvbn-ts/language-common` + `@zxcvbn-ts/language-en`) combined with deterministic pattern detectors (common passwords, dictionary matches, l33t/diacritic substitutions, keyboard walks, sequences, repeated characters/cycles, and dates/years).
- **Attack Scenarios**: Guessing resistance estimates use three transparent assumed rates:
  - Rate-limited online guessing: `100 guesses / hour`
  - Offline slow hash (e.g., Argon2id / bcrypt): `10,000 guesses / second`
  - Offline fast hash (e.g., MD5 / unsalted SHA-256): `10,000,000,000 guesses / second`
- **Limitations**: Model estimates are approximations, not guarantees. Actual attack resistance depends on attacker budget, hardware, hashing work factor, rate limiting, and prior data-breach exposure. Fortis does not perform remote breach checks.

## 4. Privacy, Input Hygiene, & Clipboard Boundaries

- **Zero Secret Persistence or Transmission**: Passwords, passphrases, and analyzer inputs are never sent to servers, analytics, error trackers, console logs, Web Storage, cookies, or URLs.
- **Input Hygiene**: Password and analyzer fields set `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, and `spellcheck="false"`.
- **No Inline Script/Style Execution**: Dynamic UI state uses `dataset` attributes and external CSS rules rather than `element.style` or `innerHTML` interpolation.
- **Clipboard Honesty**: Clipboard writes occur only on explicit **Copy** clicks with manual fallback if denied/unavailable; Fortis does not claim it can securely erase the OS clipboard.

## 5. HTTP Security Headers & Hosting Configuration (`server/config/security.js`)

Express emits the following headers on all responses:
- `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` — emitted **only** when `NODE_ENV=production` and the request is HTTPS (`req.secure`, verified `X-Forwarded-Proto: https` with `TRUST_PROXY=true`, or `FORCE_HSTS=true`).

### Hosting & Verification Checklist
- When deploying behind a TLS-terminating reverse proxy (Nginx, Caddy, Cloudflare, AWS ALB, Render, Fly.io), set `NODE_ENV=production` and `TRUST_PROXY=true` (or configure HSTS/TLS redirects directly at the edge proxy).
- If hosting statically without the Express server (e.g., Cloudflare Pages, Netlify, Vercel, S3+CloudFront), mirror all headers from `server/config/security.js` in the platform's `_headers` / `vercel.json` / CDN response-header policy.
- Replace all placeholder URLs and email addresses in `public/.well-known/security.txt` before production launch.
- Verify deployed headers with:
  ```bash
  curl -I https://your-production-domain.example/
  curl -I https://your-production-domain.example/.well-known/security.txt
  ```

## 6. Minimal Server Surface (`server/`)

- **No Password or Contact APIs**: No backend endpoint accepts or processes user passwords, analyzer inputs, or contact form submissions.
- **Hardened Static & Health Delivery**: Express disables `X-Powered-By`, enforces strict CSP/security headers, applies rate limiting and request/socket timeouts, and suppresses production error stack traces.
