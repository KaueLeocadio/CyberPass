/**
 * Statistical utility for randomness tests.
 * Inspired by NIST SP 800-22
 */

export const frequencyTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  if (n === 0) return { pValue: 0, passed: false, statistic: 0 };

  // Convert 0 to -1 and 1 to 1
  const s = bits.reduce((acc, bit) => acc + (bit === 1 ? 1 : -1), 0);
  const sObs = Math.abs(s) / Math.sqrt(n);
  
  // Complementary error function approximation
  const pValue = erfc(sObs / Math.sqrt(2));
  
  return {
    pValue,
    passed: pValue >= 0.01, // Standard significance level
    statistic: sObs
  };
};

export const runsTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  if (n === 0) return { pValue: 0, passed: false, statistic: 0 };

  const pi = bits.reduce((a, b) => a + b, 0) / n;
  
  // Pre-test: Frequency test must not fail too badly
  if (Math.abs(pi - 0.5) >= (2 / Math.sqrt(n))) {
    return { pValue: 0, passed: false, statistic: 0 };
  }

  let obsRuns = 1;
  for (let i = 0; i < n - 1; i++) {
    if (bits[i] !== bits[i + 1]) {
      obsRuns++;
    }
  }

  const numerator = Math.abs(obsRuns - 2 * n * pi * (1 - pi));
  const denominator = 2 * Math.sqrt(2 * n) * pi * (1 - pi);
  const pValue = erfc(numerator / denominator);

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: obsRuns
  };
};

export const blockFrequencyTest = (bits: number[], blockSize: number = 128): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  if (n < blockSize) return { pValue: 0, passed: false, statistic: 0 };

  const numBlocks = Math.floor(n / blockSize);
  let chiSquared = 0;

  for (let i = 0; i < numBlocks; i++) {
    let blockSum = 0;
    for (let j = 0; j < blockSize; j++) {
      blockSum += bits[i * blockSize + j];
    }
    const pi = blockSum / blockSize;
    chiSquared += Math.pow(pi - 0.5, 2);
  }

  chiSquared *= 4 * blockSize;
  
  // P-value is igamc(numBlocks/2, chiSquared/2)
  const pValue = chi2PValue(chiSquared, numBlocks);

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

export const longestRunOfOnesTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  
  // NIST parameters for different sequence lengths
  let M: number, K: number, pi: number[], v: number[];
  
  if (n < 128) {
    // Sequence too short for this test
    return { pValue: 1, passed: true, statistic: 0 };
  } else if (n < 6272) {
    // Case: n < 6272, M=8
    M = 8;
    K = 3;
    v = [0, 0, 0, 0]; // Bins: <=1, 2, 3, >=4
    pi = [0.2148, 0.3672, 0.2305, 0.1875];
  } else if (n < 750000) {
    // Case: 6272 <= n < 750000, M=128
    M = 128;
    K = 5;
    v = [0, 0, 0, 0, 0, 0]; // Bins: <=4, 5, 6, 7, 8, >=9
    pi = [0.1174, 0.2430, 0.2493, 0.1752, 0.1027, 0.1124];
  } else {
    // Case: n >= 750000, M=10000
    M = 10000;
    K = 6;
    v = [0, 0, 0, 0, 0, 0, 0]; // Bins: <=10, 11, 12, 13, 14, 15, >=16
    pi = [0.0882, 0.2092, 0.2483, 0.1933, 0.1208, 0.0675, 0.0727];
  }

  const numBlocks = Math.floor(n / M);
  
  for (let i = 0; i < numBlocks; i++) {
    let maxRun = 0;
    let currentRun = 0;
    for (let j = 0; j < M; j++) {
      if (bits[i * M + j] === 1) {
        currentRun++;
        if (currentRun > maxRun) maxRun = currentRun;
      } else {
        currentRun = 0;
      }
    }

    // Categorize into bins
    if (M === 8) {
      if (maxRun <= 1) v[0]++;
      else if (maxRun === 2) v[1]++;
      else if (maxRun === 3) v[2]++;
      else v[3]++;
    } else if (M === 128) {
      if (maxRun <= 4) v[0]++;
      else if (maxRun === 5) v[1]++;
      else if (maxRun === 6) v[2]++;
      else if (maxRun === 7) v[3]++;
      else if (maxRun === 8) v[4]++;
      else v[5]++;
    } else {
      if (maxRun <= 10) v[0]++;
      else if (maxRun === 11) v[1]++;
      else if (maxRun === 12) v[2]++;
      else if (maxRun === 13) v[3]++;
      else if (maxRun === 14) v[4]++;
      else if (maxRun === 15) v[5]++;
      else v[6]++;
    }
  }

  let chiSquared = 0;
  for (let i = 0; i <= K; i++) {
    chiSquared += Math.pow(v[i] - numBlocks * pi[i], 2) / (numBlocks * pi[i]);
  }

  const pValue = chi2PValue(chiSquared, K);

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

