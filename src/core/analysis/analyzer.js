import { PASSWORD_LIMITS } from '../../config/constants.js';
import { calculateObservedPasswordEntropy } from '../entropy/calculator.js';
import { ensureZxcvbnReady, getZxcvbnEngine } from './zxcvbnEngine.js';

export { ensureZxcvbnReady };

const MAX_ZXCVBN_WINDOW = 128;

const graphemeSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

function splitUnicodeCharacters(value) {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(value), (s) => s.segment);
  }
  return [...value];
}

const COMMON_SEQUENCES = [
  'abcdefghijklmnopqrstuvwxyz',
  'zyxwvutsrqponmlkjihgfedcba',
  '01234567890',
  '09876543210'
];

const KEYBOARD_WALKS = [
  'qwertyuiop',
  'poiuytrewq',
  'asdfghjkl',
  'lkjhgfdsa',
  'zxcvbnm',
  'mnbvcxz',
  '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p',
  'zaq1xsw2cde3vfr4bgt5nhy6mju7ki8lo9p'
];

const COMMON_ROOT_WORDS = [
  'password',
  'passw0rd',
  'admin',
  'administrator',
  'welcome',
  'letmein',
  'qwerty',
  'iloveyou',
  'dragon',
  'monkey',
  'sunshine',
  'princess',
  'football',
  'baseball',
  'trustno1',
  'login',
  'master',
  'secret',
  'summer',
  'winter',
  'spring',
  'autumn',
  'changeme'
];

const LEET_CHAR_MAP = Object.freeze({
  '@': 'a',
  '4': 'a',
  '8': 'b',
  '(': 'c',
  '3': 'e',
  '6': 'g',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  '$': 's',
  '7': 't',
  '+': 't',
  '2': 'z'
});

export const ATTACK_SCENARIOS = Object.freeze([
  {
    id: 'online-throttled',
    label: 'Rate-limited online guessing',
    assumedRateLabel: '100 guesses / hour',
    guessesPerSecond: 100 / 3600
  },
  {
    id: 'offline-slow',
    label: 'Offline guessing (slow hash, e.g., Argon2id / bcrypt)',
    assumedRateLabel: '10,000 guesses / second',
    guessesPerSecond: 1e4
  },
  {
    id: 'offline-fast',
    label: 'Offline guessing (fast hash, e.g., MD5 / unsalted SHA-256)',
    assumedRateLabel: '10,000,000,000 guesses / second',
    guessesPerSecond: 1e10
  }
]);

/**
 * Formats an estimated duration in seconds without claiming absolute certainty.
 * @param {number} seconds
 * @returns {string}
 */
export function formatGuessDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return 'Unknown';
  }
  if (seconds < 1) {
    return 'Less than 1 second';
  }
  if (seconds < 60) {
    const val = Math.round(seconds);
    return `${val} second${val === 1 ? '' : 's'}`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    const val = Math.round(minutes);
    return `${val} minute${val === 1 ? '' : 's'}`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    const val = Math.round(hours);
    return `${val} hour${val === 1 ? '' : 's'}`;
  }
  const days = hours / 24;
  if (days < 30) {
    const val = Math.round(days);
    return `${val} day${val === 1 ? '' : 's'}`;
  }
  const months = days / 30.4375;
  if (months < 12) {
    const val = Math.round(months);
    return `${val} month${val === 1 ? '' : 's'}`;
  }
  const years = days / 365.25;
  if (years < 100) {
    const val = Math.round(years);
    return `${val} year${val === 1 ? '' : 's'}`;
  }
  if (years < 1000) {
    return 'Over 100 years (estimate)';
  }
  return 'Centuries+ under assumed rate (not a guarantee)';
}

/**
 * Estimates guessing resistance across the three standard attack scenarios.
 * @param {number} guesses
 * @returns {Array<{ id: string, label: string, assumedRateLabel: string, estimatedTime: string }>}
 */
