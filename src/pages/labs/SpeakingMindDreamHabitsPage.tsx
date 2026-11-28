import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Compass,
  Heart,
  Loader2,
  Lock,
  Mic,
  Plus,
  Share2,
  ShieldAlert,
  Sparkles,
  Sprout,
  Square,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EMOTION_OPTIONS, HABIT_OPTIONS, SPEAKING_TOPICS } from '../../data/catalogs';
import { getBasicDreamGuide } from '../../data/basicLearningBank';
import { callGeminiApi, getAiErrorLabel, type AiErrorCode } from '../../lib/geminiClient';
import type { EmotionRecord } from '../../types/growth';

/* -------------------------------------------------------------------------- */
/* 1. AI Speaking Lab (/speaking)                                             */
/* -------------------------------------------------------------------------- */
function analyzeRepeatedWords(text: string): Array<{ word: string; count: number }> {
  const words = text
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const counts = new Map<string, number>();
  words.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 1));
  return Array.from(counts.entries())
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));
}

export const SpeakingLabPage: React.FC = () => {
  const { activeChild, state, todayKst, saveSpeakingRecord, recordLabActivity } = useApp();
  const [topicId, setTopicId] = useState(SPEAKING_TOPICS[0].id);
  const [transcript, setTranscript] = useState('');
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string; isMicNotice?: boolean } | null>(null);
  const [feedback, setFeedback] = useState<{
    praise: string;
    repeatedWordsNote: string;
    structureFeedback: string;
    nextChallengeTip: string;
  } | null>(null);

  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const currentTopic = SPEAKING_TOPICS.find((t) => t.id === topicId) ?? SPEAKING_TOPICS[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setError(null);
    setElapsedSec(0);
    setAudioUrl(null);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        chunksRef.current = [];
        mr.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          setAudioUrl(URL.createObjectURL(blob));
          stream.getTracks().forEach((tr) => tr.stop());
        };
        mediaRecRef.current = mr;
        mr.start();
      }
      setRecording(true);
      timerRef.current = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    } catch {
      setError({
        isMicNotice: true,
        message: '마이크 권한을 사용할 수 없어 텍스트 발표 연습 모드로 전환합니다. 타이머와 함께 직접 입력해 보세요.',
      });
      setRecording(true);
      timerRef.current = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
      mediaRecRef.current.stop();
    }
    setRecording(false);
  };

  const handleAnalyze = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError(null);
    const repeated = analyzeRepeatedWords(transcript);
    const res = await callGeminiApi<NonNullable<typeof feedback>>('speaking_lab', {
      grade: activeChild.grade,
      topicType: currentTopic.label,
      durationSec: elapsedSec || currentTopic.targetSec,
      transcript: transcript.trim(),
    });
    if (res.ok && res.data) {
      setFeedback(res.data);
    } else {
      setError({
        code: res.code,
        message: `${res.error || 'AI 피드백을 불러오지 못했습니다.'} (발표 기록과 반복 표현 분석은 정상적으로 저장되었습니다.)`,
      });
    }

    saveSpeakingRecord({
      date: todayKst,
      topicType: currentTopic.label,
      durationSec: elapsedSec,
      transcript: transcript.trim(),
      repeatedWords: repeated,
      aiFeedback: res.ok && res.data ? res.data : undefined,
    });
    recordLabActivity({
      category: 'speaking',
      title: `AI 발표 연구소 · ${currentTopic.label}`,
      minutes: Math.max(5, Math.ceil(elapsedSec / 60)),
      gp: state.app_settings.pointPolicy.speaking,
      source: 'speaking_lab',
      uniqueKey: `speak_${topicId}_${transcript.length}`,
    });
    setLoading(false);
  };

  const repeatedLive = analyzeRepeatedWords(transcript);
  const history = state.speaking_records.filter((r) => r.childId === activeChild.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">AI 발표 연구소</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          발표 타이머, 음성 녹음·다시 듣기, 반복 표현 분석과 내용 구성 피드백을 제공합니다. 목소리만으로 심리 상태나 자신감을 단정하지 않습니다.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SPEAKING_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTopicId(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[38px] ${
              topicId === t.id ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {t.label} ({t.targetSec}초)
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-amber-600">선택 주제</p>
            <h2 className="text-lg font-bold text-[#1E293B]">
              {currentTopic.label} · 목표 {currentTopic.targetSec}초
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold font-num text-[#1E293B]">{elapsedSec}초</span>
            {!recording ? (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold min-h-[42px]"
              >
                <Mic className="w-4 h-4" /> 녹음/타이머 시작
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold min-h-[42px]"
              >
                <Square className="w-4 h-4" /> 종료
              </button>
            )}
          </div>
        </div>

        {audioUrl && (
          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-600 mb-1.5">내 발표 녹음 다시 듣기</p>
            <audio controls src={audioUrl} className="w-full h-9" />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">발표 대본 또는 말한 내용 입력</label>
          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="안녕하세요! 저는 뮤지컬 배우를 꿈꾸는 꿈나무입니다..."
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm"
          />
        </div>

        {repeatedLive.length > 0 && (
          <div className="text-xs text-slate-600">
            <strong>반복된 표현 분석 (프로그램 계산 · AI 생성 아님):</strong>{' '}
            {repeatedLive.map((r) => `${r.word}(${r.count}회)`).join(' · ')}
          </div>
        )}

        {error && (
          <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 space-y-0.5">
            <p className="font-bold">{error.isMicNotice ? '마이크 안내' : `AI 기능 안내 · ${getAiErrorLabel(error.code)}`}</p>
            <p>{error.message}</p>
          </div>
        )}

        <button
          type="button"
          disabled={loading || !transcript.trim()}
          onClick={handleAnalyze}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold disabled:opacity-40 min-h-[44px]"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          발표 기록 저장 및 AI 구성 피드백 (+{state.app_settings.pointPolicy.speaking} GP)
        </button>
      </div>

      {feedback && (
        <div className="rounded-3xl bg-amber-50/60 border border-amber-200 p-5 space-y-2 text-xs text-slate-800">
          <p className="text-sm font-bold text-amber-900">{feedback.praise}</p>
          <p><strong>내용 구성:</strong> {feedback.structureFeedback}</p>
          <p><strong>반복 표현 팁:</strong> {feedback.repeatedWordsNote}</p>
          <p><strong>다음 도전 팁:</strong> {feedback.nextChallengeTip}</p>
        </div>
      )}

      {history.length > 0 && (
        <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2.5">
          <h2 className="text-base font-bold text-[#1E293B]">발표 연습 기록 ({history.length})</h2>
          {history.map((h) => (
            <div key={h.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs space-y-1">
              <div className="flex justify-between font-num text-slate-500">
                <span className="font-bold text-[#1E293B]">{h.topicType}</span>
                <span>{h.date} · {h.durationSec}초</span>
              </div>
              <p className="text-slate-700">{h.transcript}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. AI Mind Lab (/mind)                                                     */
/* -------------------------------------------------------------------------- */
const SAFETY_KEYWORDS = ['죽고', '자해', '사라지고 싶', '괴롭힘', '폭력', '때려'];

export const MindLabPage: React.FC = () => {
  const { activeChild, state, todayKst, saveEmotionRecord, toggleEmotionShare, recordLabActivity } = useApp();
  const [selectedEmotion, setSelectedEmotion] = useState(EMOTION_OPTIONS[1].label);
  const [journal, setJournal] = useState('');
  const [shareWithParent, setShareWithParent] = useState(false); // Private by default!
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [latestResponse, setLatestResponse] = useState<EmotionRecord['aiResponse']>(undefined);
  const [responseIsAi, setResponseIsAi] = useState(false);

  const records = state.emotion_records.filter((e) => e.childId === activeChild.id);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const localSafetyTrigger = SAFETY_KEYWORDS.some((kw) => journal.includes(kw));

    const res = await callGeminiApi<NonNullable<EmotionRecord['aiResponse']>>('mind_lab', {
      grade: activeChild.grade,
      emotion: selectedEmotion,
      journal: journal.trim() || '오늘은 특별한 일 없이 조용한 하루였어요.',
    });

    const aiResponse = res.ok && res.data
      ? {
          ...res.data,
          safetyAlert: res.data.safetyAlert || localSafetyTrigger,
          safetyGuidance:
            res.data.safetyGuidance ||
            (localSafetyTrigger
              ? '마음이 많이 힘들 때는 혼자 참지 말고 꼭 부모님, 선생님, 또는 청소년전화 1388에 도움을 요청해 주세요.'
              : ''),
        }
      : localSafetyTrigger
      ? {
          empathy: '지금 마음이 많이 무겁고 힘들었겠구나. 네 마음을 표현해 줘서 고마워.',
          encouragement: '혼자 고민하지 않아도 괜찮아.',
          gentleQuestion: '지금 옆에서 이야기를 들어줄 수 있는 어른에게 먼저 말해 볼까?',
          safetyAlert: true,
          safetyGuidance: '믿을 수 있는 부모님이나 선생님, 또는 청소년전화 1388에 꼭 도움을 요청해 주세요.',
        }
      : undefined;

    if (!res.ok) {
      setError({
        code: res.code,
        message: `${res.error || 'AI 공감 메시지를 불러오지 못했습니다.'} (감정 기록은 비공개로 안전하게 저장되었습니다.)`,
      });
    }
    setResponseIsAi(Boolean(res.ok && res.data));
    setLatestResponse(aiResponse);

    saveEmotionRecord({
      date: todayKst,
      emotion: selectedEmotion,
      journal: journal.trim(),
      sharedWithParent: shareWithParent,
      aiResponse,
    });

    // Equal GP regardless of positive or negative emotion!
    recordLabActivity({
      category: 'mind',
      title: 'AI 마음 연구소 감정 기록',
      minutes: 5,
      gp: state.app_settings.pointPolicy.mind,
      source: 'mind_lab',
      uniqueKey: `mind_${todayKst}`,
    });

    setJournal('');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">AI 마음 연구소</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          어떤 감정이든 소중해요. 감정의 좋고 나쁨에 따라 포인트를 다르게 주지 않으며, 감정 기록은 기본적으로 비공개로 보호됩니다.
        </p>
      </div>

      <div className="rounded-2xl bg-slate-100 border border-slate-200 px-4 py-3 text-xs text-slate-700 flex items-center gap-2">
        <Lock className="w-4 h-4 text-[#8B5CF6] shrink-0" />
        <span>
          마음 연구소는 의료·심리 진단을 제공하지 않습니다. 아이가 직접 '부모님과 공유'를 선택한 기록만 학부모 화면에 표시됩니다.
        </span>
      </div>

      <form onSubmit={handleSave} className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-5">
        <div>
          <label className="block text-sm font-bold text-[#1E293B] mb-2.5">오늘 내 마음은 어떤가요?</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {EMOTION_OPTIONS.map((opt) => {
              const active = selectedEmotion === opt.label;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedEmotion(opt.label)}
                  className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-bold transition-colors min-h-[48px] ${
                    active ? 'ring-2 ring-[#8B5CF6] ' + opt.tone : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">오늘 어떤 일이 있었나요? (선택)</label>
          <textarea
            rows={3}
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            placeholder="오늘 기뻤던 일이나 속상했던 일을 편하게 적어 보세요..."
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={shareWithParent}
            onChange={(e) => setShareWithParent(e.target.checked)}
            className="w-4 h-4 accent-[#8B5CF6]"
          />
          <span>이 감정 기록을 부모님과 공유할게요 (체크하지 않으면 나만 볼 수 있는 비공개로 저장됩니다)</span>
        </label>

        {error && (
          <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 space-y-0.5">
            <p className="font-bold">AI 기능 안내 · {getAiErrorLabel(error.code)}</p>
            <p>{error.message}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 disabled:opacity-40 min-h-[44px]"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />}
          오늘의 마음 기록하기 (+{state.app_settings.pointPolicy.mind} GP)
        </button>
      </form>

      {latestResponse && (
        <div className="space-y-3">
          {latestResponse.safetyAlert && (
            <div className="rounded-2xl bg-rose-50 border border-rose-300 p-4 text-sm text-rose-900 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <p className="font-bold">신뢰할 수 있는 어른에게 도움을 요청해 주세요</p>
                <p className="text-xs mt-1">{latestResponse.safetyGuidance}</p>
              </div>
            </div>
          )}
          <div className="rounded-3xl bg-[#EDE9FE]/50 border border-violet-200 p-5 space-y-1.5 text-sm">
            <p className="text-[11px] font-semibold text-[#6D28D9]">
              {responseIsAi ? 'AI 공감 메시지' : '기본 안전 안내 (프로그램 제공 · AI 생성 아님)'}
            </p>
            <p className="font-bold text-[#5B21B6]">{latestResponse.empathy}</p>
            <p className="text-xs text-slate-700">{latestResponse.encouragement}</p>
            <p className="text-xs text-[#6D28D9]">{latestResponse.gentleQuestion}</p>
          </div>
        </div>
      )}

      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">나의 마음 기록 ({records.length})</h2>
        {records.map((r) => (
          <div key={r.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-sm text-[#1E293B]">
                {r.emotion} <span className="font-normal text-xs text-slate-400 font-num">· {r.date}</span>
              </p>
              {r.journal && <p className="text-slate-700">{r.journal}</p>}
            </div>
            <button
              type="button"
              onClick={() => toggleEmotionShare(r.id)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border font-semibold whitespace-nowrap shrink-0 ${
                r.sharedWithParent
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              {r.sharedWithParent ? <Share2 className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {r.sharedWithParent ? '부모님 공유 중' : '나만 보기 (비공개)'}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. AI Dream Lab (/dream)                                                   */
/* -------------------------------------------------------------------------- */
interface DreamLinkResult {
  requiredSkills: string[];
  koreanLink: string;
  englishLink: string;
  mathLink: string;
  artsLink: string;
  todayDreamMission: string;
  cheerMessage: string;
}

export const DreamLabPage: React.FC = () => {
  const { activeChild, updateChildProfile } = useApp();
  const [dream, setDream] = useState(activeChild.dream);
  const [dreamReason, setDreamReason] = useState(activeChild.dreamReason);
  const [yearlyGoal, setYearlyGoal] = useState(activeChild.yearlyGoal);
  const [monthlyGoal, setMonthlyGoal] = useState(activeChild.monthlyGoal);
  const [weeklyGoal, setWeeklyGoal] = useState(activeChild.weeklyGoal);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [aiLinks, setAiLinks] = useState<DreamLinkResult | null>(null);
  const [isAiLinks, setIsAiLinks] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveDream = (e: React.FormEvent) => {
    e.preventDefault();
    updateChildProfile(activeChild.id, {
      dream: dream.trim() || '아직 정하지 않음',
      dreamReason: dreamReason.trim(),
      yearlyGoal: yearlyGoal.trim(),
      monthlyGoal: monthlyGoal.trim(),
      weeklyGoal: weeklyGoal.trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const handleLoadBasicGuide = () => {
    const guide = getBasicDreamGuide(dream.trim() || activeChild.dream);
    setError(null);
    setAiLinks(guide);
    setIsAiLinks(false);
    if (guide.requiredSkills?.length) {
      updateChildProfile(activeChild.id, { dreamSkills: guide.requiredSkills });
    }
  };

  const handleGenerateLinks = async () => {
    setLoading(true);
    setError(null);
    const res = await callGeminiApi<DreamLinkResult>('dream_lab', {
      grade: activeChild.grade,
      dream: dream.trim() || activeChild.dream,
      reason: dreamReason,
    });
    if (res.ok && res.data) {
      setAiLinks(res.data);
      setIsAiLinks(true);
      if (res.data.requiredSkills?.length) {
        updateChildProfile(activeChild.id, { dreamSkills: res.data.requiredSkills });
      }
    } else {
      setError({
        code: res.code,
        message: res.error || 'AI 꿈-교과 연계 분석을 불러오지 못했습니다. 기본 꿈·교과 연계 안내를 바로 확인하실 수 있습니다.',
      });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">AI 꿈 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            장래 희망은 언제든 바꿀 수 있어요. 내 꿈과 국어·영어·수학·예체능 공부를 재미있게 연결해 보세요.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLoadBasicGuide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 min-h-[42px] whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-[#8B5CF6]" />
            기본 꿈·교과 연계 보기
          </button>
          <button
            type="button"
            onClick={handleGenerateLinks}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold hover:bg-violet-600 disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI 꿈 · 교과목 연계 추천
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">AI 기능 안내 · {getAiErrorLabel(error.code)}</p>
            <p>{error.message}</p>
          </div>
        </div>
      )}

      {aiLinks && (
        <section className="rounded-3xl bg-white border border-violet-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#8B5CF6]" />
              <h2 className="text-base font-bold text-[#5B21B6]">'{dream}' 꿈과 교과목 연결 지도</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {isAiLinks ? 'AI 맞춤 분석' : '기본 학습 안내 (프로그램 제공 · AI 생성 아님)'}
            </span>
          </div>
          <p className="text-sm font-semibold text-[#1E293B]">{aiLinks.cheerMessage}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-blue-50/70 border border-blue-200 p-3.5">
              <p className="font-bold text-blue-800">국어 연계</p>
              <p className="text-slate-700 mt-1">{aiLinks.koreanLink}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5">
              <p className="font-bold text-emerald-800">영어 연계</p>
              <p className="text-slate-700 mt-1">{aiLinks.englishLink}</p>
            </div>
            <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-3.5">
              <p className="font-bold text-orange-800">수학 연계</p>
              <p className="text-slate-700 mt-1">{aiLinks.mathLink}</p>
            </div>
            <div className="rounded-2xl bg-pink-50/70 border border-pink-200 p-3.5">
              <p className="font-bold text-pink-800">예체능 · 실천 연계</p>
              <p className="text-slate-700 mt-1">{aiLinks.artsLink}</p>
            </div>
          </div>
          <div className="rounded-2xl bg-[#EDE9FE]/60 p-3.5 text-xs text-[#4C1D95]">
            <strong>오늘의 꿈 미션 제안:</strong> {aiLinks.todayDreamMission}
          </div>
        </section>
      )}

      <form onSubmit={handleSaveDream} className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">나의 장래 희망</label>
            <input type="text" value={dream} onChange={(e) => setDream(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">꿈을 이루기 위해 필요한 역량</label>
            <p className="text-xs text-slate-600 py-2.5">{activeChild.dreamSkills.join(' · ') || 'AI 연계 추천을 눌러 역량을 확인해 보세요'}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">꿈을 선택한 이유</label>
          <textarea rows={2} value={dreamReason} onChange={(e) => setDreamReason(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">올해 목표</label>
            <input type="text" value={yearlyGoal} onChange={(e) => setYearlyGoal(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">월간 목표</label>
            <input type="text" value={monthlyGoal} onChange={(e) => setMonthlyGoal(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">주간 목표</label>
            <input type="text" value={weeklyGoal} onChange={(e) => setWeeklyGoal(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1E293B] text-white text-sm font-bold min-h-[42px]">
            꿈 로드맵 저장
          </button>
          {saved && (
            <span className="text-xs font-semibold text-[#22C55E] inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> 저장되었습니다!
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Life Habits Page (/habits)                                              */
/* -------------------------------------------------------------------------- */
export const HabitsPage: React.FC = () => {
  const { activeChild, state, todayKst, updateChildProfile, recordLabActivity } = useApp();
  const [newHabit, setNewHabit] = useState('');

  const doneTodaySet = new Set(
    state.activity_logs
      .filter((l) => l.childId === activeChild.id && l.date === todayKst && l.category === 'habit')
      .map((l) => l.title)
  );

  const toggleHabitSelection = (h: string) => {
    const exists = activeChild.selectedHabits.includes(h);
    updateChildProfile(activeChild.id, {
      selectedHabits: exists
        ? activeChild.selectedHabits.filter((x) => x !== h)
        : [...activeChild.selectedHabits, h],
    });
  };

  const checkHabitToday = (h: string) => {
    recordLabActivity({
      category: 'habit',
      title: h,
      minutes: 5,
      gp: state.app_settings.pointPolicy.habit,
      source: 'mission',
      uniqueKey: `habit_direct_${h}`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">생활습관 관리</h1>
        <p className="text-sm text-slate-500 mt-0.5">작은 습관이 매일 쌓여 큰 자기주도성을 만듭니다.</p>
      </div>

      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sprout className="w-5 h-5 text-[#22C55E]" />
          <h2 className="text-base font-bold text-[#1E293B]">오늘 실천할 나의 생활습관</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeChild.selectedHabits.map((h) => {
            const done = doneTodaySet.has(h);
            return (
              <div
                key={h}
                className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                  done ? 'bg-emerald-50/70 border-emerald-200' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <span className={`text-sm font-bold ${done ? 'text-emerald-800 line-through' : 'text-[#1E293B]'}`}>{h}</span>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => checkHabitToday(h)}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold min-h-[38px] ${
                    done ? 'bg-[#22C55E] text-white' : 'bg-[#8B5CF6] text-white hover:bg-violet-600'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {done ? '실천 완료' : `완료 (+${state.app_settings.pointPolicy.habit} GP)`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-[#1E293B]">실천 습관 목록 편집</h2>
        <div className="flex flex-wrap gap-2">
          {HABIT_OPTIONS.map((h) => {
            const on = activeChild.selectedHabits.includes(h);
            return (
              <button
                key={h}
                type="button"
                onClick={() => toggleHabitSelection(h)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[36px] ${
                  on ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {on ? '✓ ' : '+ '}
                {h}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="나만의 생활습관 직접 추가..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              const t = newHabit.trim();
              if (t && !activeChild.selectedHabits.includes(t)) {
                updateChildProfile(activeChild.id, { selectedHabits: [...activeChild.selectedHabits, t] });
                setNewHabit('');
              }
            }}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> 추가
          </button>
        </div>
      </section>
    </div>
  );
};
