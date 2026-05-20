import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Activity,
  Terminal,
  Lock,
  Zap,
  Clock,
  Fingerprint,
  AlertTriangle,
  Info,
  ShieldAlert
} from 'lucide-react';
import { AppState, AuditResult } from './types';
import GridBackground from './components/MatrixBackground';
import PasswordGenerator from './components/PasswordGenerator';
import EcosystemSidebar from './components/EcosystemSidebar';
import { analyzePassword } from './utils/passwordMath';

export default function App() {
  const [state, setState] = useState<AppState>({
    password: '',
  });

  const handlePasswordGenerated = (password: string) => {
    setState({ password });
  };

  return (
    <div className="min-h-screen bg-bg-dark text-slate-200 font-sans selection:bg-accent-blue/30 flex">
      <EcosystemSidebar />

      <div className="flex-1 flex flex-col relative h-screen overflow-y-auto overflow-x-hidden custom-scrollbar">
        <GridBackground />
        
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-border-dark bg-bg-dark/80 backdrop-blur-md px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-blue/10 border border-accent-blue/30 flex items-center justify-center lg:hidden">
                <ShieldCheck className="text-accent-blue w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  CyberPass 
                  <span className="text-accent-blue font-mono text-sm ml-2 opacity-70">v3.0.0</span>
                </h1>
                <p className="text-xs text-slate-400 font-mono uppercase tracking-widest">
                  Real-Time NIST Verified Generator
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-6 text-xs font-mono text-slate-500 uppercase tracking-wider">
              <div className="flex items-center gap-2 text-accent-blue/80">
                <Activity className="w-3 h-3 animate-pulse" />
                NIST API Connected
              </div>
            </div>
          </div>
        </header>

        <main className="pt-12 pb-20 px-6 max-w-4xl mx-auto relative z-10 w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          {/* Hero Section */}
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tighter">
              Geração de senha <span className="text-accent-blue italic">mais segura</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              Integração direta com o NIST Randomness Validator para garantir que sua entropia seja matematicamente comprovada.
            </p>
          </div>

          <PasswordGenerator onPasswordGenerated={handlePasswordGenerated} />

          {/* Info Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-white/5">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Terminal className="w-4 h-4 text-accent-blue" />
                Randomness Proxy
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Cada senha gerada é processada por um proxy seguro que consulta testes de frequência monobit e corridas do padrão NIST SP 800-22.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent-cyan" />
                P-Value Analysis
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Resultados baseados em probabilidade (P-value). Valores &gt; 0.01 indicam que a sequência possui as propriedades de uma fonte aleatória perfeita.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent-green" />
                Crypto Assurance
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Combinamos a segurança do `window.crypto` com validação externa para oferecer o mais alto nível de confiança em suas credenciais.
              </p>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Background decoration */}
      <div className="fixed bottom-0 right-0 w-[calc(100%-20rem)] h-64 bg-gradient-to-t from-accent-blue/5 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
