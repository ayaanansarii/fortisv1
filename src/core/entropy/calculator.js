/**
 * Computes integer power base^exp using BigInt for exact combinatorial counts.
 * @param {number} base
 * @param {number} exp
 * @returns {bigint}
 */
function bigIntPow(base, exp) {
  let result = 1n;
  const bigBase = BigInt(base);
  for (let i = 0; i < exp; i += 1) {
    result *= bigBase;
  }
  return result;
}

/**
 * Computes log2 of a positive BigInt accurately to IEEE 754 double precision.
 * @param {bigint} value
 * @returns {number}
 */
function log2BigInt(value) {
  if (value <= 0n) {
    return 0;
  }
  const bitLength = value.toString(2).length;
  // Scale down to top 53 bits if larger than Number.MAX_SAFE_INTEGER
  if (bitLength <= 53) {
    return Math.log2(Number(value));
  }
  const shift = bitLength - 53;
  const topBits = Number(value >> BigInt(shift));
  return Math.log2(topBits) + shift;
}

/**
 * Calculates password entropy for uniform selection over `poolSize^length`
 * and exact combinatorial entropy under the constraint that every enabled category
 * appears at least once (via inclusion-exclusion).
 *
 * @param {number} length
 * @param {Array<{ key: string, chars: string }>} categories
 * @returns {{
 *   poolSize: number,
 *   unconstrainedBits: number,
 *   exactBits: number,
 *   bits: number
 * }}
 */
export function calculatePasswordEntropy(length, categories) {
  if (!Number.isInteger(length) || length < 1 || !Array.isArray(categories) || categories.length === 0) {
    return {
      poolSize: 0,
      unconstrainedBits: 0,
      exactBits: 0,
      bits: 0
    };
  }

  const sizes = categories.map((c) => (typeof c.chars === 'string' ? c.chars.length : 0));
  const poolSize = sizes.reduce((acc, s) => acc + s, 0);

  if (poolSize <= 1 || sizes.some((s) => s === 0) || length < sizes.length) {
    return {
      poolSize,
      unconstrainedBits: 0,
      exactBits: 0,
      bits: 0
    };
  }

  const unconstrainedBits = length * Math.log2(poolSize);

  // Inclusion-exclusion over subsets of required categories (k <= 4 => <= 16 subsets)
  const k = sizes.length;
  let validCount = 0n;
  const subsetCount = 1 << k;

  for (let mask = 0; mask < subsetCount; mask += 1) {
    let excludedSize = 0;
    let bitsSet = 0;

    for (let i = 0; i < k; i += 1) {
      if ((mask & (1 << i)) !== 0) {
        excludedSize += sizes[i];
        bitsSet += 1;
      }
    }

    const remainingSize = poolSize - excludedSize;
    const term = remainingSize > 0 ? bigIntPow(remainingSize, length) : 0n;

    if (bitsSet % 2 === 0) {
      validCount += term;
    } else {
      validCount -= term;
    }
  }

  const exactBits = validCount > 1n ? log2BigInt(validCount) : 0;

  return {
    poolSize,
    unconstrainedBits: Number(unconstrainedBits.toFixed(2)),
    exactBits: Number(exactBits.toFixed(2)),
    bits: Number(exactBits.toFixed(2))
  };
}

/**
 * Calculates passphrase entropy from independent uniform selection parameters.
 * Note: Deterministic capitalization (e.g., Title Case on every word) adds 0 bits of entropy.
 *
 * @param {{
 *   wordCount: number,
 *   wordlistSize: number,
 *   includeNumber?: boolean,
 *   numberPoolSize?: number,
 *   includeSymbol?: boolean,
 *   symbolPoolSize?: number
 * }} params
 * @returns {{
 *   bitsPerWord: number,
 *   wordEntropyBits: number,
 *   bonusEntropyBits: number,
 *   bits: number
 * }}
 */
export function calculatePassphraseEntropy({
  wordCount,
  wordlistSize,
  includeNumber = false,
  numberPoolSize = 0,
  includeSymbol = false,
  symbolPoolSize = 0
}) {
  if (
    !Number.isInteger(wordCount) ||
    wordCount < 1 ||
    !Number.isInteger(wordlistSize) ||
    wordlistSize < 2
  ) {
    return {
      bitsPerWord: 0,
      wordEntropyBits: 0,
      bonusEntropyBits: 0,
      bits: 0
    };
  }

  const bitsPerWord = Math.log2(wordlistSize);
  const wordEntropyBits = wordCount * bitsPerWord;

  let bonusEntropyBits = 0;
  if (includeNumber && numberPoolSize > 1) {
    bonusEntropyBits += Math.log2(numberPoolSize);
  }
  if (includeSymbol && symbolPoolSize > 1) {
    bonusEntropyBits += Math.log2(symbolPoolSize);
  }

  const totalBits = wordEntropyBits + bonusEntropyBits;

  return {
    bitsPerWord: Number(bitsPerWord.toFixed(2)),
    wordEntropyBits: Number(wordEntropyBits.toFixed(2)),
    bonusEntropyBits: Number(bonusEntropyBits.toFixed(2)),
    bits: Number(totalBits.toFixed(2))
  };
}

/**
 * Estimates entropy of an arbitrary user-entered password based on its observed character classes.
 * Used as a baseline heuristic for password analysis (Phase 01 foundation).
 *
 * @param {string} password
 * @returns {{ poolSize: number, bits: number }}
 */
export function calculateObservedPasswordEntropy(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return { poolSize: 0, bits: 0 };
  }

  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;

  if (poolSize === 0) {
    return { poolSize: 0, bits: 0 };
  }

  const bits = password.length * Math.log2(poolSize);
  return {
    poolSize,
    bits: Number(bits.toFixed(2))
  };
}