export const binaryMatrixRankTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  const M = 32;
  const Q = 32;
  const N = Math.floor(n / (M * Q));

  if (N === 0) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  let r32 = 0;
  let r31 = 0;
  let r30 = 0;

  for (let i = 0; i < N; i++) {
    const matrix: number[][] = [];
    for (let row = 0; row < M; row++) {
      matrix[row] = bits.slice(i * M * Q + row * Q, i * M * Q + (row + 1) * Q);
    }

    const rank = calculateBinaryRank(matrix);
    if (rank === 32) r32++;
    else if (rank === 31) r31++;
    else r30++;
  }

  const chiSquared = 
    Math.pow(r32 - 0.2888 * N, 2) / (0.2888 * N) +
    Math.pow(r31 - 0.5776 * N, 2) / (0.5776 * N) +
    Math.pow(r30 - 0.1336 * N, 2) / (0.1336 * N);

  const pValue = Math.exp(-chiSquared / 2); // Simple approximation for 2 degrees of freedom

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

function calculateBinaryRank(matrix: number[][]): number {
  const rows = matrix.length;
  const cols = matrix[0].length;
  let rank = 0;
  const mat = matrix.map(row => [...row]);

  for (let i = 0; i < Math.min(rows, cols); i++) {
    let pivot = -1;
    for (let j = rank; j < rows; j++) {
      if (mat[j][i] === 1) {
        pivot = j;
        break;
      }
    }

    if (pivot !== -1) {
      [mat[rank], mat[pivot]] = [mat[pivot], mat[rank]];
      for (let j = 0; j < rows; j++) {
        if (j !== rank && mat[j][i] === 1) {
          for (let k = i; k < cols; k++) {
            mat[j][k] ^= mat[rank][k];
          }
        }
      }
      rank++;
    }
  }
  return rank;
}

export const spectralTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  if (n < 100) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  // 1. Convert to -1, 1
  const x = bits.map(b => (b === 1 ? 1 : -1));

  // 2. Discrete Fourier Transform (using FFT for performance)
  // Find next power of 2
  let N = 1;
  while (N < n) N <<= 1;
  
  const real = new Float64Array(N);
  const imag = new Float64Array(N);
  for (let i = 0; i < n; i++) real[i] = x[i];
  
  // FFT implementation
  fft(real, imag);
  
  const magnitudes: number[] = new Array(Math.floor(N / 2));
  for (let k = 0; k < N / 2; k++) {
    magnitudes[k] = Math.sqrt(real[k] * real[k] + imag[k] * imag[k]);
  }

  // 3. Threshold T
  const T = Math.sqrt(Math.log(1 / 0.05) * n);

  // 4. Expected number of peaks below T
  const N0 = 0.95 * n / 2;

  // 5. Observed number of peaks below T
  let N1 = 0;
  for (let i = 0; i < n / 2; i++) {
    if (magnitudes[i] < T) {
      N1++;
    }
  }

  // 6. d = (N1 - N0) / sqrt(n * 0.95 * 0.05 / 4)
  const d = (N1 - N0) / Math.sqrt((n * 0.95 * 0.05) / 4);
  const pValue = erfc(Math.abs(d) / Math.sqrt(2));

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: d
  };
};

/**
 * Simple iterative FFT implementation
 */
