import { PasswordAnalysis } from "../types";

export const generateSecurityAudit = async (password: string, analysis: PasswordAnalysis): Promise<string> => {
  const patternsSummary = analysis.patterns.map(p => 
    `- ${p.description} (Penalidade: ${p.penalty})`
  ).join('\n');

  const prompt = `
    Como um Especialista em Segurança da Informação e Criptografia, forneça um relatório de auditoria de segurança em Português Brasileiro para a seguinte análise de senha.
    
    Métricas da Senha:
    - Entropia: ${analysis.entropy.toFixed(2)} bits
    - Força: ${analysis.strength}
    - Tempo estimado para quebra (Brute Force): ${analysis.bruteForceTime}
    - Tamanho do pool de caracteres: ${analysis.poolSize}
    
    Padrões Detectados:
    ${patternsSummary || 'Nenhum padrão óbvio detectado.'}
    
    O relatório deve:
    1. Explicar o conceito de Entropia de Shannon no contexto de senhas.
    2. Analisar por que esta senha foi classificada como "${analysis.strength}".
    3. Explicar o impacto dos padrões detectados (se houver) na segurança real.
    4. Fornecer recomendações avançadas de segurança (MFA, Gerenciadores de Senhas, Passphrases).
    
    Mantenha um tom profissional, técnico e educativo. Use Markdown para formatação.
    IMPORTANTE: Nunca repita a senha em texto claro no relatório. Refira-se a ela como "a credencial analisada".
  `;

  try {
    const response = await fetch("/api/gemini/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    return data.text || "Não foi possível gerar a auditoria no momento.";
  } catch (error) {
    console.error("Gemini Proxy Error:", error);
    return "Ocorreu um erro ao gerar o relatório de segurança.";
  }
};

export async function* generateSecurityAuditStream(password: string, analysis: PasswordAnalysis) {
  const patternsSummary = analysis.patterns.map(p => 
    `- ${p.description} (Penalidade: ${p.penalty})`
  ).join('\n');

  const prompt = `
    Como um Especialista em Segurança da Informação e Criptografia, forneça um relatório de auditoria de segurança em Português Brasileiro para a seguinte análise de senha.
    
    Métricas da Senha:
    - Entropia: ${analysis.entropy.toFixed(2)} bits
    - Força: ${analysis.strength}
    - Tempo estimado para quebra (Brute Force): ${analysis.bruteForceTime}
    - Tamanho do pool de caracteres: ${analysis.poolSize}
    
    Padrões Detectados:
    ${patternsSummary || 'Nenhum padrão óbvio detectado.'}
    
    O relatório deve:
    1. Explicar o conceito de Entropia de Shannon no contexto de senhas.
    2. Analisar por que esta senha foi classificada como "${analysis.strength}".
    3. Explicar o impacto dos padrões detectados (se houver) na segurança real.
    4. Fornecer recomendações avançadas de segurança (MFA, Gerenciadores de Senhas, Passphrases).
    
    Mantenha um tom profissional, técnico e educativo. Use Markdown para formatação.
    IMPORTANTE: Nunca repita a senha em texto claro no relatório. Refira-se a ela como "a credencial analisada".
  `;

  try {
    const response = await fetch(`/api/gemini/audit-stream?prompt=${encodeURIComponent(prompt)}`);
    const reader = response.body?.getReader();
    if (!reader) throw new Error("No reader");

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) yield parsed.text;
          } catch (e) {
            console.error("Parse error", e);
          }
        }
      }
    }
  } catch (error) {
    console.error("Stream Error:", error);
    yield "Ocorreu um erro ao gerar o relatório de segurança.";
  }
}
