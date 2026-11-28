import { handleGeminiRequest, type GeminiRequestBody } from '../../server/geminiService';

export async function handler(event: {
  httpMethod?: string;
  body?: string | null;
  headers?: Record<string, string | undefined>;
}) {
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
      body: JSON.stringify({ ok: false, code: 'INVALID_REQUEST', error: '허용되지 않는 요청 방식입니다.' }),
    };
  }

  try {
    const parsed = event.body ? (JSON.parse(event.body) as GeminiRequestBody) : ({} as GeminiRequestBody);
    const headers = event.headers ?? {};
    const clientIp =
      headers['x-nf-client-connection-ip'] ||
      headers['X-Nf-Client-Connection-Ip'] ||
      (headers['x-forwarded-for'] || headers['X-Forwarded-For'] || '').split(',')[0].trim() ||
      undefined;

    const result = await handleGeminiRequest(parsed, { clientIp });
    return {
      statusCode: result.status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
      body: JSON.stringify(result),
    };
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: false, code: 'INVALID_REQUEST', error: '요청 형식이 올바르지 않습니다.' }),
    };
  }
}
