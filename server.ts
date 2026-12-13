import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/ai/status', (_req, res) => {
  res.json({ configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/ai', async (req, res) => {
  try {
    const { prompt, role, lang, context, history } = req.body as {
      prompt?: string;
      role?: string;
      lang?: 'th' | 'en';
      context?: string;
      history?: { role: 'user' | 'model'; text: string }[];
    };

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const ai = getGeminiClient();
    const languageLabel = lang === 'th' ? 'Thai (ภาษาไทย)' : 'English';

    const systemInstruction = [
      `You are the ${role || 'COLLABORA AI Assistant'} inside COLLABORA (a Creative Community & Digital Workspace platform for cross-disciplinary teams).`,
      `Respond clearly, warmly, and concisely in ${languageLabel} (max 3–4 practical sentences or concise numbered action steps).`,
      context ? `Current project/workspace context: ${context}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const formattedHistory = Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: 'user' | 'model'; text: string } =>
              Boolean(m) &&
              (m.role === 'user' || m.role === 'model') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .slice(-16)
          .map((m) => ({
            role: m.role,
            parts: [{ text: m.text.trim() }],
          }))
      : [];

    const chat = ai.chats.create({
      model: 'gemini-4-hydrogen',
      history: formattedHistory,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const response = await chat.sendMessage({
      message: prompt.trim(),
    });

    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({ error: 'AI returned an empty response.' });
      return;
    }

    res.json({ reply: text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to communicate with Gemini API.';
    let status = 500;
    if (message.includes('GEMINI_API_KEY')) status = 503;
    else if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) status = 403;
    else if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) status = 429;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`COLLABORA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
