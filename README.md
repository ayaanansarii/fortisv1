# Fortis

Fortis is a free, privacy-first cryptographic password generator, Diceware passphrase generator, and local password security analyzer built with Semantic HTML5, CSS3, ES-module Vanilla JavaScript, Vite, Web Crypto API, and a hardened Node.js/Express.js production server.

## Project Goals

- **Problem Statement:** Users frequently create short, predictable, and reused passwords that are vulnerable to brute-force, dictionary, and credential-stuffing attacks.
- **Objective:** Provide an accessible, fast, cryptographically sound tool for generating strong passwords/passphrases and understanding password weaknesses entirely in browser memory without transmitting secrets.

## Key Capabilities

- **Cryptographically Secure Password Generator (`/generator`)**:
  - Uses `crypto.getRandomValues()` exclusively with 32-bit rejection sampling to prevent modulo bias.
  - Fails securely (`CryptoUnavailableError`) if Web Crypto is unavailable—never falls back to `Math.random()`.
  - Supports 8–20 characters (default 16), category guarantees (`A–Z`, `a–z`, `0–9`, special) via unbiased candidate rejection sampling, readability exclusions (`Il1O0` and visually confusing symbols), Show/Hide, Copy (explicit user click with manual fallback), Clear, and exact BigInt inclusion-exclusion entropy calculation.
- **Diceware Passphrase Generator (`/generator`)**:
  - Adjustable 4–7 words (default 6) drawn independently from the locally bundled 7,776-word EFF Large Wordlist (CC BY 3.0).
  - Customizable separators, optional capitalization (0 bits added), random 2-digit number, and random symbol, with no 20-character cap.
- **Offline Password Security Analyzer (`/analyzer`)**:
  - Powered by locally bundled `@zxcvbn-ts/core` + common/English dictionaries loaded lazily on demand (zero external CDN or breach-API calls).
  - Classifies strength (`Very Weak` to `Very Strong`), detects common passwords, dictionary words, l33t substitutions, keyboard walks, sequences, repeats, and dates/years, and reports transparent attack-rate scenarios distinct from mathematical generator entropy.
- **Website, Legal, SEO, & Hardened Backend**:
  - Routes: `/`, `/generator`, `/analyzer`, `/about`, `/resources`, `/privacy`, `/terms`, `/security/disclosure`, and `404`.
  - Self-hosted `@fontsource/plus-jakarta-sans` & `@fontsource/jetbrains-mono` with dark/light themes, WCAG 2.2 AA accessibility support, RFC 9116 `/.well-known/security.txt`, dynamic `/robots.txt` and `/sitemap.xml`, and privacy-friendly analytics (disabled by default, excluded from `/generator` and `/analyzer`).

## Local Development & Production Commands

```bash
# Install dependencies
npm install

# Start Vite development server (http://127.0.0.1:5173)
npm run dev

# Run automated unit and integration test suite
npm test

# Build optimized production bundle into dist/
npm run build

# Start production Express server (http://127.0.0.1:3000)
npm start
```

## Documentation

- [Architecture & Data Flows](docs/ARCHITECTURE.md)
- [Security Controls & Methodology](docs/SECURITY.md)
- [Security & OWASP Audit](docs/SECURITY-AUDIT.md)
- [Testing Methodology & Results](docs/TESTING.md)
- [Deployment & Pre-Launch Checklist](docs/DEPLOYMENT.md)
- [Complete Project Report](docs/PROJECT-REPORT.md)
- [Wordlist Attribution](docs/WORDLIST_LICENSE.md)
- [Vulnerability Disclosure Policy](SECURITY.md)

## License

> License selection (`LICENSE` file) is pending owner choice prior to public distribution. Bundled third-party assets retain their respective licenses (EFF Large Wordlist: CC BY 3.0; `@zxcvbn-ts`, `@fontsource`, `express`).
