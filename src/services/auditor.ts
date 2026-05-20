import { AuditResult } from '../types';
export type { AuditResult };

export const auditRandomness = async (sequence: string, alpha: number = 0.01): Promise<AuditResult> => {
  try {
    const response = await fetch("/api/v1/audit-randomness", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sequence, alpha }),
    });
    
    if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Erro na auditoria externa");
        } else {
            const errorText = await response.text();
            throw new Error(errorText || `Erro na auditoria (Status: ${response.status})`);
        }
    }

    return await response.json();
  } catch (error) {
    console.error("Auditor Service Error:", error);
    throw error;
  }
};

/**
 * Converts a string to a binary sequence (0s and 1s) based on its UTF-8 bits.
 */
export const stringToBinary = (str: string): string => {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  let binary = "";
  for (let i = 0; i < data.length; i++) {
    binary += data[i].toString(2).padStart(8, '0');
  }
  return binary;
};
