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

export type AiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'API_KEY_INVALID'
  | 'MODEL_UNSUPPORTED'
  | 'QUOTA_EXCEEDED'
  | 'SERVER_CONNECTION_ERROR'
  | 'RESPONSE_FAILED'
  | 'TERMS_RESTRICTED'
  | 'RATE_LIMITED'
  | 'INVALID_REQUEST'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNKNOWN_ACTION';

export type AiHealthCode = 'READY' | 'AI_NOT_CONFIGURED' | 'TERMS_RESTRICTED' | 'MODEL_UNSUPPORTED' | 'SERVER_CONNECTION_ERROR';

export interface GeminiClientResult<T = unknown> {
  ok: boolean;
  code?: AiErrorCode | string;
  model?: string;
  rateToken?: string;
  data?: T;
  text?: string;
  error?: string;
}

export interface HealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  aiAvailable: boolean;
  statusCode: AiHealthCode;
  message: string;
  model: string;
}

const RATE_TOKEN_STORAGE_KEY = 'ai_growth_lab_rl_token_v2';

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

function getStoredRateToken(): string | undefined {
  try {
    return localStorage.getItem(RATE_TOKEN_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function saveRateToken(token: string | undefined): void {
  if (!token) return;
  try {
    localStorage.setItem(RATE_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota errors
  }
}

export function getAiErrorLabel(code?: string): string {
  switch (code) {
    case 'AI_NOT_CONFIGURED':
      return 'AI 서비스 미연결';
    case 'API_KEY_INVALID':
      return '인증 오류';
    case 'MODEL_UNSUPPORTED':
      return '지원하지 않는 모델';
    case 'QUOTA_EXCEEDED':
    case 'RATE_LIMITED':
      return '이용량 초과';
    case 'SERVER_CONNECTION_ERROR':
      return '서버 연결 오류';
    case 'RESPONSE_FAILED':
      return '응답 생성 실패';
    case 'TERMS_RESTRICTED':
      return '이용약관에 따른 사용 제한';
    default:
      return '안내';
  }
}

export async function checkApiHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) {
      return {
        ok: false,
        aiConfigured: false,
        aiAvailable: false,
        statusCode: 'SERVER_CONNECTION_ERROR',
        message: '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
        model: 'gemini-4-hydrogen',
      };
    }
    const json = (await res.json()) as Partial<HealthStatus>;
    const statusCode: AiHealthCode =
      json.statusCode || (json.aiAvailable ? 'READY' : json.aiConfigured ? 'TERMS_RESTRICTED' : 'AI_NOT_CONFIGURED');
    return {
      ok: Boolean(json.ok),
      aiConfigured: Boolean(json.aiConfigured),
      aiAvailable: Boolean(json.aiAvailable),
      statusCode,
      message:
        json.message ||
        '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
      model: json.model || 'gemini-4-hydrogen',
    };
  } catch {
    return {
      ok: false,
      aiConfigured: false,
      aiAvailable: false,
      statusCode: 'SERVER_CONNECTION_ERROR',
      message: '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
      model: 'gemini-4-hydrogen',
    };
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
        rateToken: getStoredRateToken(),
        payload,
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        code: 'SERVER_CONNECTION_ERROR',
        error: 'AI 서버와의 연결이 원활하지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
      };
    }

    const json = (await res.json()) as GeminiClientResult<T>;
    if (json.rateToken) {
      saveRateToken(json.rateToken);
    }

    if (!res.ok || !json.ok) {
      return {
        ok: false,
        code: json.code || (res.status === 451 ? 'TERMS_RESTRICTED' : res.status === 503 ? 'SERVER_CONNECTION_ERROR' : 'RESPONSE_FAILED'),
        error:
          json.error ||
          '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
      };
    }
    return json;
  } catch {
    return {
      ok: false,
      code: 'SERVER_CONNECTION_ERROR',
      error: 'AI 서버와의 연결이 원활하지 않습니다. 네트워크 상태를 확인하거나 기본 학습 기능을 이용해 주세요.',
    };
  }
}
