import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, Loader2, Mic, MicOff, PenLine, Sparkles } from 'lucide-react';
import { PhotoAttachmentField } from '../../components/PhotoAttachmentField';
import { useApp } from '../../context/AppContext';
import { THINKING_PROMPTS, WRITING_GENRES } from '../../data/catalogs';
import { analyzeWritingLocally } from '../../data/basicLearningBank';
import { callGeminiApi, getAiErrorLabel, type AiErrorCode } from '../../lib/geminiClient';
import type { WritingRecord } from '../../types/growth';

/* -------------------------------------------------------------------------- */
/* 1. AI Writing Lab (/writing)                                               */
/* -------------------------------------------------------------------------- */
export const WritingLabPage: React.FC = () => {
  const { activeChild, state, todayKst, saveWritingRecord, recordLabActivity } = useApp();
  const [genre, setGenre] = useState(WRITING_GENRES[0]);
  const [title, setTitle] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [revisedContent, setRevisedContent] = useState('');
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [listening, setListening] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [aiFeedback, setAiFeedback] = useState<WritingRecord['aiFeedback']>(undefined);
  const [showLocalCheck, setShowLocalCheck] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);

  const startVoiceDictation = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void }; webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void } }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void } }).webkitSpeechRecognition;
    if (!SpeechRec) return;
    const rec = new SpeechRec();
    rec.lang = 'ko-KR';
    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        if (currentRecordId) setRevisedContent((p) => (p ? `${p} ${transcript}` : transcript));
        else setOriginalContent((p) => (p ? `${p} ${transcript}` : transcript));
      }
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleRequestFeedback = async () => {
    const content = (currentRecordId ? revisedContent || originalContent : originalContent).trim();
    if (!content) return;
    setLoading(true);
    setError(null);

    const res = await callGeminiApi<NonNullable<WritingRecord['aiFeedback']>>('writing_lab', {
      grade: activeChild.grade,
      genre,
      title: title.trim() || `${genre} 글쓰기`,
      content,
    });

    if (res.ok && res.data) {
      setAiFeedback(res.data);
      const id = saveWritingRecord(
        {
          date: todayKst,
          genre,
          title: title.trim() || `${genre} 기록`,
          originalContent: originalContent.trim(),
          revisedContent: revisedContent.trim() || originalContent.trim(),
          attachmentIds,
          aiFeedback: res.data,
        },
        currentRecordId ?? undefined
      );
      if (!currentRecordId) {
        setCurrentRecordId(id);
        setRevisedContent(originalContent.trim());
      }
    } else {
      setError({
        code: res.code,
        message: res.error || 'AI 글쓰기 피드백을 불러오지 못했습니다. 작성본 저장과 기본 자가 점검은 바로 이용하실 수 있습니다.',
      });
      setShowLocalCheck(true);
    }
    setLoading(false);
  };

  const handleSave = (isRevision: boolean) => {
    if (!originalContent.trim()) return;
    const id = saveWritingRecord(
      {
        date: todayKst,
        genre,
        title: title.trim() || `${genre} 기록`,
        originalContent: originalContent.trim(),
        revisedContent: revisedContent.trim() || originalContent.trim(),
        attachmentIds,
        aiFeedback,
      },
      currentRecordId ?? undefined
    );
    setCurrentRecordId(id);
    if (!revisedContent) setRevisedContent(originalContent.trim());

    const gp = isRevision ? state.app_settings.pointPolicy.writingRevision : state.app_settings.pointPolicy.diary;
    recordLabActivity({
      category: 'writing',
      title: isRevision ? `글쓰기 수정본 저장 · ${title || genre}` : `글쓰기 완료 · ${title || genre}`,
      minutes: 15,
      gp,
      source: 'writing_lab',
      uniqueKey: `writing_${id}_${isRevision ? 'rev' : 'orig'}`,
    });
    setSavedNotice(isRevision ? `수정본이 저장되었습니다! (+${gp} GP)` : `최초 작성본이 저장되었습니다! (+${gp} GP)`);
  };

  const records = state.writing_records.filter((w) => w.childId === activeChild.id);
  const activeDraftText = currentRecordId ? revisedContent || originalContent : originalContent;
  const localCheck = analyzeWritingLocally(title, activeDraftText);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#8B5CF6]">스스로 쓰고 고쳐 쓰는 글쓰기 · AI는 글을 대신 쓰지 않습니다</p>
        <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 글쓰기 연구소</h1>
        <p className="text-sm text-slate-500 mt-0.5">최초 작성본과 수정본을 나란히 비교하고 9가지 항목의 따뜻한 피드백을 받아보세요.</p>
      </div>

      {/* Genre Chips */}
      <div className="flex flex-wrap gap-2">
        {WRITING_GENRES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGenre(g)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[38px] ${
              genre === g ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {savedNotice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">AI 기능 안내 · {getAiErrorLabel(error.code)}</p>
            <p>{error.message}</p>
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PenLine className="w-5 h-5 text-[#8B5CF6]" />
            <h2 className="text-base font-bold text-[#1E293B]">{genre} 작성</h2>
          </div>
          {speechSupported && (
            <button
              type="button"
              onClick={startVoiceDictation}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                listening ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#8B5CF6]" />}
              {listening ? '음성 인식 중...' : '음성으로 입력'}
            </button>
          )}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="글 제목을 지어 주세요"
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
        />

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">최초 작성본</label>
          <textarea
            rows={5}
            value={originalContent}
            onChange={(e) => setOriginalContent(e.target.value)}
            placeholder="오늘 있었던 일이나 나의 생각을 자유롭게 적어 보세요..."
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm leading-relaxed"
          />
        </div>

        {currentRecordId && (
          <div>
            <label className="block text-xs font-semibold text-[#8B5CF6] mb-1">피드백을 보고 스스로 고쳐 쓴 수정본</label>
            <textarea
              rows={5}
              value={revisedContent}
              onChange={(e) => setRevisedContent(e.target.value)}
              placeholder="AI 피드백을 참고하여 문장을 더 멋지게 다듬어 보세요..."
              className="w-full px-4 py-3 rounded-2xl border border-violet-300 bg-[#EDE9FE]/20 text-sm leading-relaxed"
            />
          </div>
        )}

        <PhotoAttachmentField
          childId={activeChild.id}
          date={todayKst}
          missionId="writing_lab"
          attachmentIds={attachmentIds}
          onAdded={(meta) => setAttachmentIds((p) => [...p, meta.id])}
          onRemoved={(id) => setAttachmentIds((p) => p.filter((x) => x !== id))}
          compact
        />

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={!originalContent.trim()}
            onClick={() => handleSave(false)}
            className="px-4 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold disabled:opacity-40 min-h-[42px]"
          >
            작성본 저장 (+{state.app_settings.pointPolicy.diary} GP)
          </button>
          <button
            type="button"
            disabled={!originalContent.trim()}
            onClick={() => setShowLocalCheck((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-40 min-h-[42px]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
            {showLocalCheck ? '기본 자가 점검 닫기' : '기본 자가 점검 (프로그램 제공)'}
          </button>
          <button
            type="button"
            disabled={loading || !originalContent.trim()}
            onClick={handleRequestFeedback}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold hover:bg-violet-600 disabled:opacity-40 min-h-[42px]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI 9가지 항목 피드백 받기
          </button>
          {currentRecordId && (
            <>
              <button
                type="button"
                onClick={() => handleSave(true)}
                className="px-4 py-2.5 rounded-xl bg-[#22C55E] text-white text-xs font-bold min-h-[42px]"
              >
                수정본 저장 (+{state.app_settings.pointPolicy.writingRevision} GP)
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen((v) => !v)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 min-h-[42px]"
              >
                {compareOpen ? '비교 닫기' : '최초본 vs 수정본 비교'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Original vs Revised Comparison */}
      {compareOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2">
            <p className="text-xs font-bold text-slate-500">최초 작성본</p>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{originalContent}</p>
          </div>
          <div className="rounded-3xl bg-white border border-violet-200 p-5 space-y-2">
            <p className="text-xs font-bold text-[#8B5CF6]">수정본</p>
            <p className="text-sm text-[#1E293B] leading-relaxed whitespace-pre-wrap">{revisedContent}</p>
          </div>
        </div>
      )}

      {/* Local Rule-based Self-Check (Explicitly Non-AI) */}
      {showLocalCheck && activeDraftText.trim() && (
        <section className="rounded-3xl bg-white border border-emerald-200 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-emerald-700">기본 글쓰기 자가 점검 (프로그램 제공 · AI 생성 아님)</p>
              <h2 className="text-base font-bold text-[#1E293B] mt-0.5">내 글 스스로 살펴보기</h2>
            </div>
            <span className="text-xs font-num text-slate-600">
              글자 수 {localCheck.charCount}자 · 문장 {localCheck.sentenceCount}개 · 문단 {localCheck.paragraphCount}개
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {localCheck.checks.map((c) => (
              <div
                key={c.label}
                className={`rounded-2xl border p-3.5 ${
                  c.done ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <p className={`font-bold ${c.done ? 'text-emerald-800' : 'text-[#1E293B]'}`}>
                  {c.done ? '✓ ' : '○ '}
                  {c.label}
                </p>
                <p className="text-slate-600 mt-1">{c.tip}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 9-Point AI Feedback */}
      {aiFeedback && (
        <section className="rounded-3xl bg-white border border-violet-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-[#5B21B6]">쑥쑥이 AI 글쓰기 피드백 (9가지 영역)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              ['잘한 점', aiFeedback.strengths],
              ['문장 구성', aiFeedback.structure],
              ['어휘 표현', aiFeedback.vocabulary],
              ['맞춤법', aiFeedback.spelling],
              ['내용 전달', aiFeedback.clarity],
              ['감정 표현', aiFeedback.emotion],
              ['구체적인 묘사', aiFeedback.vividDetail],
              ['개선할 부분', aiFeedback.improvements],
            ].map(([label, val]) => (
              <div key={label} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <p className="font-bold text-[#1E293B]">{label}</p>
                <p className="text-slate-600 mt-1 leading-relaxed">{val}</p>
              </div>
            ))}
          </div>
          {aiFeedback.expansionQuestions?.length > 0 && (
            <div className="rounded-2xl bg-[#EDE9FE]/60 p-4 text-xs text-[#4C1D95] space-y-1">
              <p className="font-bold">생각 확장 질문</p>
              {aiFeedback.expansionQuestions.map((q, idx) => (
                <p key={idx}>• {q}</p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved Writings Archive */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">저장된 글쓰기 기록 ({records.length})</h2>
        {records.map((r) => (
          <div
            key={r.id}
            onClick={() => {
              setCurrentRecordId(r.id);
              setGenre(r.genre);
              setTitle(r.title);
              setOriginalContent(r.originalContent);
              setRevisedContent(r.revisedContent);
              setAiFeedback(r.aiFeedback);
              setCompareOpen(true);
            }}
            className="cursor-pointer rounded-2xl bg-[#F8FAFC] border border-slate-200 hover:border-[#8B5CF6] p-4 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-[#8B5CF6]">{r.genre}</span>
              <span className="font-num">{r.date}</span>
            </div>
            <p className="text-sm font-bold text-[#1E293B] mt-1">{r.title}</p>
            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{r.revisedContent || r.originalContent}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. AI Thinking Lab (/thinking)                                             */
/* -------------------------------------------------------------------------- */
export const ThinkingLabPage: React.FC = () => {
  const { activeChild, state, todayKst, saveThinkingRecord, recordLabActivity } = useApp();
  const [promptIdx, setPromptIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [latestFeedback, setLatestFeedback] = useState<{ praise: string; insight: string; followUpQuestions: string[] } | null>(null);

  const currentPrompt = THINKING_PROMPTS[promptIdx % THINKING_PROMPTS.length];
  const history = state.thinking_records.filter((r) => r.childId === activeChild.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setLoading(true);
    setError(null);

    const res = await callGeminiApi<{ praise: string; insight: string; followUpQuestions: string[] }>('thinking_lab', {
      grade: activeChild.grade,
      question: currentPrompt,
      answer: answer.trim(),
    });

    const feedback = res.ok && res.data ? res.data : undefined;
    if (!res.ok) {
      setError({
        code: res.code,
        message: `${res.error || 'AI 피드백을 불러오지 못했습니다.'} (작성한 나의 생각은 안전하게 저장되고 포인트가 적립되었습니다.)`,
      });
    }
    if (feedback) setLatestFeedback(feedback);

    saveThinkingRecord({
      date: todayKst,
      question: currentPrompt,
      answer: answer.trim(),
      aiFeedback: feedback,
    });
    recordLabActivity({
      category: 'thinking',
      title: 'AI 생각 연구소 답변 완료',
      minutes: 10,
      gp: state.app_settings.pointPolicy.thinking,
      source: 'thinking_lab',
      uniqueKey: `thinking_${promptIdx}`,
    });
    setAnswer('');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">AI 생각 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5">매일 새로운 사고력 질문에 답하고 쑥쑥이의 칭찬과 확장 질문을 만나보세요.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPromptIdx((i) => (i + 1) % THINKING_PROMPTS.length);
            setLatestFeedback(null);
          }}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
        >
          다른 질문 보기 →
        </button>
      </div>

      <form onSubmit={handleSubmit} className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-indigo-600">오늘의 사고력 질문</p>
            <h2 className="text-lg font-bold text-[#1E293B] mt-0.5">{currentPrompt}</h2>
          </div>
        </div>

        <textarea
          rows={4}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="정답은 없어요! 내가 상상하는 생각을 자유롭게 적어 보세요."
          className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm"
        />

        {error && (
          <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 space-y-0.5">
            <p className="font-bold">AI 기능 안내 · {getAiErrorLabel(error.code)}</p>
            <p>{error.message}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !answer.trim()}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 disabled:opacity-40 min-h-[44px]"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          생각 저장하고 AI 질문 받기 (+{state.app_settings.pointPolicy.thinking} GP)
        </button>
      </form>

      {latestFeedback && (
        <div className="rounded-3xl bg-[#EDE9FE]/50 border border-violet-200 p-5 space-y-2.5 text-sm">
          <p className="font-bold text-[#5B21B6]">{latestFeedback.praise}</p>
          <p className="text-slate-700 text-xs">{latestFeedback.insight}</p>
          <div className="pt-1 space-y-1 text-xs text-[#4C1D95]">
            <p className="font-bold">한 걸음 더 생각해 볼까?</p>
            {latestFeedback.followUpQuestions.map((q, i) => (
              <p key={i}>• {q}</p>
            ))}
          </div>
        </div>
      )}

      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">나의 생각 기록 ({history.length})</h2>
        {history.map((h) => (
          <div key={h.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5 text-xs">
            <p className="text-slate-500 font-num">{h.date}</p>
            <p className="font-bold text-sm text-[#1E293B]">Q. {h.question}</p>
            <p className="text-slate-700">A. {h.answer}</p>
            {h.aiFeedback && <p className="text-[#6D28D9] pt-1">쑥쑥이: {h.aiFeedback.praise}</p>}
          </div>
        ))}
      </section>
    </div>
  );
};