function fft(real: Float64Array, imag: Float64Array): void {
  const n = real.length;
  
  // Bit-reversal permutation
  for (let i = 0, j = 0; i < n; i++) {
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imag[i], imag[j]] = [imag[j], imag[i]];
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }
  
  // Butterfly computations
  for (let len = 2; len <= n; len <<= 1) {
    const ang = 2 * Math.PI / len;
    const wlen_real = Math.cos(ang);
    const wlen_imag = -Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let w_real = 1;
      let w_imag = 0;
      for (let j = 0; j < len / 2; j++) {
        const u_real = real[i + j];
        const u_imag = imag[i + j];
        const v_real = real[i + j + len / 2] * w_real - imag[i + j + len / 2] * w_imag;
        const v_imag = real[i + j + len / 2] * w_imag + imag[i + j + len / 2] * w_real;
        real[i + j] = u_real + v_real;
        imag[i + j] = u_imag + v_imag;
        real[i + j + len / 2] = u_real - v_real;
        imag[i + j + len / 2] = u_imag - v_imag;
        const next_w_real = w_real * wlen_real - w_imag * wlen_imag;
        w_imag = w_real * wlen_imag + w_imag * wlen_real;
        w_real = next_w_real;
      }
    }
  }
}

export const nonOverlappingTemplateMatchingTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  const m = 9; // Template length
  const M = Math.floor(n / 8); // Divide into 8 blocks
  const N = 8;
  
  if (n < m * N) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  // Template: 000000001
  const template = [0, 0, 0, 0, 0, 0, 0, 0, 1];
  
  const mu = (M - m + 1) / Math.pow(2, m);
  const sigma2 = M * (1 / Math.pow(2, m) - (2 * m - 1) / Math.pow(2, 2 * m));
  
  let chiSquared = 0;
  const counts: number[] = new Array(N).fill(0);

  for (let i = 0; i < N; i++) {
    const block = bits.slice(i * M, (i + 1) * M);
    let j = 0;
    while (j <= M - m) {
      let match = true;
      for (let k = 0; k < m; k++) {
        if (block[j + k] !== template[k]) {
          match = false;
          break;
        }
      }
      if (match) {
        counts[i]++;
        j += m; // Non-overlapping
      } else {
        j++;
      }
    }
    chiSquared += Math.pow(counts[i] - mu, 2) / sigma2;
  }

  const pValue = chi2PValue(chiSquared, N);

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

export const overlappingTemplateMatchingTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  const m = 9; // Template length
  const M = 1032; // Block length as per NIST
  const N = Math.floor(n / M);
  
  if (N < 1) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  // Template: all ones
  const template = new Array(m).fill(1);
  
  // Theoretical probabilities for bins 0, 1, 2, 3, 4, 5+ (for m=9, M=1032)
  // These are pre-calculated constants from NIST documentation
  const pi = [0.324652, 0.182617, 0.142670, 0.106645, 0.077147, 0.166269];
  const counts = new Array(6).fill(0);

  for (let i = 0; i < N; i++) {
    const block = bits.slice(i * M, (i + 1) * M);
    let occurrences = 0;
    for (let j = 0; j <= M - m; j++) {
      let match = true;
      for (let k = 0; k < m; k++) {
        if (block[j + k] !== template[k]) {
          match = false;
          break;
        }
      }
      if (match) {
        occurrences++;
      }
    }
    
    if (occurrences <= 4) {
      counts[occurrences]++;
    } else {
      counts[5]++;
    }
  }

  let chiSquared = 0;
  for (let i = 0; i < 6; i++) {
    const expected = N * pi[i];
    chiSquared += Math.pow(counts[i] - expected, 2) / expected;
  }

  const pValue = chi2PValue(chiSquared, 5); // df = 5

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