export function estimateAttackScenarios(guesses) {
  const safeGuesses = typeof guesses === 'number' && Number.isFinite(guesses) && guesses > 0 ? guesses : 1;
  return ATTACK_SCENARIOS.map((scenario) => ({
    id: scenario.id,
    label: scenario.label,
    assumedRateLabel: scenario.assumedRateLabel,
    estimatedTime: formatGuessDuration(safeGuesses / scenario.guessesPerSecond)
  }));
}

function normalizeLeetAndDiacritics(value) {
  const decomposed = value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let normalized = '';
  let substituted = false;

  for (const ch of decomposed) {
    if (LEET_CHAR_MAP[ch]) {
      normalized += LEET_CHAR_MAP[ch];
      substituted = true;
    } else {
      normalized += ch;
    }
  }

  return { normalized, substituted: substituted || decomposed !== value.toLowerCase() };
}

function hasSequentialPattern(value, minRun = 4) {
  const lower = value.toLowerCase();
  for (let i = 0; i <= lower.length - minRun; i += 1) {
    const slice = lower.slice(i, i + minRun);
    if (COMMON_SEQUENCES.some((seq) => seq.includes(slice))) {
      return true;
    }
  }
  return false;
}

function hasKeyboardPattern(value) {
  const lower = value.toLowerCase();
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const slice = lower.slice(i, i + 4);
    if (KEYBOARD_WALKS.some((walk) => walk.includes(slice))) {
      return true;
    }
  }
  return false;
}

function hasDateOrYearPattern(value) {
  return (
    /(?:19\d{2}|20[0-3]\d)/.test(value) ||
    /(?:0?[1-9]|1[0-2])[-/.](?:0?[1-9]|[12]\d|3[01])/.test(value) ||
    /(?:0?[1-9]|[12]\d|3[01])[-/.](?:0?[1-9]|1[0-2])/.test(value)
  );
}

function hasRepeatedSubstringCycle(value) {
  if (value.length < 6) {
    return false;
  }
  const sample = value.slice(0, 256);
  const doubled = (sample + sample).slice(1, -1);
  return doubled.includes(sample);
}

/**
 * Classifies an entropy/guessing-resistance bit score into a 5-tier strength rating.
 * Used for Phase 01 generator indicators.
 *
 * @param {number} effectiveBits
 * @param {number} length
 * @returns {{ level: string, label: string, score: number }}
 */
export function classifyStrength(effectiveBits, length) {
  if (length === 0 || effectiveBits <= 0) {
    return { level: 'none', label: 'None', score: 0 };
  }
  if (effectiveBits < 36 || length < 8) {
    return { level: 'very-weak', label: 'Very Weak', score: 15 };
  }
  if (effectiveBits < 52) {
    return { level: 'weak', label: 'Weak', score: 35 };
  }
  if (effectiveBits < 70) {
    return { level: 'fair', label: 'Fair', score: 55 };
  }
  if (effectiveBits < 90) {
    return { level: 'strong', label: 'Strong', score: 80 };
  }
  return { level: 'very-strong', label: 'Very Strong', score: 100 };
}

/**
 * Classifies model-based guessing resistance (log10 guesses) into the 5 Fortis tiers,
 * enforcing penalties when predictable patterns are present regardless of character classes.
 *
 * @param {number} guessesLog10
 * @param {number} codepointLength
 * @param {Record<string, boolean>} patterns
 * @returns {{ level: string, label: string, score: number }}
 */
