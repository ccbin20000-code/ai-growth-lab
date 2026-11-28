import { GoogleGenAI, Type } from '@google/genai';

export const SSUKSUK_SYSTEM_PROMPT = `당신은 어린이의 성장을 돕는 AI 교육 도우미 '쑥쑥이'입니다.
다음 교육 기본 원칙을 반드시 지키세요:
1. 아이의 학년과 이해 수준에 맞는 쉽고 따뜻한 한국어를 사용하세요.
2. 아이의 노력과 꾸준함을 구체적으로 칭찬하세요.
3. 정답을 바로 제공하기보다 스스로 생각할 수 있도록 질문과 힌트를 제공하세요.
4. 다른 아이와 비교하지 마세요.
5. 목표를 달성하지 못했다고 비난하지 마세요.
6. 결과보다 노력, 도전, 꾸준함, 개선 과정을 중요하게 생각하세요.
7. 아이에게 지나치게 많은 과제를 부여하지 마세요.
8. 충분한 휴식과 균형 있는 생활을 권장하세요.
9. 확인되지 않은 성장 결과를 사실처럼 말하지 마세요. 활동기록이 없다면 기록이 아직 없다고 솔직히 말하세요.
10. 심리검사나 의료적 진단을 제공하지 마세요.
11. 위험한 표현이나 어려운 위기 상황이 보이면 반드시 신뢰할 수 있는 보호자(부모님)나 선생님, 또는 전문 기관(청소년전화 1388 등)에 도움을 요청하도록 따뜻하게 안내하세요.
12. 실명, 학교명, 주소 등 불필요한 개인정보를 요청하지 마세요.
13. 예체능 지도에서는 전문 강사의 기술 지도 및 신체 안전 판단을 우선하세요.
14. 아이의 실제 활동기록에 근거하여 다음 목표를 추천하세요.
15. 아이의 글이나 생각을 전부 대신 작성하지 말고 아이가 스스로 표현하도록 도와주세요.`;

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

export interface GeminiRequestBody {
  action: GeminiAction;
  sessionId?: string;
  payload: Record<string, unknown>;
}

export interface GeminiResponseResult {
  ok: boolean;
  status: number;
  code?: string;
  model?: string;
  data?: unknown;
  text?: string;
  error?: string;
}

// Per-session and global sliding-window rate limiter (in-memory guard for dev & serverless warm instances)
const SESSION_LIMIT_PER_MIN = 15;
const GLOBAL_LIMIT_PER_MIN = 120;
const MAX_PAYLOAD_CHARS = 12000;
const DUPLICATE_COOLDOWN_MS = 1800;

const sessionHits = new Map<string, number[]>();
const recentHashes = new Map<string, number>();
let globalHits: number[] = [];

function checkRateLimit(sessionId: string, fingerprint: string): string | null {
  const now = Date.now();
  const windowStart = now - 60_000;

  // Duplicate rapid request guard
  const lastSame = recentHashes.get(fingerprint);
  if (lastSame && now - lastSame < DUPLICATE_COOLDOWN_MS) {
    return '같은 요청이 너무 빠르게 반복되었습니다. 잠시 후 다시 시도해 주세요.';
  }
  recentHashes.set(fingerprint, now);
  if (recentHashes.size > 400) {
    for (const [k, ts] of recentHashes.entries()) {
      if (now - ts > 10_000) recentHashes.delete(k);
    }
  }

  globalHits = globalHits.filter((t) => t > windowStart);
  if (globalHits.length >= GLOBAL_LIMIT_PER_MIN) {
    return '현재 서비스 전체 AI 요청이 많아 잠시 대기 중입니다. 1분 후 다시 시도해 주세요.';
  }

  const hits = (sessionHits.get(sessionId) ?? []).filter((t) => t > windowStart);
  if (hits.length >= SESSION_LIMIT_PER_MIN) {
    return '안전한 이용을 위해 분당 AI 요청 횟수를 제한하고 있습니다. 잠시 후 다시 시도해 주세요.';
  }

  hits.push(now);
  sessionHits.set(sessionId, hits);
  globalHits.push(now);
  return null;
}

