import { handleGeminiRequest, type GeminiRequestBody } from '../../server/geminiService';

export async function handler(event: { httpMethod?: string; body?: string | null }) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: 'Method Not Allowed' }),
    };
  }

  try {
    const parsed = event.body ? (JSON.parse(event.body) as GeminiRequestBody) : ({} as GeminiRequestBody);
    const result = await handleGeminiRequest(parsed);
    return {
      statusCode: result.status,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    };
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, error: '요청 JSON 형식이 올바르지 않습니다.' }),
    };
  }
}
