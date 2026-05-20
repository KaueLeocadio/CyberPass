import React from 'react';
import { 
  LayoutGrid, 
  ExternalLink, 
  ShieldCheck, 
  Zap, 
  Activity 
} from 'lucide-react';

interface EcosystemProject {
  title: string;
  description: string;
  url: string;
  version: string;
  icon: React.ReactNode;
  image: string;
}

const projects: EcosystemProject[] = [
  {
    title: 'RANDOMNESS VALIDATOR',
    description: 'Auditoria NIST de Aleatoriedade',
    url: 'https://ai.studio/apps/90ad2f8a-9aac-4330-93e8-6fc4c43a591c',
    version: 'V1.0',
    icon: <Activity className="w-4 h-4 text-accent-blue" />,
    image: '/Imagem_Randomness.png',
  },
  {
    title: 'CYBERGUARD',
    description: 'Análise de Entropia de Senhas',
    url: 'https://ai.studio/apps/88411266-6994-4744-89a9-5cbd79e9df53',
    version: 'V1.2',
    icon: <ShieldCheck className="w-4 h-4 text-accent-cyan" />,
    image: '/Imagem_Cyberguard.png',
  },
  {
    title: 'LUMINA ENTROPY',
    description: 'Visualizador de Entropia Visual',
    url: 'https://ai.studio/apps/915f7308-80eb-4926-804a-bc36cd632f2f',
    version: 'V1.2',
    icon: <Zap className="w-4 h-4 text-accent-cyan" />,
    image: '/Imagem_LuminaEntropy.png',
  },
];

export default function EcosystemSidebar() {
  return (
    <aside className="w-80 hidden lg:flex flex-col border-r border-border-dark bg-bg-dark/50 backdrop-blur-xl h-screen sticky top-0 overflow-y-auto custom-scrollbar">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3 text-slate-300">
          <LayoutGrid className="w-5 h-5 text-accent-blue" />
          <h2 className="text-sm font-bold uppercase tracking-[0.2em]">Ecossistema</h2>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {projects.map((project) => (
          <a
            key={project.title}
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block p-4 bg-white/[0.02] border border-white/5 rounded-2xl transition-all hover:bg-white/[0.05] hover:border-accent-blue/30 relative overflow-hidden"
          >
            {/* Status light */}
            <div className="absolute top-4 right-4 w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
            
            <div className="space-y-4">
              <div className="aspect-video rounded-lg overflow-hidden border border-white/5 bg-black/40">
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {project.icon}
                  <h3 className="text-xs font-bold text-white tracking-widest">{project.title}</h3>
                </div>
                <p className="text-[10px] text-slate-500 font-medium italic">{project.description}</p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[9px] font-mono text-slate-600 uppercase tracking-tighter">
                  Verificado {project.version}
                </span>
                <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 group-hover:text-accent-blue transition-colors uppercase tracking-wider">
                  Acessar
                  <ExternalLink className="w-3 h-3" />
                </div>
              </div>
            </div>
          </a>
        ))}

        {/* Auditor Card */}
        <div className="p-5 bg-accent-blue/[0.02] border border-accent-blue/10 rounded-2xl mt-8">
          <div className="flex items-center gap-2 text-accent-blue mb-2">
            <ShieldCheck className="w-4 h-4" />
            <h4 className="text-[10px] font-bold uppercase tracking-widest">Auditor Ativo</h4>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed italic">
            Todas as aplicações no ecossistema são auditadas periodicamente para conformidade NIST.
          </p>
        </div>
      </div>
    </aside>
  );
}
