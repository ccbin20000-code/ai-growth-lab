import { getGeminiStatus } from '../../server/geminiService';

export async function handler() {
  const gemini = getGeminiStatus();
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify({
      ok: true,
      service: 'AI GROWTH LAB',
      aiConfigured: gemini.configured,
      aiAvailable: gemini.available,
      statusCode: gemini.statusCode,
      message: gemini.message,
      model: gemini.model,
      timestamp: new Date().toISOString(),
    }),
  };
}