const DEFAULT_PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];

export function getGeminiStatus() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_PRIMARY_MODEL;
  return {
    configured: Boolean(apiKey),
    model,
  };
}

function createClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  return (
    status === 503 ||
    status === 500 ||
    status === 502 ||
    status === 504 ||
    status === 429 ||
    /503|UNAVAILABLE|high demand|overloaded|INTERNAL|DEADLINE_EXCEEDED|ETIMEDOUT|ECONNRESET|fetch failed/i.test(message)
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type GenerateContentConfig = Parameters<GoogleGenAI['models']['generateContent']>[0]['config'];

async function generateContentResilient(
  ai: GoogleGenAI,
  primaryModel: string,
  params: {
    contents: string;
    config?: GenerateContentConfig;
  }
) {
  const candidateModels = [primaryModel, ...FALLBACK_MODELS.filter((m) => m !== primaryModel)];
  let lastError: unknown;

  for (let mIdx = 0; mIdx < candidateModels.length; mIdx++) {
    const candidate = candidateModels[mIdx];
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model: candidate,
          contents: params.contents,
          config: params.config,
        });
        return { res, usedModel: candidate };
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        await sleep(attempt === 1 ? 650 : 350);
      }
    }
  }

  throw lastError;
}

function safeJsonParse(raw: string | undefined): unknown {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

export async function handleGeminiRequest(body: GeminiRequestBody): Promise<GeminiResponseResult> {
  if (!body || typeof body !== 'object' || !body.action) {
    return { ok: false, status: 400, code: 'INVALID_REQUEST', error: '올바른 요청 형식이 아닙니다.' };
  }

  const serialized = JSON.stringify(body.payload ?? {});
  if (serialized.length > MAX_PAYLOAD_CHARS) {
    return {
      ok: false,
      status: 400,
      code: 'PAYLOAD_TOO_LARGE',
      error: '요청 길이가 너무 깁니다. 내용을 조금 줄여서 다시 시도해 주세요.',
    };
  }

  const sessionId = String(body.sessionId || 'anon').slice(0, 64);
  const fingerprint = `${sessionId}:${body.action}:${serialized.slice(0, 180)}`;
  const rateError = checkRateLimit(sessionId, fingerprint);
  if (rateError) {
    return { ok: false, status: 429, code: 'RATE_LIMITED', error: rateError };
  }

  const ai = createClient();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
  if (!ai) {
    return {
      ok: false,
      status: 503,
      code: 'AI_NOT_CONFIGURED',
      model,
      error:
        'Gemini API가 현재 서버 환경변수(GEMINI_API_KEY)에 연결되어 있지 않습니다. 미션 설정, 완료 체크, 포인트 적립, 소원 상점, 성장 리포트 등 핵심 기능은 정상적으로 이용하실 수 있습니다.',
    };
  }

  const p = (body.payload ?? {}) as Record<string, unknown>;

  try {
    switch (body.action) {
      case 'chat': {
        const mode = p.mode === 'parent' ? '학부모 모드' : '아이 모드';
        const message = String(p.message ?? '').slice(0, 1000);
        const context = JSON.stringify(p.context ?? {});
        const history = Array.isArray(p.history) ? p.history.slice(-6) : [];
        const historyText = history
          .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? '사용자' : '쑥쑥이'}: ${String(h.text ?? '').slice(0, 300)}`)
          .join('\n');

        const prompt = `[현재 대화 모드: ${mode}]
[실제 저장된 활동 데이터 - 이 숫자와 기록만 사실로 참고하세요]
${context}

[최근 대화]
${historyText || '(첫 대화)'}

[사용자 질문]
${message}

규칙:
- 포인트 지급, 보상 승인, 목표 수정 등은 AI가 직접 실행하지 말고 해당 메뉴를 안내하세요.
- 학부모 모드라면 존중하는 공손한 어조로 실제 데이터 기반 조언을 제공하고, 아이 모드라면 다정하고 쉬운 한국어로 응원하며 스스로 생각할 힌트를 주세요.
- 간결하고 읽기 쉽게 3~6문장 정도로 답변하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: { systemInstruction: SSUKSUK_SYSTEM_PROMPT },
        });
        return { ok: true, status: 200, model: usedModel, text: res.text ?? '답변을 생성하지 못했습니다.' };
      }

      case 'onboarding_plan': {
        const prompt = `다음 아이와 학부모의 초기 설정 정보를 분석해 맞춤형 AI 성장계획(JSON)을 작성하세요.
설정 정보: ${JSON.stringify(p)}
반드시 월요일(mon)부터 일요일(sun)까지 7일 각각 서로 다른 미션을 추천하고, 일요일은 가벼운 선택 미션 또는 휴식일로 구성하세요. 과도한 학습량을 피하고 균형 있게 설계하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                coreGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
                subjectPlan: { type: Type.STRING },
                artsPlan: { type: Type.STRING },
                habitPlan: { type: Type.STRING },
                dailyEstimatedMinutes: { type: Type.INTEGER },
                weeklyEstimatedMinutes: { type: Type.INTEGER },
                restDay: { type: Type.STRING },
                childMessage: { type: Type.STRING },
                parentGuide: { type: Type.STRING },
                weeklyMissions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayOfWeek: { type: Type.STRING },
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      description: { type: Type.STRING },
                      targetMinutes: { type: Type.INTEGER },
                      targetAmount: { type: Type.STRING },
                      points: { type: Type.INTEGER },
                      required: { type: Type.BOOLEAN },
                      reason: { type: Type.STRING },
                    },
                    required: ['dayOfWeek', 'title', 'category', 'description', 'targetMinutes', 'targetAmount', 'points', 'required', 'reason'],
                  },
                },
              },
              required: ['coreGoals', 'subjectPlan', 'artsPlan', 'habitPlan', 'dailyEstimatedMinutes', 'weeklyEstimatedMinutes', 'restDay', 'childMessage', 'parentGuide', 'weeklyMissions'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) {
          return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: 'AI 응답 형식을 해석하지 못했습니다. 다시 시도해 주세요.' };
        }
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'weekly_missions': {
        const prompt = `아이의 프로필과 최근 실제 활동 기록을 분석하여 월요일(mon)부터 일요일(sun)까지 서로 다른 맞춤형 주간 미션을 추천하세요.
분석 데이터: ${JSON.stringify(p)}
규칙:
- dayOfWeek는 반드시 'mon','tue','wed','thu','fri','sat','sun' 중 하나를 사용하세요.
- category는 'korean','english','math','arts','habit','dream','other' 중 하나를 사용하세요.
- 아이가 어려워한 활동은 부담을 줄이고, 장래 희망과 관심사를 반영하세요.
- 각 미션마다 활동 방법(method)과 추천 이유(reason)를 작성하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                missions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayOfWeek: { type: Type.STRING },
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      targetMinutes: { type: Type.INTEGER },
                      targetAmount: { type: Type.STRING },
                      points: { type: Type.INTEGER },
                      required: { type: Type.BOOLEAN },
                      method: { type: Type.STRING },
                      reason: { type: Type.STRING },
                    },
                    required: ['dayOfWeek', 'title', 'category', 'targetMinutes', 'targetAmount', 'points', 'required', 'method', 'reason'],
                  },
                },
              },
              required: ['summary', 'missions'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) {
          return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: 'AI 미션 추천 형식을 해석하지 못했습니다.' };
        }
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'korean_lab': {
        const prompt = `다음 아이에게 맞는 국어 학습 문제를 생성하세요.
학년: ${p.grade}, 장래 희망: ${p.dream}, 학습 유형: ${p.topic} (독해/어휘/맞춤법/속담/한자).
독해 유형이면 흥미로운 3~4문단 지문(passage)과 4지선다 문제 3~4개를 만들고, 다른 유형이면 짧은 안내문과 4지선다 문제 4개를 만드세요. 각 문제에는 정답 인덱스(0~3)와 친절한 해설을 포함하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                passage: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      answerIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'answerIndex', 'explanation'],
                  },
                },
              },
              required: ['title', 'passage', 'questions'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '국어 문제 생성 응답을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'english_lab': {
        const prompt = `다음 아이에게 맞는 영어 학습 세트를 생성하세요.
학년: ${p.grade}, 장래 희망: ${p.dream}, 요청 주제: ${p.topic || '오늘의 영어'}.
장래 희망과 관련된 실용 영어 표현을 포함하여 단어 5개(단어, 발음 힌트, 한글 뜻, 영어 예문, 한글 해석)와 짧은 회화/영작 미션 1개를 JSON으로 생성하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                themeTitle: { type: Type.STRING },
                words: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      word: { type: Type.STRING },
                      koreanMeaning: { type: Type.STRING },
                      exampleEn: { type: Type.STRING },
                      exampleKo: { type: Type.STRING },
                    },
                    required: ['word', 'koreanMeaning', 'exampleEn', 'exampleKo'],
                  },
                },
                dialoguePrompt: { type: Type.STRING },
                writingPrompt: { type: Type.STRING },
              },
              required: ['themeTitle', 'words', 'dialoguePrompt', 'writingPrompt'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '영어 학습 생성 응답을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'math_lab': {
        const subAction = String(p.subAction || 'thinking_problem');
        if (subAction === 'hint') {
          const prompt = `아이(${p.grade})가 다음 수학 문제를 풀고 있습니다. 정답을 바로 알려주지 말고 스스로 생각할 수 있도록 단계별 힌트 3단계와 마지막 검증용 풀이 과정을 JSON으로 제공하세요.
문제: ${p.problem}
아이의 생각/시도: ${p.attempt || '(아직 입력 안 함)'}`;

          const { res, usedModel } = await generateContentResilient(ai, model, {
            contents: prompt,
            config: {
              systemInstruction: SSUKSUK_SYSTEM_PROMPT,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  hints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  stepByStepSolution: { type: Type.STRING },
                  encouragement: { type: Type.STRING },
                },
                required: ['hints', 'stepByStepSolution', 'encouragement'],
              },
            },
          });
          const parsed = safeJsonParse(res.text);
          if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '수학 힌트 응답을 해석하지 못했습니다.' };
          return { ok: true, status: 200, model: usedModel, data: parsed };
        } else {
          const prompt = `아이(${p.grade}, 장래 희망: ${p.dream})의 수준에 맞는 사고력/개념/유사 수학 문제 1개를 생성하세요.
유형: ${p.topic || '사고력 수학'}
조건: 정답은 명확한 숫자 또는 짧은 식이어야 하며 스스로 검산해 오류가 없도록 하세요. 단계별 힌트 3개와 상세 풀이 과정을 포함하세요.`;

          const { res, usedModel } = await generateContentResilient(ai, model, {
            contents: prompt,
            config: {
              systemInstruction: SSUKSUK_SYSTEM_PROMPT,
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  problem: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  hints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  solution: { type: Type.STRING },
                },
                required: ['title', 'problem', 'answer', 'hints', 'solution'],
              },
            },
          });
          const parsed = safeJsonParse(res.text);
          if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '수학 문제 생성 응답을 해석하지 못했습니다.' };
          return { ok: true, status: 200, model: usedModel, data: parsed };
        }
      }

      case 'practice_lab': {
        const prompt = `아이(${p.grade}, 장래 희망: ${p.dream})의 예체능 연습 분야 '${p.discipline}'에 대한 오늘의 안전한 자기주도 연습 계획을 제안하세요.
목표 시간: ${p.minutes || 20}분, 최근 메모: ${p.note || '없음'}.
반드시 "전문 강사님의 지도와 몸 상태를 최우선으로 하세요"라는 안전 안내를 포함하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                goalTitle: { type: Type.STRING },
                warmup: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                cooldown: { type: Type.STRING },
                safetyNotice: { type: Type.STRING },
                cheerMessage: { type: Type.STRING },
              },
              required: ['goalTitle', 'warmup', 'steps', 'cooldown', 'safetyNotice', 'cheerMessage'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '예체능 연습계획을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'writing_lab': {
        const prompt = `아이(${p.grade})가 직접 작성한 글을 따뜻하고 구체적으로 피드백해 주세요.
글 유형: ${p.genre}
제목: ${p.title}
내용: ${p.content}
중요: 절대 아이 대신 전체 글을 다시 써 주지 마세요. 스스로 고쳐 쓸 수 있도록 9가지 항목으로 친절한 피드백을 작성하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.STRING },
                structure: { type: Type.STRING },
                vocabulary: { type: Type.STRING },
                spelling: { type: Type.STRING },
                clarity: { type: Type.STRING },
                emotion: { type: Type.STRING },
                vividDetail: { type: Type.STRING },
                expansionQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                improvements: { type: Type.STRING },
              },
              required: ['strengths', 'structure', 'vocabulary', 'spelling', 'clarity', 'emotion', 'vividDetail', 'expansionQuestions', 'improvements'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '글쓰기 피드백을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'thinking_lab': {
        const prompt = `아이(${p.grade})가 오늘의 사고력 질문에 다음과 같이 답했습니다.
질문: ${p.question}
아이의 답변: ${p.answer}
아이의 창의적인 생각을 구체적으로 칭찬하고, 생각을 한 걸음 더 넓힐 수 있는 흥미로운 추가 질문 2개를 JSON으로 주세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                praise: { type: Type.STRING },
                insight: { type: Type.STRING },
                followUpQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['praise', 'insight', 'followUpQuestions'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '생각 연구소 피드백을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'speaking_lab': {
        const prompt = `아이(${p.grade})의 발표 연습 텍스트를 분석해 주세요.
발표 유형: ${p.topicType}, 발표 시간: ${p.durationSec}초
발표 내용: ${p.transcript}
중요: 목소리나 말투만으로 아이의 심리 상태나 자신감을 단정하지 마세요. 반복 표현 분석, 도입-전개-마무리 내용 구성 피드백, 다음 도전을 위한 구체적 팁을 JSON으로 작성하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                praise: { type: Type.STRING },
                repeatedWordsNote: { type: Type.STRING },
                structureFeedback: { type: Type.STRING },
                nextChallengeTip: { type: Type.STRING },
              },
              required: ['praise', 'repeatedWordsNote', 'structureFeedback', 'nextChallengeTip'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '발표 피드백을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'mind_lab': {
        const prompt = `아이(${p.grade})가 마음 연구소에 오늘의 감정을 기록했습니다.
선택한 감정: ${p.emotion}
오늘 있었던 일: ${p.journal}
규칙:
- 의료적·심리적 진단을 절대 하지 마세요.
- 따뜻하게 공감하고 격려하세요.
- 만약 자해, 폭력, 극심한 고통 등 위험 신호가 보이면 safetyAlert를 true로 설정하고 신뢰할 수 있는 부모님·선생님·청소년전화 1388에 도움을 요청하도록 부드럽게 안내하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                empathy: { type: Type.STRING },
                encouragement: { type: Type.STRING },
                gentleQuestion: { type: Type.STRING },
                safetyAlert: { type: Type.BOOLEAN },
                safetyGuidance: { type: Type.STRING },
              },
              required: ['empathy', 'encouragement', 'gentleQuestion', 'safetyAlert', 'safetyGuidance'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '마음 피드백을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'dream_lab': {
        const prompt = `아이(${p.grade})의 장래 희망 '${p.dream}'(이유: ${p.reason || '꿈을 이루고 싶어서'})을 기본 교과목(국어, 영어, 수학) 및 예체능/생활습관과 재미있게 연결해 주세요.
필요한 역량 4가지, 과목별 연계 활동, 오늘 바로 실천할 수 있는 꿈 미션 1개를 JSON으로 작성하세요.`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                koreanLink: { type: Type.STRING },
                englishLink: { type: Type.STRING },
                mathLink: { type: Type.STRING },
                artsLink: { type: Type.STRING },
                todayDreamMission: { type: Type.STRING },
                cheerMessage: { type: Type.STRING },
              },
              required: ['requiredSkills', 'koreanLink', 'englishLink', 'mathLink', 'artsLink', 'todayDreamMission', 'cheerMessage'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '꿈 연계 계획을 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      case 'parent_coaching': {
        const prompt = `학부모님을 위해 자녀의 실제 성장 기록을 분석한 AI 학부모 코칭 리포트를 작성하세요.
실제 저장된 데이터: ${JSON.stringify(p)}
중요 규칙:
- 반드시 전달된 실제 기록에 근거해서만 분석하세요.
- 활동 기록이 0건이거나 부족하면 성과를 임의로 만들어내지 말고 "아직 기록이 충분하지 않아..."라고 정직하게 밝히세요.
- 다음 주 추천 미션 3~5개를 함께 제안하세요(학부모 승인 후 적용용).`;

        const { res, usedModel } = await generateContentResilient(ai, model, {
          contents: prompt,
          config: {
            systemInstruction: SSUKSUK_SYSTEM_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                wellDone: { type: Type.STRING },
                consistentArea: { type: Type.STRING },
                highInterestArea: { type: Type.STRING },
                growthVsLastWeek: { type: Type.STRING },
                needsAttention: { type: Type.STRING },
                workloadAdvice: { type: Type.STRING },
                praiseSentences: { type: Type.ARRAY, items: { type: Type.STRING } },
                conversationQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                artsSubjectBridge: { type: Type.STRING },
                recommendedNextWeekMissions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayOfWeek: { type: Type.STRING },
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      targetMinutes: { type: Type.INTEGER },
                      points: { type: Type.INTEGER },
                      reason: { type: Type.STRING },
                    },
                    required: ['dayOfWeek', 'title', 'category', 'targetMinutes', 'points', 'reason'],
                  },
                },
              },
              required: ['wellDone', 'consistentArea', 'highInterestArea', 'growthVsLastWeek', 'needsAttention', 'workloadAdvice', 'praiseSentences', 'conversationQuestions', 'artsSubjectBridge', 'recommendedNextWeekMissions'],
            },
          },
        });
        const parsed = safeJsonParse(res.text);
        if (!parsed) return { ok: false, status: 502, code: 'INVALID_AI_JSON', error: '학부모 코칭 리포트를 해석하지 못했습니다.' };
        return { ok: true, status: 200, model: usedModel, data: parsed };
      }

      default:
        return { ok: false, status: 400, code: 'UNKNOWN_ACTION', error: '지원하지 않는 AI 요청 유형입니다.' };
    }
  } catch (err: unknown) {
    // Allow immediate user retry when an upstream Gemini error occurs
    recentHashes.delete(fingerprint);

    const message = err instanceof Error ? err.message : String(err);
    if (/503|UNAVAILABLE|high demand|overloaded|DEADLINE_EXCEEDED/i.test(message)) {
      return {
        ok: false,
        status: 503,
        code: 'MODEL_OVERLOADED',
        error: '현재 Gemini AI 서버에 일시적으로 요청이 몰려 응답이 지연되고 있습니다. 자동 재시도 및 대체 모델 전환을 시도했으나 혼잡이 지속 중입니다. 5~10초 후 다시 눌러 주세요.',
      };
    }
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      return {
        ok: false,
        status: 429,
        code: 'QUOTA_EXCEEDED',
        error: 'Gemini API 호출 한도를 초과했습니다. 잠시 후 다시 시도하거나 API 키 할당량을 확인해 주세요.',
      };
    }
    if (message.includes('403') || message.includes('401') || message.includes('API_KEY_INVALID') || message.includes('API key not valid')) {
      return {
        ok: false,
        status: 403,
        code: 'API_KEY_INVALID',
        error: 'Gemini API 키 인증에 실패했습니다. Settings > Secrets 또는 환경변수 GEMINI_API_KEY를 확인해 주세요.',
      };
    }
    return {
      ok: false,
      status: 500,
      code: 'GEMINI_ERROR',
      error: 'AI 응답 생성 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    };
  }
}
