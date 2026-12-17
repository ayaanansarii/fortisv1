# Fortis Testing Methodology & Results (Phase 05)

## 1. Automated Unit & Integration Suite (Vitest + jsdom)

Command: `npm test`
Latest run result: **15 test files passed (15/15), 64 tests passed (64/64)**.

| Suite | Coverage |
| --- | --- |
| `tests/unit/random.test.js` | Web Crypto availability, failure without fallback, bounds checks, 32-bit rejection sampling |
| `tests/unit/validators.test.js` | Password length bounds (8–20), empty pools, impossible configs, passphrase word count (4–7) & separators |
| `tests/unit/passwordGenerator.test.js` | Defaults, min/max lengths, all 15 category combinations, exclusions, candidate rejection retries |
| `tests/unit/passphraseGenerator.test.js` | 7,776-word EFF wordlist, word counts 4–7, separators, capitalization, bonus digits/symbols |
| `tests/unit/entropyAndAnalysis.test.js` | Inclusion-exclusion entropy, passphrase bonus entropy, weak pattern flagging |
| `tests/unit/passwordAnalyzer.test.js` | Empty/Unicode/6400-char inputs, common/l33t/keyboard/sequential/repeat/date detection, attack scenarios |
| `tests/unit/clipboard.test.js` | Explicit copy success, empty input, insecure context, permission denial fallback |
| `tests/unit/emailAndSeo.test.js` | `/robots.txt` and `/sitemap.xml` verification excluding removed `/contact` and `/thank-you` routes |
| `tests/integration/router.test.js` | All 8 active client routes + 404 fallback (including `/contact`) |
| `tests/integration/generatorUI.test.js` | Generation, show/hide, explicit-only copy, clear, <15 advisory, mode switch/leave cleanup |
| `tests/integration/analyzerUI.test.js` | Offline analysis, privacy notice, XSS payload text safety, route-exit state cleanup |
| `tests/integration/phase3Website.test.js` | Per-route SEO tags, `noindex` on 404, consent banner, analytics exclusion on tool routes, Contact link removal |
| `tests/integration/phase4Design.test.js` | System theme detection, manual persistence, 4-link nav + mobile drawer, eager hero visual, non-numeric analyzer label |
| `tests/integration/backendSecurity.test.js` | Security headers, production HTTPS HSTS, `security.txt`, rate limiting, `404` on `/api/contact` and `/api/password` |
| `tests/integration/privacyAndSecurity.test.js` | Zero `Math.random()` in executable code, secret-key storage rejection, zero network calls, `/api/health` |

## 2. Browser, Accessibility, & Performance Verification

- **Cross-Browser Emulation (Headless Google Chrome & Microsoft Edge via CDP)**:
  - Verified password generation, 7-word passphrase generation, offline analyzer evaluation, `localStorage`/`sessionStorage`/`cookie`/URL/console non-leakage, and `0` non-asset network calls on `/generator` and `/analyzer` in both browsers.
  - Verified mobile `375x812` layout, sticky mobile CTA, and mobile drawer toggle with zero horizontal overflow.
- **Responsive Viewport Sweep (Chrome Emulation)**:
  - Verified zero horizontal overflow (`scrollWidth <= innerWidth`) across `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, and `1920px`.
  - *Note:* Emulated browser testing does not replace physical iPhone/Android hardware testing.
- **Automated Accessibility (`axe-core` WCAG 2.2 AA tags)**:
  - **0 violations** across all 9 active views (`/`, `/generator`, `/analyzer`, `/about`, `/resources`, `/privacy`, `/terms`, `/security/disclosure`, and 404) in both dark and light themes (`18` total scans).
  - *Note:* Automated accessibility tools do not catch every cognitive/screen-reader nuance; manual screen-reader verification is recommended before final public launch.
- **Lighthouse (Production Express + Gzip + Lazy Dictionaries + WebP Hero)**:
  - **Desktop Preset**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`FCP: 0.3 s`, `LCP: 0.3 s`, `TBT: 0 ms`, `CLS: 0.045`).
  - **Mobile Preset**: Performance **100**, Accessibility **100**, Best Practices **100**, SEO **100** (`FCP: 1.0 s`, `LCP: 1.1 s`, `TBT: 20 ms`, `CLS: 0.005`).
  - *Condition:* Measured locally against `http://127.0.0.1` production Express server with gzip enabled.