export const maurerUniversalTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  
  // NIST parameters for L
  let L = 0;
  if (n >= 1059840) L = 7;
  else if (n >= 4964352) L = 8;
  else if (n >= 100000) L = 6; // Lowering threshold for app usability
  else if (n >= 5000) L = 5;
  else return { pValue: 1, passed: true, statistic: 0 };

  const Q = 10 * Math.pow(2, L);
  const N = Math.floor(n / L);
  const K = N - Q;

  if (K <= 0) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  // Theoretical values (Expected Value and Variance)
  const expectedValues: { [key: number]: { e: number; v: number } } = {
    5: { e: 4.1786671, v: 2.683 },
    6: { e: 5.2177052, v: 2.954 },
    7: { e: 6.1962507, v: 3.125 },
    8: { e: 7.1836656, v: 3.238 },
    9: { e: 8.1764248, v: 3.311 },
    10: { e: 9.1723243, v: 3.356 },
    11: { e: 10.170032, v: 3.384 },
    12: { e: 11.168765, v: 3.401 },
    13: { e: 12.168070, v: 3.410 },
    14: { e: 13.167693, v: 3.416 },
    15: { e: 14.167488, v: 3.419 },
    16: { e: 15.167379, v: 3.421 }
  };

  const { e: expectedValue, v: variance } = expectedValues[L];

  // Table to store last occurrence of each L-bit pattern
  const lastOccurrence = new Map<number, number>();

  // Initialization phase
  for (let i = 0; i < Q; i++) {
    let pattern = 0;
    for (let j = 0; j < L; j++) {
      pattern = (pattern << 1) | bits[i * L + j];
    }
    lastOccurrence.set(pattern, i + 1);
  }

  // Test phase
  let sum = 0;
  for (let i = Q; i < N; i++) {
    let pattern = 0;
    for (let j = 0; j < L; j++) {
      pattern = (pattern << 1) | bits[i * L + j];
    }
    
    const last = lastOccurrence.get(pattern);
    if (last !== undefined) {
      sum += Math.log2((i + 1) - last);
    } else {
      // If pattern never seen, NIST says we can skip or use a default.
      // Usually it's seen in initialization phase because Q is large.
      sum += Math.log2(i + 1);
    }
    lastOccurrence.set(pattern, i + 1);
  }

  const fn = sum / K;
  
  // Variance adjustment factor c
  const c = 0.7 - 0.8 / L + (4 + 32 / L) * Math.pow(K, -3 / L) / 15;
  const sigma = c * Math.sqrt(variance / K);
  
  const pValue = erfc(Math.abs(fn - expectedValue) / (Math.sqrt(2) * sigma));

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: fn
  };
};

export const linearComplexityTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  const M = 500; // Block length as per NIST recommendation
  const N = Math.floor(n / M);

  if (N < 1) {
    return { pValue: 1, passed: true, statistic: 0 };
  }

  // Theoretical probabilities for bins v0 to v6
  const pi = [0.010417, 0.03125, 0.125, 0.5, 0.25, 0.0625, 0.020833];
  const v = new Array(7).fill(0);

  const mu = M / 2.0 + (9.0 + Math.pow(-1, M + 1)) / 36.0 - (M / 3.0 + 2.0 / 9.0) / Math.pow(2, M);

  for (let i = 0; i < N; i++) {
    const block = bits.slice(i * M, (i + 1) * M);
    const L = berlekampMassey(block);
    const T = Math.pow(-1, M) * (L - mu) + 2.0 / 9.0;

    if (T <= -2.5) v[0]++;
    else if (T <= -1.5) v[1]++;
    else if (T <= -0.5) v[2]++;
    else if (T <= 0.5) v[3]++;
    else if (T <= 1.5) v[4]++;
    else if (T <= 2.5) v[5]++;
    else v[6]++;
  }

  let chiSquared = 0;
  for (let i = 0; i < 7; i++) {
    const expected = N * pi[i];
    chiSquared += Math.pow(v[i] - expected, 2) / expected;
  }

  const pValue = chi2PValue(chiSquared, 6); // df = 6

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

/**
 * Berlekamp-Massey algorithm to find the linear complexity of a binary sequence.
 */
function berlekampMassey(s: number[]): number {
  const n = s.length;
  let b = new Array(n).fill(0);
  let c = new Array(n).fill(0);
  let t = new Array(n).fill(0);
  
  b[0] = 1;
  c[0] = 1;
  
  let L = 0;
  let m = -1;
  
  for (let i = 0; i < n; i++) {
    let d = 0;
    for (let j = 0; j <= L; j++) {
      d ^= c[j] & s[i - j];
    }
    
    if (d === 1) {
      t = [...c];
      const shift = i - m;
      for (let j = 0; j < n - shift; j++) {
        c[j + shift] ^= b[j];
      }
      
      if (L <= i / 2) {
        L = i + 1 - L;
        m = i;
        b = [...t];
      }
    }
  }
  return L;
}