function classifyAnalyzerStrength(guessesLog10, codepointLength, patterns) {
  if (codepointLength === 0) {
    return { level: 'none', label: 'None', score: 0 };
  }

  let tierIndex = 0; // 0: Very Weak, 1: Weak, 2: Fair, 3: Strong, 4: Very Strong
  if (guessesLog10 >= 13.5) {
    tierIndex = 4;
  } else if (guessesLog10 >= 10.5) {
    tierIndex = 3;
  } else if (guessesLog10 >= 8) {
    tierIndex = 2;
  } else if (guessesLog10 >= 6) {
    tierIndex = 1;
  } else {
    tierIndex = 0;
  }

  if (codepointLength < 8) {
    tierIndex = Math.min(tierIndex, guessesLog10 >= 6 ? 1 : 0);
  }

  if (patterns.commonPassword) {
    tierIndex = Math.min(tierIndex, 1);
  }

  const predictableCount = [
    patterns.dictionaryPattern,
    patterns.substitutionPattern,
    patterns.keyboardPattern,
    patterns.sequentialCharacters,
    patterns.repeatedCharacters,
    patterns.dateOrYearPattern
  ].filter(Boolean).length;

  if (predictableCount >= 2 && guessesLog10 < 14) {
    tierIndex = Math.min(tierIndex, 1);
  } else if (predictableCount >= 1 && guessesLog10 < 11) {
    tierIndex = Math.min(tierIndex, 2);
  }

  const TIERS = [
    { level: 'very-weak', label: 'Very Weak', score: 15 },
    { level: 'weak', label: 'Weak', score: 35 },
    { level: 'fair', label: 'Fair', score: 55 },
    { level: 'strong', label: 'Strong', score: 80 },
    { level: 'very-strong', label: 'Very Strong', score: 100 }
  ];

  return TIERS[tierIndex];
}

/**
 * Local analysis for generated passwords and passphrases (used by Generator panels).
 *
 * @param {string} secret
 * @param {{ knownEntropyBits?: number, isPassphrase?: boolean }} [context]
 */
export function analyzeSecret(secret, context = {}) {
  if (typeof secret !== 'string' || secret.length === 0) {
    return {
      length: 0,
      uniqueCharCount: 0,
      categories: { uppercase: false, lowercase: false, numbers: false, special: false },
      entropyBits: 0,
      strength: classifyStrength(0, 0),
      warnings: [],
      recommendations: []
    };
  }

  const codepoints = splitUnicodeCharacters(secret);
  const categories = {
    uppercase: /[A-Z]/.test(secret),
    lowercase: /[a-z]/.test(secret),
    numbers: /[0-9]/.test(secret),
    special: /[^A-Za-z0-9]/.test(secret)
  };

  const uniqueCharCount = new Set(codepoints).size;
  const observed = calculateObservedPasswordEntropy(secret);
  const rawEntropyBits =
    typeof context.knownEntropyBits === 'number' ? context.knownEntropyBits : observed.bits;

  const warnings = [];
  const recommendations = [];
  let penaltyBits = 0;

  if (!context.isPassphrase) {
    if (codepoints.length < PASSWORD_LIMITS.MIN_LENGTH) {
      warnings.push(`Shorter than ${PASSWORD_LIMITS.MIN_LENGTH} characters; vulnerable to rapid brute-force attacks.`);
      penaltyBits += 20;
    } else if (codepoints.length < PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH) {
      recommendations.push(
        `For passwords used as a single authentication factor, Fortis recommends at least ${PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH} characters.`
      );
    }

    if (/(.)\1{2,}/u.test(secret)) {
      warnings.push('Contains 3 or more repeated consecutive characters.');
      penaltyBits += 10;
    }

    if (hasSequentialPattern(secret)) {
      warnings.push('Contains predictable keyboard or sequential character patterns.');
      penaltyBits += 15;
    }

    if (codepoints.length >= 8 && uniqueCharCount < Math.ceil(codepoints.length * 0.45)) {
      warnings.push('Low character variety (many repeated characters).');
      penaltyBits += 10;
    }
  }

  const effectiveBits = Math.max(0, Number((rawEntropyBits - penaltyBits).toFixed(2)));
  const strength = classifyStrength(effectiveBits, codepoints.length);

  return {
    length: codepoints.length,
    uniqueCharCount,
    categories,
    entropyBits: rawEntropyBits,
    strength,
    warnings,
    recommendations
  };
}

/**
 * Full Phase 02 client-side Password Analyzer powered by locally bundled zxcvbn-ts
 * and explicit pattern checks. Never logs, stores, or transmits input passwords.
 *
 * @param {string} password
 */
