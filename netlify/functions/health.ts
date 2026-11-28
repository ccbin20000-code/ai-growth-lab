import { getGeminiStatus } from '../../server/geminiService';

export async function handler() {
  const gemini = getGeminiStatus();
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ok: true,
      service: 'AI GROWTH LAB',
      aiConfigured: gemini.configured,
      model: gemini.model,
      timestamp: new Date().toISOString(),
    }),
  };
}
