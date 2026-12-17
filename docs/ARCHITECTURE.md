# Fortis System Architecture

## 1. Overview & Separation of Concerns

Fortis separates all secret-handling logic (strictly client-side) from static web delivery and security headers (Node.js/Express).

```text
├── public/                 Static assets, images/, favicons, manifest, theme-init.js, .well-known/security.txt
├── server/
│   ├── app.js              Express app: security headers, gzip, static cache policies, SEO, SPA fallback
│   ├── index.js            Server entry point with socket/header/keepalive timeouts
│   ├── config/security.js  CSP, HSTS (production HTTPS only), X-Frame-Options, Referrer/Permissions-Policy
│   └── middleware/         gzip compression, in-memory rateLimit, safe errorHandler
├── src/
│   ├── assets/wordlists/   EFF Large Wordlist (7,776 words, CC BY 3.0)
│   ├── components/         Header, footer, consent banner, generator & analyzer panels
│   ├── config/             Constants, client security policy, runtime site config
│   ├── core/
│   │   ├── analysis/       zxcvbnEngine (lazy loader) & analyzer heuristics
│   │   ├── crypto/         Web Crypto wrapper with 32-bit rejection sampling
│   │   ├── entropy/        BigInt inclusion-exclusion & passphrase entropy math
│   │   ├── passphrase/     Lazy EFF wordlist loader & Diceware generator
│   │   ├── password/       Character pools & unbiased candidate rejection generator
│   │   └── validation/     Strict input & configuration validators
│   ├── pages/              Home, Generator, Analyzer, About, Resources, Legal, Disclosure, and 404 pages
│   ├── services/           Optional privacy-friendly analytics (disabled by default)
│   ├── state/              Non-sensitive preferences and optional consent state
│   ├── styles/             Design tokens (dark/light), reset, layout, component styles
│   └── utils/              Clipboard helper, safe DOM builder, SVG icons, scroll motion, SEO metadata
└── tests/                  15 Vitest unit and integration suites (64 tests)
```

## 2. Client-Side Password Generation Flow

```mermaid
flowchart TD
  U["User adjusts options & clicks Generate"] --> V["validatePasswordOptions()"]
  V -->|Invalid / empty pool| E["Show ValidationError banner (no generation)"]
  V -->|Valid| C{"Web Crypto getRandomValues available?"}
  C -->|No| F["Throw CryptoUnavailableError (no fallback)"]
  C -->|Yes| S["Sample length chars via 32-bit rejection sampling"]
  S --> R{"Contains every enabled category?"}
  R -->|No| S
  R -->|Yes| ENT["Compute exact BigInt inclusion-exclusion entropy"]
  ENT --> UI["Store in temporary JS variable & render masked input"]
  UI -->|Clear / Switch Mode / Route Leave| CLR["Zero JS reference & reset DOM input"]
```

## 3. Client-Side Password Analyzer Flow

```mermaid
flowchart TD
  A["User navigates to /analyzer"] --> LAZY["Lazy-load bundled zxcvbn-ts dictionaries"]
  I["User types password in masked input"] --> H["Local checks: codepoint length, repeats, walks, dates, l33t"]
  LAZY --> Z["Offline zxcvbn-ts evaluation (capped at 128-char window)"]
  H --> C["Combine pattern penalties + model guesses"]
  Z --> C
  C --> OUT["Render 5-tier strength ring, metrics, attack scenarios & guidance"]
  I -->|No fetch / no storage / no logs| P["Zero network transmission"]
```
