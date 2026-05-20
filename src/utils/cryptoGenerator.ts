/**
 * Secure Password Generator Utility
 * Uses window.crypto.getRandomValues() for all randomness.
 */

export interface GeneratorOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  mandatoryTerm?: string;
}

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

/**
 * Generates a cryptographically secure random integer between 0 and max (exclusive).
 */
const secureRandomInt = (max: number): number => {
  if (max <= 0) return 0;
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
};

/**
 * Fisher-Yates Shuffle using cryptographically secure randomness.
 */
const secureShuffle = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const generateSecurePassword = (options: GeneratorOptions): string => {
  const {
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    mandatoryTerm = '',
  } = options;

  let availableChars = '';
  const requiredChars: string[] = [];

  if (includeUppercase) {
    availableChars += CHAR_SETS.uppercase;
    requiredChars.push(CHAR_SETS.uppercase[secureRandomInt(CHAR_SETS.uppercase.length)]);
  }
  if (includeLowercase) {
    availableChars += CHAR_SETS.lowercase;
    requiredChars.push(CHAR_SETS.lowercase[secureRandomInt(CHAR_SETS.lowercase.length)]);
  }
  if (includeNumbers) {
    availableChars += CHAR_SETS.numbers;
    requiredChars.push(CHAR_SETS.numbers[secureRandomInt(CHAR_SETS.numbers.length)]);
  }
  if (includeSymbols) {
    availableChars += CHAR_SETS.symbols;
    requiredChars.push(CHAR_SETS.symbols[secureRandomInt(CHAR_SETS.symbols.length)]);
  }

  if (availableChars.length === 0) {
    // Fallback if nothing is selected
    availableChars = CHAR_SETS.lowercase;
    requiredChars.push(CHAR_SETS.lowercase[secureRandomInt(CHAR_SETS.lowercase.length)]);
  }

  const termLength = mandatoryTerm.length;
  const remainingLength = Math.max(0, length - termLength);
  
  // We need to generate (remainingLength - requiredChars.length) more characters
  const randomCharsCount = Math.max(0, remainingLength - requiredChars.length);
  const resultChars: string[] = [...requiredChars];

  for (let i = 0; i < randomCharsCount; i++) {
    resultChars.push(availableChars[secureRandomInt(availableChars.length)]);
  }

  // Shuffle the random part
  const shuffledRandomPart = secureShuffle(resultChars);

  // Insert mandatory term at a random position
  const finalArray = [...shuffledRandomPart];
  const insertIndex = secureRandomInt(finalArray.length + 1);
  
  // If the term is longer than the requested length, it will just return the term or a truncated version
  // but usually the UI should handle min length.
  
  const passwordArray = [
    ...finalArray.slice(0, insertIndex),
    ...mandatoryTerm.split(''),
    ...finalArray.slice(insertIndex)
  ];

  return passwordArray.join('').substring(0, Math.max(length, termLength));
};
