export interface PatternMatch {
  type: 'sequence' | 'repetition' | 'keyboard' | 'common' | 'dictionary';
  pattern: string;
  description: string;
  penalty: number;
}

export interface SecurityTip {
  id: 'length' | 'uppercase' | 'number' | 'special' | 'patterns';
  message: string;
  isMet: boolean;
}

export interface PasswordAnalysis {
  entropy: number;
  score: number; // 0 to 100
  strength: 'Muito Fraca' | 'Fraca' | 'Razoável' | 'Forte' | 'Muito Forte';
  bruteForceTime: string;
  poolSize: number;
  patterns: PatternMatch[];
  tips: SecurityTip[];
}

export interface AuditResult {
  status: 'VERIFIED' | 'FAILED';
  test_results: {
    test_name: string;
    p_value: number;
    status: 'PASS' | 'FAIL';
  }[];
  overall_p_value_avg: number;
  sequence_length: number;
  timestamp: string;
  error?: string;
}

export interface AppState {
  password: string;
}

export interface GeneratorState {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  mandatoryTerm: string;
}