export function analyzeUserPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return {
      isEmpty: true,
      length: 0,
      utf16Length: 0,
      uniqueCharCount: 0,
      analysisTruncated: false,
      analyzedWindowLength: 0,
      categories: {
        uppercase: false,
        lowercase: false,
        numbers: false,
        special: false,
        unicode: false
      },
      strength: { level: 'none', label: 'None', score: 0 },
      guessingResistance: {
        guesses: 0,
        guessesLog10: 0,
        estimatedBits: 0,
        modelLabel: 'Model-based guessing resistance (zxcvbn-ts + pattern heuristics)'
      },
      patterns: {
        commonPassword: false,
        dictionaryPattern: false,
        repeatedCharacters: false,
        sequentialCharacters: false,
        keyboardPattern: false,
        dateOrYearPattern: false,
        substitutionPattern: false
      },
      findings: [],
      scenarios: [],
      recommendations: []
    };
  }

  const codepoints = splitUnicodeCharacters(password);
  const codepointLength = codepoints.length;
  const uniqueCharCount = new Set(codepoints).size;

  const categories = {
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    numbers: /[0-9]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password) || /\s/.test(password),
    unicode: /[^\x00-\x7F]/.test(password)
  };

  // Cap zxcvbn evaluation window to prevent main-thread stalls on huge inputs
  const analysisTruncated = codepointLength > MAX_ZXCVBN_WINDOW;
  const analysisWindow = analysisTruncated
    ? codepoints.slice(0, MAX_ZXCVBN_WINDOW).join('')
    : password;

  const activeEngine = getZxcvbnEngine();
  const zxcvbnResult = activeEngine
    ? activeEngine.check(analysisWindow)
    : {
        guessesLog10: Math.log10(
          Math.max(10, Math.pow(2, calculateObservedPasswordEntropy(analysisWindow).bits * 0.5))
        ),
        sequence: []
      };
  const { normalized, substituted } = normalizeLeetAndDiacritics(analysisWindow);

  const sequenceMatches = Array.isArray(zxcvbnResult.sequence) ? zxcvbnResult.sequence : [];

  const commonRootHit = COMMON_ROOT_WORDS.some((word) => normalized.includes(word));
  const commonPassword =
    sequenceMatches.some((m) => String(m.dictionaryName ?? '').includes('passwords')) ||
    commonRootHit;

  const dictionaryPattern =
    sequenceMatches.some((m) => m.pattern === 'dictionary') || commonRootHit;

  const substitutionPattern =
    sequenceMatches.some((m) => m.l33t === true) ||
    (substituted && (dictionaryPattern || commonRootHit));

  const repeatedCharacters =
    sequenceMatches.some((m) => m.pattern === 'repeat') ||
    /(.)\1{2,}/u.test(password) ||
    hasRepeatedSubstringCycle(password) ||
    (codepointLength >= 6 && uniqueCharCount <= 3);

  const sequentialCharacters =
    sequenceMatches.some((m) => m.pattern === 'sequence') ||
    hasSequentialPattern(analysisWindow, 3);

  const keyboardPattern =
    sequenceMatches.some((m) => m.pattern === 'spatial') ||
    hasKeyboardPattern(analysisWindow);

  const dateOrYearPattern =
    sequenceMatches.some((m) => m.pattern === 'date') ||
    hasDateOrYearPattern(analysisWindow);

  const patterns = {
    commonPassword,
    dictionaryPattern,
    repeatedCharacters,
    sequentialCharacters,
    keyboardPattern,
    dateOrYearPattern,
    substitutionPattern
  };

  // Adjust guesses downward if repeated substring cycle spans long strings or explicit root+year combos occur
  let adjustedGuessesLog10 = zxcvbnResult.guessesLog10;
  if (hasRepeatedSubstringCycle(password) && codepointLength > 24) {
    adjustedGuessesLog10 = Math.min(adjustedGuessesLog10, 5.5);
  }
  if (commonRootHit && dateOrYearPattern) {
    adjustedGuessesLog10 = Math.min(adjustedGuessesLog10, 6.5);
  }
  if (substitutionPattern && dictionaryPattern && adjustedGuessesLog10 > 8 && codepointLength <= 14) {
    adjustedGuessesLog10 = Math.min(adjustedGuessesLog10, 7.5);
  }

  const adjustedGuesses = Math.max(1, Math.pow(10, adjustedGuessesLog10));
  const estimatedBits = Number((adjustedGuessesLog10 * Math.log2(10)).toFixed(2));
  const strength = classifyAnalyzerStrength(adjustedGuessesLog10, codepointLength, patterns);

  const findings = [];
  if (codepointLength < PASSWORD_LIMITS.MIN_LENGTH) {
    findings.push(`Length is ${codepointLength} characters, below the minimum 8-character baseline.`);
  } else if (codepointLength < PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH) {
    findings.push(
      `Length is ${codepointLength} characters, below the 15+ character recommendation for single-factor passwords.`
    );
  }
  if (commonPassword) {
    findings.push('Matches or contains a commonly used password.');
  }
  if (dictionaryPattern) {
    findings.push('Contains a dictionary word or common name/season pattern.');
  }
  if (substitutionPattern) {
    findings.push('Uses predictable character substitutions (l33t-speak or diacritics, e.g., @ for a, 0 for o) that attackers test automatically.');
  }
  if (keyboardPattern) {
    findings.push('Contains a predictable keyboard walk pattern (e.g., qwerty, asdf).');
  }
  if (sequentialCharacters) {
    findings.push('Contains sequential characters or digits (e.g., abc, 123).');
  }
  if (repeatedCharacters) {
    findings.push('Contains repeated characters or a repeating pattern.');
  }
  if (dateOrYearPattern) {
    findings.push('Contains a predictable date or year pattern.');
  }
  if (analysisTruncated) {
    findings.push(
      `Input exceeds ${MAX_ZXCVBN_WINDOW} characters; pattern analysis evaluated the first ${MAX_ZXCVBN_WINDOW} characters while reporting full length and composition.`
    );
  }
  if (findings.length === 0) {
    findings.push('No common dictionary, keyboard, date, repeat, or substitution patterns detected by local heuristics.');
  }

  const recommendations = [];
  if (codepointLength < PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH || strength.score < 80) {
    recommendations.push(
      `Increase length to at least ${PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH} random characters, or use a randomly generated 5–6+ word passphrase.`
    );
  }
  if (dictionaryPattern || commonPassword || substitutionPattern) {
    recommendations.push(
      'Avoid dictionary words, common passwords, and predictable character substitutions like @ for a or 0 for o.'
    );
  }
  if (keyboardPattern || sequentialCharacters || repeatedCharacters) {
    recommendations.push(
      'Avoid keyboard walks, sequential digits/letters, and repeated character patterns.'
    );
  }
  if (dateOrYearPattern) {
    recommendations.push(
      'Avoid dates, years, names, birthdays, and personal information.'
    );
  }
  recommendations.push(
    'Use a unique password for every account and store credentials in a reputable password manager.'
  );
  recommendations.push(
    'Enable multi-factor authentication (MFA) and use passkeys where supported; strong unique passwords reduce brute-force and reuse risk, but cannot replace phishing-resistant authentication.'
  );
  recommendations.push(
    'Change a password immediately if compromise is suspected or confirmed (routine arbitrary rotation without cause is unnecessary).'
  );

  return {
    isEmpty: false,
    length: codepointLength,
    utf16Length: password.length,
    uniqueCharCount,
    analysisTruncated,
    analyzedWindowLength: analysisWindow.length,
    categories,
    strength,
    guessingResistance: {
      guesses: Math.round(adjustedGuesses),
      guessesLog10: Number(adjustedGuessesLog10.toFixed(2)),
      estimatedBits,
      modelLabel: 'Model-based guessing resistance (not mathematical pool entropy)'
    },
    patterns,
    findings,
    scenarios: estimateAttackScenarios(adjustedGuesses),
    recommendations
  };
}
