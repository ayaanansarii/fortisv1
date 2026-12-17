# Fortis Security & OWASP Audit (Phase 05)

**Reference Standard:** OWASP Top 10:2021 (with explicit attention to software supply chain integrity and exceptional condition / error handling).
**Scope Note:** This audit combines automated test suites, static code inspection, local HTTP header & payload testing, and headless Chrome/Edge browser verification. It is **not** a substitute for an independent third-party penetration test or formal compliance certification.

---

## 1. Cryptographic Security Audit

| Control | Implementation | Verification Status |
| --- | --- | --- |
| CSPRNG source | `crypto.getRandomValues()` in [random.js](file:///c:/Users/igaya/OneDrive/Desktop/Fortis%20(Cyber)/src/core/crypto/random.js) | Implemented and verified |
| Prohibition of `Math.random()` | Verified zero calls across `src/` and `server/` | Implemented and verified |
| Modulo bias elimination | 32-bit unsigned rejection sampling (`limit = 2^32 - (2^32 % max)`) | Implemented and verified |
| Fail-secure behavior | Throws `CryptoUnavailableError` when Web Crypto missing/throws; no fallback | Implemented and verified |
| Unbiased category inclusion | Full-candidate uniform sampling with rejection of candidates omitting any enabled category | Implemented and verified |
| Passphrase independence | Uniform independent draws from 7,776-word EFF Large Wordlist | Implemented and verified |
| Generator entropy math | Exact BigInt inclusion-exclusion for passwords; `N * log2(7776)` + independent bonus bits for passphrases | Implemented and verified |
| User password estimation | Model-based guessing resistance (`zxcvbn-ts` + pattern heuristics) clearly distinguished from pool entropy | Implemented and verified |

**Mathematical Assumptions:**
- Security depends on the browser/OS providing an unpredictable Web Crypto CSPRNG.
- Statistical tests (e.g., uniform distribution checks) detect gross bias defects but do **not** prove cryptographic security on their own.

---

## 2. OWASP Top 10:2021 Evaluation

| Category | Evaluation & Controls Implemented | Status |
| --- | --- | --- |
| **A01: Broken Access Control** | No user accounts or privileged data store. Static serving restricts to `dist/` without directory listing; removed `/contact` and `/api/contact` surfaces return `404`. | Implemented and verified |
| **A02: Cryptographic Failures** | All secret generation runs client-side via Web Crypto; zero secrets stored or transmitted. Production HSTS (`max-age=31536000; includeSubDomains`) enabled over HTTPS; TLS termination required at hosting proxy. | Implemented and verified (HTTPS edge requires hosting config) |
| **A03: Injection** | UI uses `createElement` + `textContent` (zero raw `innerHTML`). `app.js` validates `Host` and XML-escapes `/sitemap.xml` URLs. No SQL/NoSQL database or contact email renderer exists. | Implemented and verified |
| **A04: Insecure Design** | Zero-persistence privacy-first design; no password or contact submission APIs; rate limiting on `/api/*`. | Implemented and verified |
| **A05: Security Misconfiguration** | Strict CSP (`default-src 'self'`, no `unsafe-inline`/`unsafe-eval`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `x-powered-by` disabled, `Cache-Control: no-store` on `/api/*`. | Implemented and verified |
| **A06: Vulnerable and Outdated Components** | `npm audit --omit=dev` reports **0** production vulnerabilities (`express`, `@zxcvbn-ts/*`, `@fontsource/*`). `npm audit` reports **3** dev-only vulnerabilities (`1` moderate, `2` critical) in `vitest` (`3.2.7`) transitive packages (`@vitest/mocker`, `tinypool`), requiring a breaking `vitest@5.1.2` upgrade; dev packages are never shipped to production. | Verified with known dev-only caveat |
| **A07: Identification and Authentication Failures** | Fortis has no user accounts, login, or session tokens. | Not applicable |
| **A08: Software and Data Integrity Failures** | `package-lock.json` committed; all JS, fonts, wordlists, and dictionaries self-hosted (zero external CDNs). | Implemented and verified |
| **A09: Security Logging and Monitoring Failures** | Request bodies and secrets are never logged. Application-level structured security telemetry and centralized infrastructure log alerting depend on the chosen production host. | Implemented locally; host monitoring requires owner config |
| **A10: Server-Side Request Forgery (SSRF)** | Backend makes no user-controlled outbound requests; optional webhook/CAPTCHA URLs come solely from server environment variables. | Implemented and verified |
| **Exceptional Conditions & Error Handling** | `errorHandler.js` maps malformed JSON (`400`), oversized payloads > 8 KB (`413`), unsupported media (`415`), rate-limit (`429`), and unconfigured email (`503`), suppressing stack traces in `NODE_ENV=production`. Socket/request timeouts (`10s`/`15s`) mitigate slowloris connections. | Implemented and verified |

---

## 3. Authorized Local Security Testing Summary

Verified via automated tests ([backendSecurity.test.js](file:///c:/Users/igaya/OneDrive/Desktop/Fortis%20(Cyber)/tests/integration/backendSecurity.test.js), [analyzerUI.test.js](file:///c:/Users/igaya/OneDrive/Desktop/Fortis%20(Cyber)/tests/integration/analyzerUI.test.js), [emailAndSeo.test.js](file:///c:/Users/igaya/OneDrive/Desktop/Fortis%20(Cyber)/tests/unit/emailAndSeo.test.js)):
- XSS & HTML injection payloads in Analyzer (rendered strictly as text).
- Rate limiting (`429`) on `/api/*`, `404` on removed `/api/contact` and nonexistent `/api/password`, and stack-trace-free error handling.
