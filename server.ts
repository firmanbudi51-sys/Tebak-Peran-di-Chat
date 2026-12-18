import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import {
  CONFLICTS,
  ROLES,
  evaluateLocal,
  getLocalNpcReply,
  type RoleId,
} from "./src/gameData.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const aiEnabled = Boolean(getGeminiClient());
    res.json({ ok: true, aiEnabled });
  });

  app.post("/api/npc-reply", async (req, res) => {
    const body = req.body as {
      userText?: string;
      npcRoleId?: RoleId;
      userRoleId?: RoleId;
      conflictIdx?: number;
      turnCount?: number;
      history?: Array<{ sender: string; text: string }>;
    };

    const userText = (body.userText || "").trim();
    const npcRoleId = body.npcRoleId || "guru_mapel";
    const userRoleId = body.userRoleId || "sahabat";
    const conflictIdx = Number.isInteger(body.conflictIdx)
      ? Math.max(0, Math.min(CONFLICTS.length - 1, Number(body.conflictIdx)))
      : 0;
    const turnCount = Number(body.turnCount) || 0;

    if (!userText) {
      res.status(400).json({ error: "Pesan tidak boleh kosong." });
      return;
    }

    const npc = ROLES.find((r) => r.id === npcRoleId) || ROLES[1];
    const targetUserRole = ROLES.find((r) => r.id === userRoleId) || ROLES[3];
    const conflict = CONFLICTS[conflictIdx];

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        reply: getLocalNpcReply(userRoleId, conflictIdx, turnCount),
        source: "local",
      });
      return;
    }

    try {
      const recentContext = (body.history || [])
        .slice(-4)
        .map((m) => `${m.sender}: ${m.text}`)
        .join("\n");

      const systemInstruction = `Kamu berperan sebagai karakter dalam game edukasi "Tebak Peran di Chat" (Paguneman Basa Sunda SMA Kelas 10).
Peranmu: ${npc.label} (${npc.registerHint}).
Peran rahasia lawan bicara (PEMAIN): ${targetUserRole.label} (${targetUserRole.registerHint}).
Petunjuk konteks untuk pemain: ${targetUserRole.cueSummary}
Tugas utamamu: Balas pesan pemain dalam bahasa Sunda yang alami (1-2 kalimat) sambil memberi PETUNJUK halus lewat sapaan, undak-usuk basa, dan konteks obrolan agar pemain bisa menebak bahwa DIRINYA adalah "${targetUserRole.label}".
ATURAN KETAT:
1. JANGAN pernah menyebut label peran "${targetUserRole.label}" atau "${npc.label}" secara eksplisit.
2. Gunakan undak-usuk basa Sunda yang tepat saat menyapa seorang ${targetUserRole.label}.
3. Balas hanya teks dialog bahasa Sunda tanpa tanda kutip dan tanpa penjelasan tambahan.`;

      const prompt = `Situasi konflik: ${conflict.description} (${conflict.sundaPrompt})
Riwayat chat terakhir:
${recentContext || "(baru mulai)"}
Pesan terbaru pemain: "${userText}"`;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const replyText = interaction.output_text?.trim();
      if (!replyText) {
        res.json({
          reply: getLocalNpcReply(userRoleId, conflictIdx, turnCount),
          source: "local",
        });
        return;
      }

      res.json({ reply: replyText, source: "gemini" });
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Gagal menghubungi layanan AI";
      res.json({
        reply: getLocalNpcReply(userRoleId, conflictIdx, turnCount),
        source: "local",
        warning: errorMsg,
      });
    }
  });

  app.post("/api/evaluate", async (req, res) => {
    const body = req.body as {
      text?: string;
      userRoleId?: RoleId;
    };
    const text = (body.text || "").trim();
    const userRoleId = body.userRoleId;

    if (!text) {
      res.status(400).json({ error: "Kalimat evaluasi kosong." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(evaluateLocal(text, userRoleId));
      return;
    }

    try {
      const localBaseline = evaluateLocal(text, userRoleId);
      const userRole = ROLES.find((r) => r.id === userRoleId);

      const systemInstruction = `Kamu adalah guru bahasa Sunda kelas 10 SMA yang menilai ketepatan undak-usuk basa dalam game "Tebak Peran di Chat".
Nilai kalimat siswa berikut secara adil:
- registerScore: 2 jika konsisten memakai basa Sunda (loma atau lemes) yang wajar, 1 jika masih kurang jelas ragam bahasanya, 0 jika tidak memakai bahasa Sunda sama sekali.
- indoPenalty: -1 jika terdapat kata bahasa Indonesia yang mencolok (seperti aku, kamu, saya, makan, pulang, kenapa, sudah, belum, mau, tolong), 0 jika bersih.
- feedback: 1 kalimat singkat dalam bahasa Indonesia/Sunda yang ramah dan mendidik. PENTING: JANGAN membocorkan peran rahasia siswa (${userRole?.label ?? "rahasia"}) di dalam feedback!`;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input: `Kalimat siswa: "${text}"`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              registerScore: {
                type: "integer",
                description: "Skor konsistensi register antara 0 sampai 2",
              },
              indoPenalty: {
                type: "integer",
                description: "Penalti kata Indonesia: 0 atau -1",
              },
              feedback: {
                type: "string",
                description: "Umpan balik singkat tanpa menyebut peran rahasia",
              },
            },
            required: ["registerScore", "indoPenalty", "feedback"],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.json(localBaseline);
        return;
      }

      const parsed = JSON.parse(raw) as {
        registerScore?: number;
        indoPenalty?: number;
        feedback?: string;
      };

      const registerScore = Math.max(
        0,
        Math.min(2, Number(parsed.registerScore ?? localBaseline.registerScore))
      );
      const indoPenalty =
        Number(parsed.indoPenalty) <= -1 || localBaseline.indoPenalty === -1
          ? -1
          : 0;
      const feedback =
        typeof parsed.feedback === "string" && parsed.feedback.trim().length > 0
          ? parsed.feedback.trim()
          : localBaseline.feedback;

      res.json({
        registerScore,
        indoPenalty,
        feedback,
        source: "gemini",
      });
    } catch {
      res.json(evaluateLocal(text, userRoleId));
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
