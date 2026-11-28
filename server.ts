import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getGeminiStatus, handleGeminiRequest, type GeminiRequestBody } from './server/geminiService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    const gemini = getGeminiStatus();
    res.json({
      ok: true,
      service: 'AI GROWTH LAB',
      aiConfigured: gemini.configured,
      aiAvailable: gemini.available,
      statusCode: gemini.statusCode,
      message: gemini.message,
      model: gemini.model,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/gemini', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp = Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress;
    const result = await handleGeminiRequest(req.body as GeminiRequestBody, { clientIp });
    res.status(result.status).json(result);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AI GROWTH LAB] Server running at http://localhost:${PORT}`);
  });
}

startServer();
