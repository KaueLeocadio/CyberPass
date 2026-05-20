import { PasswordAnalysis, PatternMatch, SecurityTip } from '../types';

const KEYBOARD_PATTERNS = [
  'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
  '1234567890',
  'qazwsxedcrfvtgbyhnujmikolp',
  'poiuytrewq', 'lkjhgfdsa', 'mnbvcxz',
  '0987654321'
];

const COMMON_WORDS = [
  'senha', 'password', 'facebook', 'google', 'admin', 'root', 'login', '123456',
  'brasil', 'futebol', 'amor', 'deus', 'jesus', 'familia', 'mudar', 'entrar',
  'padrão', 'computador', 'internet', 'segurança'
];

export const calculateEntropy = (password: string): { entropy: number; poolSize: number } => {
  if (!password) return { entropy: 0, poolSize: 0 };

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  let poolSize = 0;
  let diversityBonus = 0;
  if (hasLower) { poolSize += 26; diversityBonus++; }
  if (hasUpper) { poolSize += 26; diversityBonus++; }
  if (hasNumber) { poolSize += 10; diversityBonus++; }
  if (hasSpecial) { poolSize += 32; diversityBonus++; }

  // Shannon Entropy: H = L * log2(N)
  let entropy = password.length * Math.log2(poolSize || 1);
  
  // Penalize lack of diversity even if length is good
  if (diversityBonus === 1 && password.length < 20) {
    entropy *= 0.6; // Heavy penalty for single character set
  } else if (diversityBonus === 2 && password.length < 16) {
    entropy *= 0.8;
  }

  return { entropy, poolSize };
};

export const detectPatterns = (password: string): PatternMatch[] => {
  const patterns: PatternMatch[] = [];
  const lower = password.toLowerCase();

  // 1. Repetitions (e.g., aaaaa)
  const repetitionRegex = /(.)\1{2,}/g;
  let match;
  while ((match = repetitionRegex.exec(lower)) !== null) {
    patterns.push({
      type: 'repetition',
      pattern: match[0],
      description: `Repetição detectada: "${match[0]}"`,
      penalty: match[0].length * 10
    });
  }

  // 2. Sequences (e.g., abcde, 12345)
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  
  const findSequence = (source: string) => {
    for (let i = 0; i < lower.length - 2; i++) {
      const sub = lower.substring(i, i + 3);
      if (source.includes(sub)) {
        let j = i + 3;
        while (j < lower.length && source.includes(lower.substring(i, j + 1))) {
          j++;
        }
        const fullPattern = lower.substring(i, j);
        if (fullPattern.length >= 3) {
          patterns.push({
            type: 'sequence',
            pattern: fullPattern,
            description: `Sequência linear detectada: "${fullPattern}"`,
            penalty: fullPattern.length * 15
          });
          i = j - 1;
        }
      }
    }
  };

  findSequence(alphabet);
  findSequence(digits);
  findSequence(alphabet.split('').reverse().join(''));
  findSequence(digits.split('').reverse().join(''));

  // 3. Keyboard Patterns
  KEYBOARD_PATTERNS.forEach(kb => {
    for (let i = 0; i < lower.length - 2; i++) {
      const sub = lower.substring(i, i + 3);
      if (kb.includes(sub)) {
        let j = i + 3;
        while (j < lower.length && kb.includes(lower.substring(i, j + 1))) {
          j++;
        }
        const fullPattern = lower.substring(i, j);
        patterns.push({
          type: 'keyboard',
          pattern: fullPattern,
          description: `Padrão de teclado detectado: "${fullPattern}"`,
          penalty: fullPattern.length * 20
        });
        i = j - 1;
      }
    }
  });

  // 4. Dictionary Words
  COMMON_WORDS.forEach(word => {
    if (lower.includes(word)) {
      patterns.push({
        type: 'dictionary',
        pattern: word,
        description: `Palavra comum detectada: "${word}"`,
        penalty: word.length * 25
      });
    }
  });

  return patterns;
};

export const formatTime = (seconds: number): string => {
  if (seconds < 1) return 'Instantâneo';
  if (seconds < 60) return `${Math.floor(seconds)} segundos`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutos`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} horas`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)} dias`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)} meses`;
  if (seconds < 31536000000) return `${Math.floor(seconds / 31536000)} anos`;
  return 'Séculos';
};

export const analyzePassword = (password: string): PasswordAnalysis => {
  const { entropy, poolSize } = calculateEntropy(password);
  const patterns = detectPatterns(password);
  
  const totalPenalty = patterns.reduce((acc, p) => acc + p.penalty, 0);
  const adjustedEntropy = Math.max(0, entropy - (totalPenalty / 2));

  // Brute force: Time = (2^Entropy) / HashRate
  const hashRate = 1e11; // 100 billion per second
  const combinations = Math.pow(2, entropy);
  const secondsToCrack = combinations / hashRate;

  let strength: PasswordAnalysis['strength'] = 'Muito Fraca';
  let score = Math.min(100, (adjustedEntropy / 80) * 100);

  if (score > 80) strength = 'Muito Forte';
  else if (score > 60) strength = 'Forte';
  else if (score > 40) strength = 'Razoável';
  else if (score > 20) strength = 'Fraca';

  const tips: SecurityTip[] = [
    {
      id: 'length',
      message: 'Comprimento de pelo menos 12 caracteres.',
      isMet: password.length >= 12
    },
    {
      id: 'uppercase',
      message: 'Inclusão de letras maiúsculas.',
      isMet: /[A-Z]/.test(password)
    },
    {
      id: 'number',
      message: 'Inclusão de números.',
      isMet: /[0-9]/.test(password)
    },
    {
      id: 'special',
      message: 'Símbolos especiais (!@#$%...).',
      isMet: /[^A-Za-z0-9]/.test(password)
    },
    {
      id: 'patterns',
      message: 'Evitar padrões comuns e palavras de dicionário.',
      isMet: patterns.length === 0
    }
  ];

  return {
    entropy,
    score,
    strength,
    bruteForceTime: formatTime(secondsToCrack),
    poolSize,
    patterns,
    tips
  };
};