export const serialTest = (bits: number[], m: number = 3): { pValue1: number; pValue2: number; passed: boolean; statistic1: number; statistic2: number } => {
  const n = bits.length;
  if (n < m) return { pValue1: 1, pValue2: 1, passed: true, statistic1: 0, statistic2: 0 };

  const getPsiSquared = (L: number) => {
    if (L === 0) return 0;
    const counts = new Map<number, number>();
    const numPatterns = Math.pow(2, L);
    
    // Circular sequence
    const extendedBits = [...bits, ...bits.slice(0, L - 1)];
    
    for (let i = 0; i < n; i++) {
      let pattern = 0;
      for (let j = 0; j < L; j++) {
        pattern = (pattern << 1) | extendedBits[i + j];
      }
      counts.set(pattern, (counts.get(pattern) || 0) + 1);
    }
    
    let sum = 0;
    for (let i = 0; i < numPatterns; i++) {
      const count = counts.get(i) || 0;
      sum += Math.pow(count, 2);
    }
    
    return (sum * numPatterns / n) - n;
  };

  const psiM = getPsiSquared(m);
  const psiM1 = getPsiSquared(m - 1);
  const psiM2 = getPsiSquared(m - 2);

  const delta1 = psiM - psiM1;
  const delta2 = psiM - 2 * psiM1 + psiM2;

  const pValue1 = chi2PValue(delta1, Math.pow(2, m - 1));
  const pValue2 = chi2PValue(delta2, Math.pow(2, m - 2));

  return {
    pValue1,
    pValue2,
    passed: pValue1 >= 0.01 && pValue2 >= 0.01,
    statistic1: delta1,
    statistic2: delta2
  };
};

export const approximateEntropyTest = (bits: number[], m: number = 2): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  
  const getPhi = (L: number) => {
    const counts = new Map<number, number>();
    const numPatterns = Math.pow(2, L);
    const extendedBits = [...bits, ...bits.slice(0, L - 1)];
    
    for (let i = 0; i < n; i++) {
      let pattern = 0;
      for (let j = 0; j < L; j++) {
        pattern = (pattern << 1) | extendedBits[i + j];
      }
      counts.set(pattern, (counts.get(pattern) || 0) + 1);
    }
    
    let sum = 0;
    for (let i = 0; i < numPatterns; i++) {
      const count = counts.get(i) || 0;
      if (count > 0) {
        const p = count / n;
        sum += p * Math.log(p);
      }
    }
    return sum;
  };

  const phiM = getPhi(m);
  const phiM1 = getPhi(m + 1);
  
  const apEn = phiM - phiM1;
  const chiSquared = 2 * n * (Math.log(2) - apEn);
  const pValue = chi2PValue(chiSquared, Math.pow(2, m));

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: chiSquared
  };
};

export const cumulativeSumsTest = (bits: number[]): { pValue: number; passed: boolean; statistic: number } => {
  const n = bits.length;
  const x = bits.map(b => 2 * b - 1);
  
  const s = new Array(n + 1);
  s[0] = 0;
  for (let i = 0; i < n; i++) {
    s[i + 1] = s[i] + x[i];
  }
  
  const z = Math.max(...s.map(Math.abs));
  
  const getPValue = (n: number, z: number) => {
    let sum1 = 0;
    const limit1 = Math.floor((n / z - 1) / 4);
    const limit2 = Math.floor((n / z + 1) / 4);
    
    for (let k = -limit1; k <= limit1; k++) {
      const term1 = normalCDF((4 * k + 1) * z / Math.sqrt(n));
      const term2 = normalCDF((4 * k - 1) * z / Math.sqrt(n));
      sum1 += term1 - term2;
    }
    
    let sum2 = 0;
    for (let k = -limit2; k <= limit2; k++) {
      const term1 = normalCDF((4 * k + 3) * z / Math.sqrt(n));
      const term2 = normalCDF((4 * k + 1) * z / Math.sqrt(n));
      sum2 += term1 - term2;
    }
    
    return 1 - sum1 + sum2;
  };

  const pValue = getPValue(n, z);

  return {
    pValue,
    passed: pValue >= 0.01,
    statistic: z
  };
};

