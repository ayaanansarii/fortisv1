import { describe, expect, it, vi } from 'vitest';
import { analyzeUserPassword } from '../../src/core/analysis/analyzer.js';
import { calculatePassphraseEntropy, calculatePasswordEntropy } from '../../src/core/entropy/calculator.js';
import { buildCharacterPools } from '../../src/core/password/charsets.js';

describe('core/analysis/analyzer (Phase 02)', () => {
  it('handles empty and non-string analyzer inputs cleanly', () => {
    for (const emptyInput of ['', null, undefined]) {
      const result = analyzeUserPassword(emptyInput);
      expect(result.isEmpty).toBe(true);
      expect(result.strength.level).toBe('none');
      expect(result.scenarios).toHaveLength(0);
    }
  });

  it('flags weak, common, l33t, and predictable all-category passwords without rating them strong', () => {
    for (const weakPw of ['password123', 'P@ssw0rd123!', 'Summer2024!', 'Admin@2025']) {
      const result = analyzeUserPassword(weakPw);
      expect(['very-weak', 'weak']).toContain(result.strength.level);
      expect(result.patterns.dictionaryPattern || result.patterns.commonPassword).toBe(true);
    }

    const leetResult = analyzeUserPassword('P@ssw0rd123!');
    expect(leetResult.patterns.substitutionPattern).toBe(true);

    const dateResult = analyzeUserPassword('Summer2024!');
    expect(dateResult.patterns.dateOrYearPattern).toBe(true);
  });

  it('detects keyboard patterns, sequential patterns, and repeated characters', () => {
    const kb = analyzeUserPassword('Qwerty123!');
    expect(kb.patterns.keyboardPattern || kb.patterns.commonPassword).toBe(true);
    expect(['very-weak', 'weak']).toContain(kb.strength.level);

    const walk = analyzeUserPassword('1qaz2wsx3edc');
    expect(walk.patterns.keyboardPattern).toBe(true);

    const seq = analyzeUserPassword('Abcdef1234!');
    expect(seq.patterns.sequentialCharacters).toBe(true);

    const rep = analyzeUserPassword('aaaaaa1111');
    expect(rep.patterns.repeatedCharacters).toBe(true);
    expect(rep.strength.level).toBe('very-weak');
  });

  it('penalizes long but predictable repeated passwords', () => {
    const longPredictable = 'p@ssw0rd'.repeat(10); // 80 chars
    const result = analyzeUserPassword(longPredictable);
    expect(result.length).toBe(80);
    expect(result.patterns.repeatedCharacters).toBe(true);
    expect(['very-weak', 'weak']).toContain(result.strength.level);
  });

  it('handles Unicode inputs accurately by codepoint length', () => {
    const emojiPw = analyzeUserPassword('🔐🔑🛡️1234!');
    expect(emojiPw.length).toBe(8);
    expect(emojiPw.categories.unicode).toBe(true);

    const umlaut = analyzeUserPassword('Pässwörd123!');
    expect(umlaut.categories.unicode).toBe(true);
    expect(umlaut.patterns.sequentialCharacters).toBe(true);
    expect(umlaut.patterns.substitutionPattern).toBe(true);
  });

  it('handles extremely long inputs safely without stalling', () => {
    const huge = 'aB3!xY9@qW2#mN7$'.repeat(400); // 6,400 chars
    const start = Date.now();
    const result = analyzeUserPassword(huge);
    const elapsedMs = Date.now() - start;

    expect(elapsedMs).toBeLessThan(1000);
    expect(result.length).toBe(6400);
    expect(result.analysisTruncated).toBe(true);
    expect(result.patterns.repeatedCharacters).toBe(true);
  });

  it('provides three transparent attack scenarios without exaggerated security claims', () => {
    const result = analyzeUserPassword('CorrectHorseBatteryStaple99!');
    expect(result.scenarios).toHaveLength(3);
    expect(result.scenarios.map((s) => s.id)).toEqual([
      'online-throttled',
      'offline-slow',
      'offline-fast'
    ]);
    for (const s of result.scenarios) {
      expect(s.assumedRateLabel.length).toBeGreaterThan(0);
      expect(s.estimatedTime).not.toMatch(/unhackable|impossible to crack|100% secure/i);
    }
    expect(result.guessingResistance.modelLabel).toMatch(/not mathematical pool entropy/i);
  });

  it('accounts for exclusions in generated password entropy and zero bonus for deterministic passphrase formatting', () => {
    const fullPools = buildCharacterPools({
      uppercase: true,
      lowercase: true,
      numbers: true,
      special: true,
      excludeAmbiguous: false,
      excludeConfusingSymbols: false
    });
    const filteredPools = buildCharacterPools({
      uppercase: true,
      lowercase: true,
      numbers: true,
      special: true,
      excludeAmbiguous: true,
      excludeConfusingSymbols: true
    });

    const fullEntropy = calculatePasswordEntropy(16, fullPools.categories);
    const filteredEntropy = calculatePasswordEntropy(16, filteredPools.categories);
    expect(filteredEntropy.poolSize).toBeLessThan(fullEntropy.poolSize);
    expect(filteredEntropy.exactBits).toBeLessThan(fullEntropy.exactBits);

    const ppEntropy = calculatePassphraseEntropy({
      wordCount: 6,
      wordlistSize: 7776,
      includeNumber: false,
      includeSymbol: false
    });
    expect(ppEntropy.bonusEntropyBits).toBe(0);
    expect(ppEntropy.bits).toBeCloseTo(6 * Math.log2(7776), 1);
  });

  it('makes zero network requests during user password analysis', () => {
    const fetchSpy = vi.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy;

    try {
      analyzeUserPassword('Tr0ub4dor&3!2025');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
