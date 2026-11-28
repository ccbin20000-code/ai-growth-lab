import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, CheckCircle2, Clock, Loader2, Music, Plus, ShieldAlert, Sparkles } from 'lucide-react';
import { PhotoAttachmentField } from '../../components/PhotoAttachmentField';
import { useApp } from '../../context/AppContext';
import { ARTS_CHECKLISTS } from '../../data/catalogs';
import { getBasicPracticeRoutine } from '../../data/basicLearningBank';
import { addDays } from '../../lib/dateKst';
import { callGeminiApi, getAiErrorLabel } from '../../lib/geminiClient';

interface AiPracticePlan {
  goalTitle: string;
  warmup: string;
  steps: string[];
  cooldown: string;
  safetyNotice: string;
  cheerMessage: string;
}

export const PracticeLabPage: React.FC = () => {
  const { activeChild, state, todayKst, updateChildProfile, savePracticeRecord, recordLabActivity, startTimer } = useApp();
  const navigate = useNavigate();

  const disciplines = activeChild.selectedArts;
  const [selectedName, setSelectedName] = useState<string>(disciplines[0]?.name ?? '뮤지컬');
  const [customDiscipline, setCustomDiscipline] = useState('');
  const [customItem, setCustomItem] = useState('');

  // Practice form state
  const [goal, setGoal] = useState('오늘 연습 목표를 집중해서 즐겁게 완주하기');
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [actualMinutes, setActualMinutes] = useState(20);
  const [bestThing, setBestThing] = useState('');
  const [hardThing, setHardThing] = useState('');
  const [nextGoal, setNextGoal] = useState('');
  const [selfRating, setSelfRating] = useState(4);
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);

  // AI / Basic Plan
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<{ code?: string; message: string } | null>(null);
  const [aiPlan, setAiPlan] = useState<AiPracticePlan | null>(null);
  const [planSource, setPlanSource] = useState<'basic' | 'ai'>('basic');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const currentArt = disciplines.find((d) => d.name === selectedName);
  const checklist = currentArt?.practiceItems ?? ARTS_CHECKLISTS[selectedName] ?? ['준비운동', '기본기 연습', '집중 연습', '자기평가'];

  const weekStart = addDays(todayKst, -6);
  const monthPrefix = todayKst.slice(0, 7);

  const practiceStats = useMemo(() => {
    const childLogs = state.activity_logs.filter((l) => l.childId === activeChild.id && l.category === 'arts');
    const weeklyMin = childLogs.filter((l) => l.date >= weekStart).reduce((s, l) => s + l.minutes, 0);
    const monthlyMin = childLogs.filter((l) => l.date.startsWith(monthPrefix)).reduce((s, l) => s + l.minutes, 0);
    return { weeklyMin, monthlyMin };
  }, [state.activity_logs, activeChild.id, weekStart, monthPrefix]);

  const handleAddDiscipline = () => {
    const name = customDiscipline.trim();
    if (!name || disciplines.some((d) => d.name === name)) return;
    updateChildProfile(activeChild.id, {
      selectedArts: [
        ...disciplines,
        {
          id: `art_${Date.now()}`,
          category: '기타',
          name,
          targetMinutes: 20,
          practiceItems: ARTS_CHECKLISTS[name] ?? ['준비운동', '기본기 연습', '핵심 연습', '마무리 정리'],
          days: ['mon', 'wed', 'fri'],
          weeklyGoal: `${name} 주 3회 연습하기`,
          monthlyGoal: `${name} 한 단계 성장하기`,
          points: 30,
        },
      ],
    });
    setSelectedName(name);
    setCustomDiscipline('');
  };

  const handleAddCheckItem = () => {
    const item = customItem.trim();
    if (!item || !currentArt) return;
    updateChildProfile(activeChild.id, {
      selectedArts: disciplines.map((d) =>
        d.id === currentArt.id ? { ...d, practiceItems: [...d.practiceItems, item] } : d
      ),
    });
    setCustomItem('');
  };

  const handleShowBasicRoutine = () => {
    setAiError(null);
    setAiPlan(getBasicPracticeRoutine(selectedName, actualMinutes));
    setPlanSource('basic');
  };

  const handleRequestAiPlan = async () => {
    setAiLoading(true);
    setAiError(null);
    const res = await callGeminiApi<AiPracticePlan>('practice_lab', {
      grade: activeChild.grade,
      dream: activeChild.dream,
      discipline: selectedName,
      minutes: actualMinutes,
      note: hardThing || goal,
    });
    if (res.ok && res.data) {
      setAiPlan(res.data);
      setPlanSource('ai');
    } else {
      setAiError({
        code: res.code,
        message: res.error || '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
      });
    }
    setAiLoading(false);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    savePracticeRecord({
      date: todayKst,
      discipline: selectedName,
      goal: goal.trim() || `${selectedName} 연습`,
      checkedItems,
      actualMinutes: Math.max(1, actualMinutes),
      bestThing: bestThing.trim(),
      hardThing: hardThing.trim(),
      nextGoal: nextGoal.trim(),
      selfRating,
      attachmentIds,
      parentChecked: false,
    });
    recordLabActivity({
      category: 'arts',
      title: `AI 예체능 연구소 · ${selectedName} 연습`,
      minutes: Math.max(1, actualMinutes),
      gp: state.app_settings.pointPolicy.arts,
      source: 'practice_lab',
      uniqueKey: `practice_${selectedName}_${checkedItems.length}`,
    });
    setSavedMsg(`${selectedName} 연습 일지가 저장되고 +${state.app_settings.pointPolicy.arts} GP가 적립되었습니다!`);
    setBestThing('');
    setHardThing('');
    setNextGoal('');
    setAttachmentIds([]);
  };

  const recentRecords = state.practice_records.filter((r) => r.childId === activeChild.id).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#F472B6]">선택한 예체능 분야 통합 연습 관리</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 예체능 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5 font-num">
            최근 7일 연습 {practiceStats.weeklyMin}분 · 이번 달 누적 {practiceStats.monthlyMin}분
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              startTimer({ title: `${selectedName} 연습`, category: 'arts', targetMinutes: actualMinutes });
              navigate('/timer');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 min-h-[42px]"
          >
            <Clock className="w-4 h-4 text-[#F472B6]" /> 연습 타이머
          </button>
          <button
            type="button"
            onClick={handleShowBasicRoutine}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold hover:bg-slate-800 min-h-[42px]"
          >
            기본 연습 루틴
          </button>
          <button
            type="button"
            onClick={handleRequestAiPlan}
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F472B6] text-white text-xs font-bold hover:bg-pink-500 disabled:opacity-50 min-h-[42px]"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            AI 연습계획 추천
          </button>
        </div>
      </div>

      {/* Mandatory Safety Notice */}
      <div className="rounded-2xl bg-slate-100 border border-slate-200 px-4 py-3 text-xs text-slate-700 flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-[#F472B6] shrink-0" />
        <span>
          AI 연습 계획은 자기주도 복습을 돕기 위한 참고용이며, 전문 강사님의 기술 지도와 신체 안전 판단을 대신하지 않습니다. 통증이나 무리가 느껴지면 즉시 쉬어 주세요.
        </span>
      </div>

      {/* Selected Disciplines Only + Custom Add */}
      <div className="flex flex-wrap items-center gap-2">
        {disciplines.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setSelectedName(d.name);
              setCheckedItems([]);
              setActualMinutes(d.targetMinutes);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border min-h-[40px] ${
              selectedName === d.name
                ? 'bg-[#F472B6] text-white border-[#F472B6]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {d.name}
          </button>
        ))}

        <div className="flex items-center gap-1.5 ml-auto">
          <input
            type="text"
            value={customDiscipline}
            onChange={(e) => setCustomDiscipline(e.target.value)}
            placeholder="새 분야 추가 (예: 피아노, 축구)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white w-44"
          />
          <button
            type="button"
            onClick={handleAddDiscipline}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold min-h-[38px]"
          >
            <Plus className="w-3.5 h-3.5" /> 추가
          </button>
        </div>
      </div>

      {aiError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-800">{getAiErrorLabel(aiError.code)}</p>
              <p className="mt-0.5">{aiError.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleShowBasicRoutine}
            className="px-3 py-1.5 rounded-xl bg-[#1E293B] text-white font-bold text-xs shrink-0"
          >
            기본 연습 루틴 보기
          </button>
        </div>
      )}

      {aiPlan && (
        <div className="rounded-3xl bg-pink-50/60 border border-pink-200 p-5 space-y-2.5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-pink-900">{aiPlan.goalTitle}</p>
            <span className="text-[11px] font-semibold text-slate-600 bg-white border border-pink-200 px-2.5 py-0.5 rounded-lg">
              {planSource === 'ai' ? 'AI 추천 계획' : '기본 연습 가이드 (프로그램 제공 · AI 생성 아님)'}
            </span>
          </div>
          <p className="text-xs text-slate-700"><strong>준비운동:</strong> {aiPlan.warmup}</p>
          <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
            {aiPlan.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <p className="text-xs text-slate-700"><strong>마무리:</strong> {aiPlan.cooldown}</p>
          <p className="text-xs text-pink-800 font-semibold">{aiPlan.safetyNotice}</p>
        </div>
      )}

      {savedMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Practice Log Form */}
      <form onSubmit={handleSaveRecord} className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Music className="w-5 h-5 text-[#F472B6]" />
          <h2 className="text-base font-bold text-[#1E293B]">{selectedName} 오늘의 연습 기록</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">오늘의 연습 목표</label>
            <input type="text" value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">실제 연습시간 (분)</label>
            <input type="number" min={1} max={240} value={actualMinutes} onChange={(e) => setActualMinutes(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-num" />
          </div>
        </div>

        {/* Checklist */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-600">세부 연습 항목 체크</label>
          <div className="flex flex-wrap gap-2">
            {checklist.map((item) => {
              const on = checkedItems.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    setCheckedItems((prev) => (on ? prev.filter((x) => x !== item) : [...prev, item]))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border min-h-[38px] ${
                    on ? 'bg-pink-50 border-pink-300 text-pink-800' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {on && <Check className="w-3.5 h-3.5" />}
                  {item}
                </button>
              );
            })}
          </div>
          {currentArt && (
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customItem}
                onChange={(e) => setCustomItem(e.target.value)}
                placeholder="연습 항목 직접 추가..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button type="button" onClick={handleAddCheckItem} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
                항목 추가
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">오늘 가장 잘한 점</label>
            <textarea rows={2} value={bestThing} onChange={(e) => setBestThing(e.target.value)} placeholder="예: 가사를 안 보고 끝까지 불렀어요" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">어려웠던 점</label>
            <textarea rows={2} value={hardThing} onChange={(e) => setHardThing(e.target.value)} placeholder="예: 높은 음에서 호흡이 조금 흔들렸어요" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">다음 연습 목표</label>
            <textarea rows={2} value={nextGoal} onChange={(e) => setNextGoal(e.target.value)} placeholder="예: 복식호흡 5분 먼저 하고 부르기" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>

        {/* Self rating */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600">오늘 나의 자기평가:</span>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setSelfRating(star)}
              className={`w-9 h-9 rounded-xl text-sm font-bold border ${
                selfRating >= star ? 'bg-amber-50 border-amber-300 text-amber-500' : 'bg-white border-slate-200 text-slate-300'
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <PhotoAttachmentField
          childId={activeChild.id}
          date={todayKst}
          missionId={`practice_${selectedName}`}
          attachmentIds={attachmentIds}
          onAdded={(meta) => setAttachmentIds((p) => [...p, meta.id])}
          onRemoved={(id) => setAttachmentIds((p) => p.filter((x) => x !== id))}
          compact
        />

        <button
          type="submit"
          className="px-6 py-3 rounded-2xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 min-h-[46px]"
        >
          연습 완료 기록 저장 (+{state.app_settings.pointPolicy.arts} GP)
        </button>
      </form>

      {/* Recent Practice Records */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">최근 예체능 연습 일지</h2>
        {recentRecords.length === 0 ? (
          <p className="text-xs text-slate-500">아직 연습 일지가 없습니다.</p>
        ) : (
          <div className="space-y-3">
            {recentRecords.map((r) => (
              <div key={r.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#1E293B]">
                    {r.discipline} · {r.goal}
                  </span>
                  <span className="font-num text-pink-600 font-bold">
                    {r.date} · {r.actualMinutes}분 · {'★'.repeat(r.selfRating)}
                  </span>
                </div>
                {r.bestThing && <p className="text-slate-700"><strong>잘한 점:</strong> {r.bestThing}</p>}
                {r.nextGoal && <p className="text-slate-600"><strong>다음 목표:</strong> {r.nextGoal}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
