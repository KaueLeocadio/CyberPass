import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // --- API ROUTES ---

  // Proxy for NIST Randomness Validator
  app.post("/api/v1/audit-randomness", async (req, res) => {
    const { sequence, alpha = 0.01 } = req.body;
    const VALIDATOR_URL = "https://randomness-validator-os-233534194943.us-west2.run.app/api/v1/audit";
    const apiKey = process.env.QC_VALIDATOR_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "QC_VALIDATOR_KEY not configured on server" });
    }

    try {
      const response = await fetch(VALIDATOR_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey
        },
        body: JSON.stringify({ sequence, alpha })
      });

      const contentType = response.headers.get("content-type");
      let report;

      if (contentType && contentType.includes("application/json")) {
        report = await response.json();
      } else {
        const text = await response.text();
        if (response.status === 429 || text.includes("Rate exceeded")) {
          return res.status(429).json({ error: "Limite de taxa (rate limit) excedido. Por favor, tente novamente em alguns instantes." });
        }
        return res.status(response.status).json({ error: `Serviço de auditoria retornou erro (${response.status}): ${text}` });
      }
      
      if (response.ok) {
        res.json(report);
      } else {
        res.status(response.status).json(report);
      }
    } catch (error: any) {
      console.error("Validator Error:", error);
      res.status(500).json({ error: error.message || "Erro ao conectar com o serviço de auditoria externa" });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
