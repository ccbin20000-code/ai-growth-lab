export type GeminiAction =
  | 'chat'
  | 'onboarding_plan'
  | 'weekly_missions'
  | 'korean_lab'
  | 'english_lab'
  | 'math_lab'
  | 'practice_lab'
  | 'writing_lab'
  | 'thinking_lab'
  | 'speaking_lab'
  | 'mind_lab'
  | 'dream_lab'
  | 'parent_coaching';

export interface GeminiClientResult<T = unknown> {
  ok: boolean;
  code?: string;
  model?: string;
  data?: T;
  text?: string;
  error?: string;
}

export interface HealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
}

let cachedSessionId: string | null = null;
function getSessionId(): string {
  if (cachedSessionId) return cachedSessionId;
  try {
    const existing = sessionStorage.getItem('ai_growth_lab_sid');
    if (existing) {
      cachedSessionId = existing;
      return existing;
    }
    const created = `sid_${Math.random().toString(36).slice(2, 11)}`;
    sessionStorage.setItem('ai_growth_lab_sid', created);
    cachedSessionId = created;
    return created;
  } catch {
    return 'sid_fallback';
  }
}

export async function checkApiHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { ok: false, aiConfigured: false, model: 'gemini-4-hydrogen' };
    }
    const json = (await res.json()) as Partial<HealthStatus>;
    return {
      ok: Boolean(json.ok),
      aiConfigured: Boolean(json.aiConfigured),
      model: json.model || 'gemini-4-hydrogen',
    };
  } catch {
    return { ok: false, aiConfigured: false, model: 'gemini-4-hydrogen' };
  }
}

export async function callGeminiApi<T = unknown>(
  action: GeminiAction,
  payload: Record<string, unknown>
): Promise<GeminiClientResult<T>> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        sessionId: getSessionId(),
        payload,
      }),
    });

    const json = (await res.json()) as GeminiClientResult<T>;
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        code: json.code || `HTTP_${res.status}`,
        error: json.error || 'AI 서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      };
    }
    return json;
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: '네트워크 연결을 확인해 주세요. AI 서버에 연결할 수 없습니다.',
    };
  }
}