export const randomExcursionsTest = (bits: number[]): { pValues: number[]; passed: boolean; states: number[]; j: number } => {
  const n = bits.length;
  const x = bits.map(b => 2 * b - 1);
  
  const s = new Array(n + 1);
  s[0] = 0;
  for (let i = 0; i < n; i++) {
    s[i + 1] = s[i] + x[i];
  }
  // Add a trailing zero if not present to close the last cycle
  if (s[n] !== 0) s.push(0);
  
  const cycles: number[][] = [];
  let currentCycle: number[] = [];
  for (let i = 1; i < s.length; i++) {
    currentCycle.push(s[i]);
    if (s[i] === 0) {
      cycles.push(currentCycle);
      currentCycle = [];
    }
  }
  
  const J = cycles.length;
  const states = [-4, -3, -2, -1, 1, 2, 3, 4];
  const pValues: number[] = [];
  
  if (J < 500) {
    return { pValues: states.map(() => 0), passed: false, states, j: J };
  }

  const getPi = (k: number, x: number) => {
    const absX = Math.abs(x);
    if (k === 0) return 1 - 1 / (2 * absX);
    return (1 / (4 * absX * absX)) * Math.pow(1 - 1 / (2 * absX), k - 1);
  };

  for (const state of states) {
    const v = new Array(6).fill(0); // v0, v1, v2, v3, v4, v5+
    for (const cycle of cycles) {
      let count = 0;
      for (const val of cycle) {
        if (val === state) count++;
      }
      if (count >= 5) v[5]++;
      else v[count]++;
    }
    
    let chiSquared = 0;
    for (let k = 0; k < 6; k++) {
      const pi = k === 5 ? 
        1 - [0,1,2,3,4].reduce((acc, curr) => acc + getPi(curr, state), 0) : 
        getPi(k, state);
      const expected = J * pi;
      chiSquared += Math.pow(v[k] - expected, 2) / expected;
    }
    pValues.push(chi2PValue(chiSquared, 5));
  }

  return {
    pValues,
    passed: pValues.every(p => p >= 0.01),
    states,
    j: J
  };
};

export const randomExcursionsVariantTest = (bits: number[]): { pValues: number[]; passed: boolean; states: number[]; j: number } => {
  const n = bits.length;
  const x = bits.map(b => 2 * b - 1);
  
  const s = new Array(n + 1);
  s[0] = 0;
  for (let i = 0; i < n; i++) {
    s[i + 1] = s[i] + x[i];
  }
  
  // Count zero crossings (cycles)
  let J = 0;
  for (let i = 1; i <= n; i++) {
    if (s[i] === 0) J++;
  }
  
  const states = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const pValues: number[] = [];
  
  if (J < 500) {
    return { pValues: states.map(() => 0), passed: false, states, j: J };
  }

  for (const state of states) {
    let count = 0;
    for (let i = 1; i <= n; i++) {
      if (s[i] === state) count++;
    }
    
    const pValue = erfc(Math.abs(count - J) / Math.sqrt(2 * J * (4 * Math.abs(state) - 2)));
    pValues.push(pValue);
  }

  return {
    pValues,
    passed: pValues.every(p => p >= 0.01),
    states,
    j: J
  };
};

/**
 * Normal Cumulative Distribution Function (CDF)
 */
function normalCDF(x: number): number {
  return 1 - 0.5 * erfc(x / Math.sqrt(2));
}

/**
 * Approximates the P-value for a Chi-Square distribution.
 */
function chi2PValue(chi2: number, df: number): number {
  if (chi2 < 0 || df < 1) return 0;
  if (df === 2) return Math.exp(-0.5 * chi2);
  
  // Wilson-Hilferty transformation to normal distribution
  const term1 = chi2 / df;
  const term2 = 2 / (9 * df);
  const z = (Math.pow(term1, 1/3) - (1 - term2)) / Math.sqrt(term2);
  
  // Normal CDF approximation
  return 0.5 * erfc(z / Math.sqrt(2));
}

/**
 * Approximates the complementary error function erfc(x)
 */
function erfc(x: number): number {
  // Simple approximation for erfc
  const t = 1.0 / (1.0 + 0.5 * Math.abs(x));
  const ans = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? ans : 2.0 - ans;
}

/**
 * Converts a string to a bit array for testing.
 * If the string is numeric (0s and 1s), it uses them directly.
 * Otherwise, it uses the parity of the character codes.
 */
export const stringToBits = (input: string): number[] => {
  if (/^[01]+$/.test(input)) {
    return input.split('').map(Number);
  }
  
  const bits: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const charCode = input.charCodeAt(i);
    // Extract bits from char code
    for (let j = 0; j < 8; j++) {
      bits.push((charCode >> j) & 1);
    }
  }
  return bits;
};
