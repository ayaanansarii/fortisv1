# Fortis — Complete Project Report

## 1. Problem Statement & Objective

Users frequently rely on short, predictable, or reused passwords, leaving accounts exposed to brute-force cracking, dictionary attacks, and credential stuffing. **Fortis** addresses this problem by delivering a free, privacy-first web application that generates cryptographically random passwords and Diceware passphrases and analyzes existing passwords entirely inside local browser memory—never transmitting or persisting secrets.

## 2. Scope & Technologies Used

- **Frontend:** Semantic HTML5, CSS3 design system (`dark` and `light` themes), ES-module Vanilla JavaScript, self-hosted `@fontsource/plus-jakarta-sans` and `@fontsource/jetbrains-mono`.
- **Cryptography & Analysis:** Browser Web Crypto API (`crypto.getRandomValues()`), locally bundled 7,776-word EFF Large Wordlist (CC BY 3.0), locally bundled `@zxcvbn-ts/core` + English/common dictionaries.
- **Build & Test:** Vite 6, Vitest 3, jsdom, `axe-core`, Lighthouse.
- **Backend:** Node.js + Express 5 (gzip compression, security headers, rate limiting, SEO endpoints, `/api/health`).

## 3. Core Algorithms & Security Concepts

- **CSPRNG & Modulo-Bias Elimination:** `getSecureRandomInt(max)` draws 32-bit unsigned integers via `crypto.getRandomValues()` and rejects values `>= 2^32 - (2^32 % max)`. No fallback to `Math.random()` exists.
- **Unbiased Password Generation:** Candidate strings of length `L` (`8–20`, default `16`) are drawn uniformly from the active character pool and rejected unless every enabled category is present, guaranteeing uniform selection across all valid constrained passwords.
- **Passphrase Generation:** Selects `4–7` words (default `6`) independently from the 7,776-word EFF wordlist (~12.925 bits/word) with optional separator, capitalization (0 bits added), random 2-digit number, and random symbol.
- **Entropy vs. Guessing Resistance:** Generator panels display exact combinatorial entropy (via BigInt inclusion-exclusion) or independent wordlist entropy. The `/analyzer` panel explicitly displays **model-based guessing resistance** (`zxcvbn-ts` + pattern detectors for repeats, keyboard walks, sequences, dates/years, and l33t substitutions) and three attack-rate scenarios without overstating security.
- **Privacy Architecture:** Zero secret storage in Web Storage, cookies, URLs, console logs, or server logs; zero breach-API lookups; analytics disabled by default and strictly excluded from `/generator` and `/analyzer`.

## 4. Verification Summary

- **Automated Tests:** 15 Vitest suites, 64 tests passing.
- **Cross-Browser E2E (Chrome & Edge):** Verified local generation, passphrase generation, offline analysis, zero secret storage/console/network leakage, and mobile layouts.
- **Accessibility (`axe-core` WCAG 2.2 AA):** 0 violations across 18 route/theme scans.
- **Lighthouse (Local Production Express):** 100 Performance / 100 Accessibility / 100 Best Practices / 100 SEO on both Desktop (`0.3 s` LCP) and Mobile (`1.1 s` LCP).

## 5. Known Limitations & Future Enhancements

- JavaScript runtimes do not expose deterministic RAM erasure after garbage collection; OS clipboards remain managed by the host OS after copying.
- Fortis does not perform breach-database checks and has not undergone independent external security certification or penetration testing.
- Testing used Chrome/Edge desktop and mobile emulation; physical iOS/Android hardware testing remains recommended prior to launch.
- Future enhancements: Optional client-side k-anonymity breach check (explicitly opt-in if ever desired), multi-language analyzer dictionaries, and shared Redis/edge rate-limiting store for horizontally scaled deployments.

## 6. References

- NIST Special Publication 800-63B — *Digital Identity Guidelines: Authentication and Lifecycle Management*
- OWASP Top 10:2021 & OWASP Authentication Cheat Sheet
- W3C Web Cryptography API Specification & WCAG 2.2 AA Guidelines
- Electronic Frontier Foundation (EFF) — *New Wordlists for Random Passphrases* (CC BY 3.0)
- RFC 9116 — *A File Format to Aid in Security Vulnerability Disclosure (`security.txt`)*
