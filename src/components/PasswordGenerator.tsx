import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw, 
  Copy, 
  Check, 
  Settings, 
  Hash, 
  Type, 
  Dna, 
  Key,
  ShieldCheck,
  ShieldX,
  Loader2,
  Binary,
  Zap,
  Fingerprint,
  Lock,
  Clock,
  ShieldAlert,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';
import { generateSecurePassword } from '../utils/cryptoGenerator';
import { GeneratorState, PasswordAnalysis } from '../types';
import { auditRandomness, stringToBinary, AuditResult } from '../services/auditor';
import { analyzePassword } from '../utils/passwordMath';

interface PasswordGeneratorProps {
  onPasswordGenerated: (password: string) => void;
}

export default function PasswordGenerator({ onPasswordGenerated }: PasswordGeneratorProps) {
  const [options, setOptions] = useState<GeneratorState>({
    length: 24,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    mandatoryTerm: '',
  });

  const [generatedPassword, setGeneratedPassword] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Validation State
  const [isValidating, setIsValidating] = useState(false);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [analysis, setAnalysis] = useState<PasswordAnalysis | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const performAudit = async (password: string) => {
    setIsValidating(true);
    try {
      const binary = stringToBinary(password);
      const result = await auditRandomness(binary);
      setAuditResult(result);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsValidating(false);
    }
  };

  const handleGenerate = () => {
    const password = generateSecurePassword({
      length: options.length,
      includeUppercase: options.uppercase,
      includeLowercase: options.lowercase,
      includeNumbers: options.numbers,
      includeSymbols: options.symbols,
      mandatoryTerm: options.mandatoryTerm,
    });
    setGeneratedPassword(password);
    const analysisResult = analyzePassword(password);
    setAnalysis(analysisResult);
    onPasswordGenerated(password);
    performAudit(password);
  };

  useEffect(() => {
    handleGenerate();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Result Display */}
      <div className="glass-panel p-8 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-cyan/50 to-transparent" />
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <label className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Key className="w-4 h-4" />
              Senha Gerada
            </label>
            <div className="flex items-center gap-4">
              {isValidating ? (
                <div className="flex items-center gap-2 text-[10px] font-mono text-accent-cyan animate-pulse">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  AUDITORIA NIST EM CURSO...
                </div>
              ) : auditResult ? (
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight ${auditResult.status === 'VERIFIED' ? 'bg-accent-blue/10 text-accent-blue border border-accent-blue/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                  {auditResult.status === 'VERIFIED' ? <ShieldCheck className="w-3 h-3" /> : <ShieldX className="w-3 h-3" />}
                  NIST {auditResult.status}
                </div>
              ) : null}
              <span className="text-xs font-mono text-accent-cyan">
                {generatedPassword.length} CARACTERES
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="w-full bg-black/40 border-2 border-border-dark rounded-xl px-6 py-8 text-2xl md:text-3xl font-mono text-white break-all text-center min-h-[120px] flex items-center justify-center">
              {generatedPassword}
            </div>
            
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-3">
              <button
                onClick={handleGenerate}
                disabled={isValidating}
                className="p-3 bg-bg-dark border border-border-dark rounded-full hover:border-accent-cyan text-slate-400 hover:text-accent-cyan transition-all hover:scale-110 active:scale-95 shadow-xl disabled:opacity-50"
                title="Gerar Nova"
              >
                <RefreshCw className={`w-5 h-5 ${isValidating ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={handleCopy}
                className="p-3 bg-bg-dark border border-border-dark rounded-full hover:border-accent-cyan text-slate-400 hover:text-accent-cyan transition-all hover:scale-110 active:scale-95 shadow-xl"
                title="Copiar"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="pt-6 flex justify-center">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 px-4 py-2 bg-accent-blue/10 hover:bg-accent-blue/20 border border-accent-blue/30 rounded-lg text-xs font-mono text-accent-blue uppercase tracking-wider transition-all group"
            >
              <ShieldCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
              {isExpanded ? 'Ocultar Auditoria NIST' : 'Ver Auditoria NIST & Qualidade'}
              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          <AnimatePresence>
            {isExpanded && analysis && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-8 space-y-8 border-t border-white/5 overflow-hidden"
              >
                {/* Main Quality Metrics */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">Status da Segurança</h3>
                      <div className="flex items-end gap-3">
                        <span className={`text-3xl font-bold tracking-tighter ${
                          analysis.score > 80 ? 'text-accent-blue' : 
                          analysis.score > 50 ? 'text-accent-cyan' : 'text-accent-red'
                        }`}>
                          {analysis.strength}
                        </span>
                        <span className="text-lg font-mono text-slate-500 mb-0.5">/ {analysis.score.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Crack Time Est.</p>
                      <p className="text-lg font-bold text-white">{analysis.bruteForceTime}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2 text-accent-cyan mb-1">
                        <Zap className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Entropia</span>
                      </div>
                      <p className="text-sm font-bold text-white">{analysis.entropy.toFixed(1)} bits</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2 text-accent-blue mb-1">
                        <Fingerprint className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Pool Size</span>
                      </div>
                      <p className="text-sm font-bold text-white">{analysis.poolSize}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2 text-accent-green mb-1">
                        <Lock className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Nível</span>
                      </div>
                      <p className="text-sm font-bold text-white">SP 800-22</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10">
                      <div className="flex items-center gap-2 text-accent-red mb-1">
                        <Clock className="w-3 h-3" />
                        <span className="text-[10px] font-mono uppercase">Complexidade</span>
                      </div>
                      <p className="text-sm font-bold text-white">Nível {Math.ceil(analysis.score/20)}</p>
                    </div>
                  </div>
                </div>

                {/* NIST Detailed Results */}
                {auditResult && auditResult.test_results && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2">
                        <Binary className="w-3 h-3 text-accent-blue" />
                        Relatório Completo NIST SP 800-22
                      </h4>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">
                        {auditResult.test_results.length} Testes Realizados
                      </span>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {auditResult.test_results.map((test, i) => (
                        <div key={i} className="bg-black/20 border border-white/5 rounded-lg p-2.5 hover:border-accent-blue/30 transition-colors">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[8px] font-mono text-slate-500 uppercase truncate pr-2" title={test.test_name}>
                              {test.test_name.replace(/_/g, ' ')}
                            </span>
                            <div className={`w-1.5 h-1.5 rounded-full ${test.status === 'PASS' ? 'bg-accent-blue shadow-[0_0_5px_rgba(56,189,248,0.5)]' : 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]'}`} />
                          </div>
                          <p className="text-[10px] font-bold text-white">P: {typeof test.p_value === 'number' ? test.p_value.toFixed(4) : 'N/A'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CyberGuard Integration Section */}
                <div className="p-4 bg-accent-cyan/[0.03] border border-accent-cyan/20 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-accent-cyan">
                      <ShieldCheck className="w-4 h-4" />
                      <h4 className="text-xs font-bold uppercase tracking-widest">Análise Profunda no CyberGuard</h4>
                    </div>
                    <div className="px-2 py-0.5 bg-accent-cyan/10 rounded text-[9px] font-mono text-accent-cyan border border-accent-cyan/20">
                      EXTERNAL LINK
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 italic leading-relaxed">
                    Deseja uma análise ainda mais técnica? O CyberGuard oferece ferramentas de visualização de entropia e detecção de padrões complexos.
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generatedPassword);
                      window.open('https://ai.studio/apps/88411266-6994-4744-89a9-5cbd79e9df53', '_blank');
                    }}
                    className="w-full py-2.5 bg-accent-cyan/10 hover:bg-accent-cyan/20 border border-accent-cyan/30 rounded-lg text-xs font-bold font-mono text-accent-cyan uppercase tracking-widest transition-all flex items-center justify-center gap-2 group"
                  >
                    Copiar e Abrir CyberGuard
                    <ExternalLink className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </div>

                {/* Vulnerabilities & Tips */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2 text-accent-red">
                      <ShieldAlert className="w-3 h-3" />
                      Padronagem
                    </h4>
                    <div className="space-y-2">
                      {analysis.patterns.length > 0 ? (
                        analysis.patterns.map((p, i) => (
                          <div key={i} className="flex items-start gap-2 p-2 bg-red-500/5 border border-red-500/10 rounded-lg">
                            <AlertTriangle className="w-3 h-3 text-accent-red mt-0.5" />
                            <p className="text-[10px] text-slate-400 font-mono">{p.description}</p>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-accent-blue/5 border border-accent-blue/10 rounded-lg">
                          <ShieldCheck className="w-4 h-4 text-accent-blue" />
                          <p className="text-[10px] text-slate-400 italic">Padrões imprevisíveis confirmados.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2 text-accent-cyan">
                      <Info className="w-3 h-3" />
                      Checklist
                    </h4>
                    <div className="grid grid-cols-1 gap-1.5">
                      {analysis.tips.map((tip) => (
                        <div key={tip.id} className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/5">
                          <span className="text-[10px] text-slate-500">{tip.message}</span>
                          {tip.isMet ? (
                            <ShieldCheck className="w-3 h-3 text-accent-blue" />
                          ) : (
                            <ShieldAlert className="w-3 h-3 text-accent-red" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="text-accent-blue w-5 h-5" />
            Configurações de Força
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs font-mono text-slate-400 uppercase">Comprimento</label>
                <span className="text-xs font-mono text-white">{options.length}</span>
              </div>
              <input
                type="range"
                min="8"
                max="128"
                value={options.length}
                onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-border-dark rounded-lg appearance-none cursor-pointer accent-accent-blue"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={options.uppercase}
                  onChange={(e) => setOptions({ ...options, uppercase: e.target.checked })}
                  className="w-4 h-4 rounded border-border-dark text-accent-blue focus:ring-accent-blue bg-bg-dark"
                />
                <span className="text-sm text-slate-300">ABC</span>
              </label>
              <label className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={options.lowercase}
                  onChange={(e) => setOptions({ ...options, lowercase: e.target.checked })}
                  className="w-4 h-4 rounded border-border-dark text-accent-blue focus:ring-accent-blue bg-bg-dark"
                />
                <span className="text-sm text-slate-300">abc</span>
              </label>
              <label className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={options.numbers}
                  onChange={(e) => setOptions({ ...options, numbers: e.target.checked })}
                  className="w-4 h-4 rounded border-border-dark text-accent-blue focus:ring-accent-blue bg-bg-dark"
                />
                <span className="text-sm text-slate-300">123</span>
              </label>
              <label className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg cursor-pointer hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={options.symbols}
                  onChange={(e) => setOptions({ ...options, symbols: e.target.checked })}
                  className="w-4 h-4 rounded border-border-dark text-accent-blue focus:ring-accent-blue bg-bg-dark"
                />
                <span className="text-sm text-slate-300">!@#</span>
              </label>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Dna className="text-accent-cyan w-5 h-5" />
            Personalização
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 uppercase flex items-center gap-2">
                <Type className="w-3 h-3" />
                Termo Obrigatório (Opcional)
              </label>
              <input
                type="text"
                value={options.mandatoryTerm}
                onChange={(e) => setOptions({ ...options, mandatoryTerm: e.target.value })}
                placeholder="Ex: senha"
                className="w-full bg-black/20 border border-border-dark rounded-lg p-3 font-mono text-sm focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan outline-none transition-all"
              />
              <p className="text-[10px] text-slate-500 italic">
                O termo será inserido em uma posição aleatória para aumentar a segurança.
              </p>
            </div>

            <div className="p-4 bg-accent-blue/5 border border-accent-blue/10 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-accent-blue">
                <Binary className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">CyberGuard Integrated</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                A validação estatística agora é integrada. O botão de análise exibe os resultados do NIST diretamente nesta interface.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
