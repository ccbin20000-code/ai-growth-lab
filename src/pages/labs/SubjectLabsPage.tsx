import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Languages,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { callGeminiApi } from '../../lib/geminiClient';

/* -------------------------------------------------------------------------- */
/* 1. AI Korean Lab (/study/korean)                                           */
/* -------------------------------------------------------------------------- */
interface KoreanQuizSet {
  title: string;
  passage: string;
  questions: Array<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }>;
}

const KOREAN_TOPICS = ['독해 지문', '어휘 퀴즈', '맞춤법 퀴즈', '속담·관용 표현', '한자 학습'];

export const KoreanLabPage: React.FC = () => {
  const { activeChild, state, todayKst, recordLabActivity, saveQuizRecords, markQuizRetrySolved } = useApp();
  const [topic, setTopic] = useState(KOREAN_TOPICS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizSet, setQuizSet] = useState<KoreanQuizSet | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [retryInputs, setRetryInputs] = useState<Record<string, string>>({});
  const requestIdRef = useRef(0);

  const wrongNotebook = useMemo(
    () => state.quiz_records.filter((q) => q.childId === activeChild.id && q.subject === 'korean' && !q.isCorrect && !q.retriedSolved),
    [state.quiz_records, activeChild.id]
  );

  const handleSelectTopic = (nextTopic: string) => {
    if (nextTopic === topic) return;
    requestIdRef.current += 1;
    setTopic(nextTopic);
    setQuizSet(null);
    setAnswers({});
    setSubmitted(false);
    setError(null);
    setLoading(false);
  };

  const generateKorean = async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    setQuizSet(null);
    setSubmitted(false);
    setAnswers({});
    const res = await callGeminiApi<KoreanQuizSet>('korean_lab', {
      grade: activeChild.grade,
      dream: activeChild.dream,
      topic,
    });
    if (reqId !== requestIdRef.current) return;
    if (res.ok && res.data && Array.isArray(res.data.questions)) {
      setQuizSet(res.data);
    } else {
      setError(res.error || '국어 문제를 불러오지 못했습니다.');
    }
    setLoading(false);
  };

  const handleSubmit = () => {
    if (!quizSet) return;
    setSubmitted(true);
    const records = quizSet.questions.map((q, idx) => {
      const chosenIdx = answers[idx];
      const userAnswer = chosenIdx !== undefined ? q.options[chosenIdx] ?? '' : '(미선택)';
      const correctAnswer = q.options[q.answerIndex] ?? '';
      return {
        date: todayKst,
        subject: 'korean' as const,
        topic,
        question: q.question,
        options: q.options,
        correctAnswer,
        userAnswer,
        isCorrect: chosenIdx === q.answerIndex,
        explanation: q.explanation,
      };
    });
    saveQuizRecords(records);
    recordLabActivity({
      category: 'korean',
      title: `AI 국어 연구소 · ${topic}`,
      minutes: 10,
      gp: state.app_settings.pointPolicy.korean,
      source: 'korean_lab',
      uniqueKey: `korean_${topic}_${quizSet.title.slice(0, 12)}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#60A5FA]">학년 맞춤 국어 학습 · {activeChild.grade}</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 국어 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5">독해, 어휘, 맞춤법, 속담, 한자 문제를 풀고 오답노트로 다시 도전해 보세요.</p>
        </div>
        <button
          type="button"
          onClick={generateKorean}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#60A5FA] text-white text-sm font-bold hover:bg-blue-500 disabled:opacity-50 min-h-[44px] whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          AI 국어 문제 만들기
        </button>
      </div>

      {/* Topic Selector */}
      <div className="flex flex-wrap gap-2">
        {KOREAN_TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleSelectTopic(t)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[40px] ${
              topic === t ? 'bg-[#60A5FA] text-white border-[#60A5FA]' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={generateKorean}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 disabled:opacity-50 min-h-[40px] shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            다시 시도
          </button>
        </div>
      )}

      {quizSet ? (
        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#60A5FA]">{topic}</p>
            <h2 className="text-lg font-bold text-[#1E293B] mt-0.5">{quizSet.title}</h2>
          </div>

          {quizSet.passage && (
            <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {quizSet.passage}
            </div>
          )}

          <div className="space-y-4">
            {quizSet.questions.map((q, idx) => {
              const selected = answers[idx];
              const isRight = selected === q.answerIndex;
              return (
                <div key={idx} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-[#1E293B]">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      const correctOpt = submitted && oIdx === q.answerIndex;
                      const wrongChosen = submitted && chosen && !isRight;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors min-h-[42px] ${
                            correctOpt
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                              : wrongChosen
                              ? 'bg-rose-50 border-rose-300 text-rose-800'
                              : chosen
                              ? 'bg-[#EDE9FE] border-[#8B5CF6] text-[#5B21B6] font-semibold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {oIdx + 1}) {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <div className={`text-xs rounded-xl p-3 ${isRight ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
                      <p className="font-bold">{isRight ? '정답이에요! 참 잘했어요!' : `아쉬워요! 정답은 ${q.answerIndex + 1}번이에요.`}</p>
                      <p className="mt-1">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={Object.keys(answers).length < quizSet.questions.length}
              className="w-full py-3.5 rounded-2xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 disabled:opacity-40 min-h-[48px]"
            >
              정답 제출하고 채점하기 (+{state.app_settings.pointPolicy.korean} GP)
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#60A5FA] mx-auto" />
          <p className="text-sm font-bold text-[#1E293B]">'{topic}' 유형의 'AI 국어 문제 만들기'를 눌러 보세요</p>
          <p className="text-xs text-slate-500">Gemini AI가 {activeChild.grade} 수준에 맞는 새 지문과 퀴즈를 바로 출제합니다.</p>
        </div>
      )}

      {/* Wrong-Answer Notebook */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1E293B]">국어 오답노트 ({wrongNotebook.length})</h2>
          <span className="text-xs text-slate-500">틀린 문제를 다시 풀면 '다시 도전한 용기상' 조건이 채워져요!</span>
        </div>
        {wrongNotebook.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">현재 복습할 오답이 없습니다.</p>
        ) : (
          <div className="space-y-3">
            {wrongNotebook.map((q) => (
              <div key={q.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2">
                <p className="text-xs text-slate-500">{q.date} · {q.topic}</p>
                <p className="text-sm font-bold text-[#1E293B]">{q.question}</p>
                <p className="text-xs text-slate-600">해설 힌트: {q.explanation}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {q.options ? (
                    q.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === q.correctAnswer) {
                            markQuizRetrySolved(q.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium hover:border-[#8B5CF6]"
                      >
                        {opt}
                      </button>
                    ))
                  ) : (
                    <div className="flex gap-2 w-full">
                      <input
                        type="text"
                        value={retryInputs[q.id] ?? ''}
                        onChange={(e) => setRetryInputs((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="정답 다시 입력"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if ((retryInputs[q.id] ?? '').trim() === q.correctAnswer.trim()) markQuizRetrySolved(q.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#22C55E] text-white text-xs font-bold"
                      >
                        확인
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. AI English Lab (/study/english)                                         */
/* -------------------------------------------------------------------------- */
interface EnglishWord {
  word: string;
  koreanMeaning: string;
  exampleEn: string;
  exampleKo: string;
}

interface EnglishSet {
  themeTitle: string;
  words: EnglishWord[];
  dialoguePrompt: string;
  writingPrompt: string;
}

const DEFAULT_ENGLISH_SAMPLE: EnglishSet = {
  themeTitle: '무대와 공연에서 쓰이는 영어 표현 (기본 체험 세트)',
  words: [
    { word: 'stage', koreanMeaning: '무대', exampleEn: 'I love singing on the stage.', exampleKo: '나는 무대 위에서 노래하는 것을 좋아해요.' },
    { word: 'practice', koreanMeaning: '연습, 연습하다', exampleEn: 'I practice dancing every day.', exampleKo: '나는 매일 춤을 연습해요.' },
    { word: 'spotlight', koreanMeaning: '스포트라이트, 조명', exampleEn: 'The spotlight shines brightly on the actor.', exampleKo: '스포트라이트가 배우 위를 환하게 비춰요.' },
    { word: 'applause', koreanMeaning: '박수갈채', exampleEn: 'The audience gave a big applause.', exampleKo: '관객들이 큰 박수를 보내주었어요.' },
    { word: 'confidence', koreanMeaning: '자신감', exampleEn: 'She spoke with confidence.', exampleKo: '그녀는 자신감을 가지고 말했어요.' },
  ],
  dialoguePrompt: 'A: What is your dream? / B: I want to be a musical actor!',
  writingPrompt: 'Write 2 sentences in English about what you practiced today.',
};

export const EnglishLabPage: React.FC = () => {
  const { activeChild, state, todayKst, recordLabActivity, saveQuizRecords } = useApp();
  const [topic, setTopic] = useState(`${activeChild.dream} 관련 실용 영어`);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [englishSet, setEnglishSet] = useState<EnglishSet>(DEFAULT_ENGLISH_SAMPLE);
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [dictationInputs, setDictationInputs] = useState<Record<number, string>>({});
  const [dictationChecked, setDictationChecked] = useState(false);
  const [englishDiary, setEnglishDiary] = useState('');

  const speakEnglish = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setDictationChecked(false);
    setDictationInputs({});
    const res = await callGeminiApi<EnglishSet>('english_lab', {
      grade: activeChild.grade,
      dream: activeChild.dream,
      topic,
    });
    if (res.ok && res.data && Array.isArray(res.data.words)) {
      setEnglishSet(res.data);
      setIsAiGenerated(true);
    } else {
      setError(res.error || '영어 학습 세트를 생성하지 못했습니다.');
    }
    setLoading(false);
  };

  const handleCheckDictation = () => {
    setDictationChecked(true);
    const records = englishSet.words.map((w, idx) => {
      const userAns = (dictationInputs[idx] ?? '').trim();
      const ok = userAns.toLowerCase() === w.word.toLowerCase();
      return {
        date: todayKst,
        subject: 'english' as const,
        topic: englishSet.themeTitle,
        question: `뜻 '${w.koreanMeaning}'에 해당하는 영어 단어 받아쓰기`,
        correctAnswer: w.word,
        userAnswer: userAns || '(미입력)',
        isCorrect: ok,
        explanation: `예문: ${w.exampleEn} (${w.exampleKo})`,
      };
    });
    saveQuizRecords(records);
    recordLabActivity({
      category: 'english',
      title: `AI 영어 연구소 · ${englishSet.themeTitle.slice(0, 20)}`,
      minutes: 10,
      gp: state.app_settings.pointPolicy.english,
      source: 'english_lab',
      uniqueKey: `eng_${englishSet.themeTitle.slice(0, 12)}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#34D399]">발음 듣기(TTS) · 꿈 연계 표현 · {activeChild.dream}</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 영어 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5">단어 암기 카드, 발음 듣기, 받아쓰기 퀴즈, 짧은 영작까지 한 번에 연습해요.</p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="주제 입력"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white w-44"
          />
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#34D399] text-slate-900 text-xs font-bold hover:bg-emerald-400 disabled:opacity-50 min-h-[42px] whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI 영어 단어 생성
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error} (아래 기본 체험 세트로 발음 듣기와 퀴즈를 바로 연습하실 수 있습니다.)</span>
        </div>
      )}

      {/* Vocabulary Flashcards */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">{isAiGenerated ? 'Gemini AI 맞춤 생성' : '기본 제공 체험 단어 세트'}</p>
            <h2 className="text-base font-bold text-[#1E293B]">{englishSet.themeTitle}</h2>
          </div>
          <Languages className="w-5 h-5 text-[#34D399]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {englishSet.words.map((w, idx) => {
            const hideMeaning = flipped[idx];
            return (
              <div key={idx} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFlipped((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="text-left"
                  >
                    <p className="text-lg font-bold font-display text-[#1E293B]">{w.word}</p>
                    <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                      {hideMeaning ? '뜻 가림 (눌러서 확인)' : w.koreanMeaning}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(`${w.word}. ${w.exampleEn}`)}
                    aria-label={`${w.word} 발음 듣기`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-emerald-400 min-h-[40px]"
                  >
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                    발음 듣기
                  </button>
                </div>
                <div className="pt-2 border-t border-slate-200/70 text-xs space-y-0.5">
                  <p className="text-[#1E293B] font-medium">{w.exampleEn}</p>
                  <p className="text-slate-500">{w.exampleKo}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Listening & Dictation Quiz */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#1E293B]">영어 듣기 · 받아쓰기 퀴즈</h2>
        <div className="space-y-2.5">
          {englishSet.words.map((w, idx) => {
            const val = dictationInputs[idx] ?? '';
            const ok = val.trim().toLowerCase() === w.word.toLowerCase();
            return (
              <div key={idx} className="flex flex-wrap items-center gap-2.5 p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                <button
                  type="button"
                  onClick={() => speakEnglish(w.word)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold"
                >
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> 듣기
                </button>
                <span className="text-xs font-semibold text-slate-700 min-w-[72px]">{w.koreanMeaning}</span>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => setDictationInputs((p) => ({ ...p, [idx]: e.target.value }))}
                  placeholder="영어 스펠링 입력"
                  className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                />
                {dictationChecked && (
                  <span className={`text-xs font-bold ${ok ? 'text-[#22C55E]' : 'text-rose-600'}`}>
                    {ok ? '정답!' : `정답: ${w.word}`}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleCheckDictation}
          className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 min-h-[44px]"
        >
          받아쓰기 채점 및 포인트 적립 (+{state.app_settings.pointPolicy.english} GP)
        </button>
      </section>

      {/* English Sentence / Short Diary */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">오늘의 영어 문장 읽기 · 한 줄 영어 일기</h2>
        <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-emerald-950">{englishSet.dialoguePrompt}</p>
          <button
            type="button"
            onClick={() => speakEnglish(englishSet.dialoguePrompt)}
            className="px-3 py-1.5 rounded-xl bg-white text-xs font-semibold text-emerald-700 border border-emerald-200 shrink-0"
          >
            문장 듣기
          </button>
        </div>
        <textarea
          rows={2}
          value={englishDiary}
          onChange={(e) => setEnglishDiary(e.target.value)}
          placeholder={englishSet.writingPrompt}
          className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm"
        />
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. AI Math Lab (/study/math)                                               */
/* -------------------------------------------------------------------------- */
interface ArithmeticQ {
  id: number;
  text: string;
  answer: number;
}

function generateArithmeticSet(level: 'basic' | 'gugudan' | 'mixed'): ArithmeticQ[] {
  const qs: ArithmeticQ[] = [];
  for (let i = 1; i <= 5; i++) {
    if (level === 'gugudan') {
      const a = Math.floor(Math.random() * 8) + 2;
      const b = Math.floor(Math.random() * 9) + 1;
      qs.push({ id: i, text: `${a} × ${b} = ?`, answer: a * b });
    } else if (level === 'basic') {
      const a = Math.floor(Math.random() * 70) + 15;
      const b = Math.floor(Math.random() * 40) + 10;
      const add = i % 2 === 1;
      qs.push({
        id: i,
        text: add ? `${a} + ${b} = ?` : `${a + b} - ${b} = ?`,
        answer: add ? a + b : a,
      });
    } else {
      const a = Math.floor(Math.random() * 12) + 4;
      const b = Math.floor(Math.random() * 9) + 2;
      const c = Math.floor(Math.random() * 20) + 5;
      qs.push({ id: i, text: `${a} × ${b} + ${c} = ?`, answer: a * b + c });
    }
  }
  return qs;
}

interface AiMathProblem {
  title: string;
  problem: string;
  answer: string;
  hints: string[];
  solution: string;
}

export const MathLabPage: React.FC = () => {
  const { activeChild, state, todayKst, recordLabActivity, saveQuizRecords, markQuizRetrySolved } = useApp();

  // Part A: Programmatic deterministic arithmetic
  const [arithMode, setArithMode] = useState<'basic' | 'gugudan' | 'mixed'>('mixed');
  const [arithQs, setArithQs] = useState<ArithmeticQ[]>(() => generateArithmeticSet('mixed'));
  const [arithInputs, setArithInputs] = useState<Record<number, string>>({});
  const [arithGraded, setArithGraded] = useState(false);

  // Part B: Gemini AI Thinking / Concept problem with progressive step hints
  const [aiTopic, setAiTopic] = useState('사고력 수학');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiProblem, setAiProblem] = useState<AiMathProblem | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [aiAttempt, setAiAttempt] = useState('');

  const wrongMath = useMemo(
    () => state.quiz_records.filter((q) => q.childId === activeChild.id && q.subject === 'math' && !q.isCorrect && !q.retriedSolved),
    [state.quiz_records, activeChild.id]
  );

  const resetArith = (mode: 'basic' | 'gugudan' | 'mixed') => {
    setArithMode(mode);
    setArithQs(generateArithmeticSet(mode));
    setArithInputs({});
    setArithGraded(false);
  };

  const gradeArithmetic = () => {
    setArithGraded(true);
    const records = arithQs.map((q) => {
      const userStr = (arithInputs[q.id] ?? '').trim();
      const ok = Number(userStr) === q.answer;
      return {
        date: todayKst,
        subject: 'math' as const,
        topic: arithMode === 'gugudan' ? '구구단' : arithMode === 'basic' ? '기초 연산' : '혼합 연산',
        question: q.text,
        correctAnswer: String(q.answer),
        userAnswer: userStr || '(미입력)',
        isCorrect: ok,
        explanation: `정확한 계산 결과는 ${q.answer}입니다.`,
      };
    });
    saveQuizRecords(records);
    recordLabActivity({
      category: 'math',
      title: 'AI 수학 연구소 · 연산 5문제',
      minutes: 10,
      gp: state.app_settings.pointPolicy.math,
      source: 'math_lab',
      uniqueKey: `math_arith_${arithQs.map((q) => q.answer).join('_')}`,
    });
  };

  const generateAiMath = async () => {
    setAiLoading(true);
    setAiError(null);
    setRevealedHints(0);
    setShowSolution(false);
    setAiAttempt('');
    const res = await callGeminiApi<AiMathProblem>('math_lab', {
      subAction: 'thinking_problem',
      grade: activeChild.grade,
      dream: activeChild.dream,
      topic: aiTopic,
    });
    if (res.ok && res.data) {
      setAiProblem(res.data);
    } else {
      setAiError(res.error || '수학 사고력 문제를 불러오지 못했습니다.');
    }
    setAiLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#FB923C]">정확한 연산 자동 생성 + AI 단계별 힌트</p>
        <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 수학 연구소</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          기초 연산과 구구단은 프로그램이 정확한 정답을 직접 계산하고, 사고력·개념 문제는 정답 대신 단계별 힌트로 스스로 생각하게 돕습니다.
        </p>
      </div>

      {/* Deterministic Arithmetic Section */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FB923C]" />
            <h2 className="text-base font-bold text-[#1E293B]">정확 검증 기초 연산 · 구구단 연습</h2>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                ['basic', '덧셈·뺄셈'],
                ['gugudan', '구구단'],
                ['mixed', '혼합 연산'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => resetArith(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  arithMode === m ? 'bg-[#FB923C] text-white border-[#FB923C]' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {arithQs.map((q) => {
            const val = arithInputs[q.id] ?? '';
            const ok = Number(val.trim()) === q.answer;
            return (
              <div key={q.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2 text-center">
                <p className="text-sm font-bold font-num text-[#1E293B]">{q.text}</p>
                <input
                  type="number"
                  value={val}
                  disabled={arithGraded}
                  onChange={(e) => setArithInputs((p) => ({ ...p, [q.id]: e.target.value }))}
                  placeholder="정답"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-center text-sm font-num bg-white"
                />
                {arithGraded && (
                  <p className={`text-xs font-bold flex items-center justify-center gap-1 ${ok ? 'text-[#22C55E]' : 'text-rose-600'}`}>
                    {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {ok ? '정답!' : `답: ${q.answer}`}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {!arithGraded ? (
            <button
              type="button"
              onClick={gradeArithmetic}
              className="px-5 py-2.5 rounded-xl bg-[#FB923C] text-white text-sm font-bold hover:bg-orange-500 min-h-[44px]"
            >
              연산 채점하기 (+{state.app_settings.pointPolicy.math} GP)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => resetArith(arithMode)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" /> 새 연산 5문제 풀기
            </button>
          )}
        </div>
      </section>

      {/* Gemini AI Thinking Math with Step-by-step Hints */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1E293B]">AI 사고력 · 개념 · 유사 문제 (단계별 힌트)</h2>
            <p className="text-xs text-slate-500">정답을 바로 보여주지 않고 1~3단계 힌트로 스스로 해결해 봅니다.</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={aiTopic}
              onChange={(e) => {
                setAiTopic(e.target.value);
                setAiProblem(null);
                setRevealedHints(0);
                setShowSolution(false);
                setAiAttempt('');
                setAiError(null);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              <option value="사고력 수학">사고력 수학</option>
              <option value="수학 개념 복습">수학 개념 복습</option>
              <option value="심화 응용 문제">심화 응용 문제</option>
              <option value="유사 문제 도전">유사 문제 도전</option>
            </select>
            <button
              type="button"
              onClick={generateAiMath}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold hover:bg-violet-600 disabled:opacity-50 min-h-[40px]"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              AI 문제 출제
            </button>
          </div>
        </div>

        {aiError && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {aiProblem && (
          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#1E293B]">{aiProblem.title}</h3>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">{aiProblem.problem}</p>

            <input
              type="text"
              value={aiAttempt}
              onChange={(e) => setAiAttempt(e.target.value)}
              placeholder="내 생각이나 풀이 과정을 먼저 적어 보세요"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={revealedHints >= (aiProblem.hints?.length ?? 0)}
                onClick={() => setRevealedHints((h) => h + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold disabled:opacity-40"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                단계별 힌트 보기 ({revealedHints}/{aiProblem.hints?.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
              >
                {showSolution ? '풀이 숨기기' : '정답 및 풀이 확인'}
              </button>
            </div>

            {revealedHints > 0 && (
              <div className="space-y-1.5">
                {aiProblem.hints.slice(0, revealedHints).map((h, i) => (
                  <p key={i} className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <strong>힌트 {i + 1}:</strong> {h}
                  </p>
                ))}
              </div>
            )}

            {showSolution && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-1">
                <p className="font-bold">정답: {aiProblem.answer}</p>
                <p className="whitespace-pre-wrap">{aiProblem.solution}</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Wrong Math Notebook */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">수학 오답노트 ({wrongMath.length})</h2>
        {wrongMath.length === 0 ? (
          <p className="text-xs text-slate-500">틀린 수학 문제가 아직 없습니다.</p>
        ) : (
          <div className="space-y-2">
            {wrongMath.map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
                <div>
                  <p className="font-bold text-[#1E293B]">{q.question}</p>
                  <p className="text-slate-500">내 답: {q.userAnswer} · 정답: {q.correctAnswer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => markQuizRetrySolved(q.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#22C55E] text-white font-bold"
                >
                  다시 풀기 완료
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
