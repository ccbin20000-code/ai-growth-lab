import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data/catalogs';
import { playGentleChime } from '../lib/gamification';
import type { MissionCategory } from '../types/growth';

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TimerPage: React.FC = () => {
  const {
    state,
    todayKst,
    getMissionsForDate,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    finishTimer,
    toggleTimerSound,
  } = useApp();

  const { templates } = getMissionsForDate(todayKst);
  const activeTimer = state.active_timer;

  const [selectedMissionId, setSelectedMissionId] = useState<string>('');
  const [customTitle, setCustomTitle] = useState('집중 학습 / 연습');
  const [customCategory, setCustomCategory] = useState<MissionCategory>('korean');
  const [targetMinutes, setTargetMinutes] = useState(15);
  const [tickNow, setTickNow] = useState(Date.now());
  const [lastSummary, setLastSummary] = useState<string | null>(null);
  const [goalChimedId, setGoalChimedId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeTimer || activeTimer.status !== 'running') return;
    const id = window.setInterval(() => setTickNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [activeTimer]);

  const elapsedSeconds = activeTimer
    ? activeTimer.accumulatedSeconds +
      (activeTimer.status === 'running' && activeTimer.startedAtMs
        ? Math.max(0, Math.floor((tickNow - activeTimer.startedAtMs) / 1000))
        : 0)
    : 0;

  const targetSeconds = activeTimer ? activeTimer.targetSeconds : targetMinutes * 60;
  const remainingSeconds = Math.max(0, targetSeconds - elapsedSeconds);
  const progress = Math.min(1, targetSeconds > 0 ? elapsedSeconds / targetSeconds : 0);
  const goalReached = Boolean(activeTimer && elapsedSeconds >= targetSeconds);

  useEffect(() => {
    if (goalReached && activeTimer && goalChimedId !== activeTimer.id) {
      setGoalChimedId(activeTimer.id);
      if (activeTimer.soundEnabled && state.app_settings.soundEnabled) {
        playGentleChime('timer');
      }
    }
  }, [goalReached, activeTimer, goalChimedId, state.app_settings.soundEnabled]);

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const handleSelectMission = (missionId: string) => {
    setSelectedMissionId(missionId);
    const m = templates.find((t) => t.id === missionId);
    if (m) {
      setCustomTitle(m.title);
      setCustomCategory(m.category);
      setTargetMinutes(m.targetMinutes);
    }
  };

  const handleStartNew = () => {
    setLastSummary(null);
    startTimer({
      title: customTitle.trim() || '집중 활동',
      category: customCategory,
      targetMinutes: Math.max(1, targetMinutes),
      missionId: selectedMissionId || undefined,
    });
  };

  const handleFinish = (completeLinked: boolean) => {
    const res = finishTimer(completeLinked);
    setLastSummary(
      res.actualMinutes > 0
        ? `실제 측정 시간 ${res.actualMinutes}분이 활동 기록에 저장되었습니다.${completeLinked ? ' 연결된 미션도 완료 처리되었습니다!' : ''}`
        : '10초 미만의 측정 시간은 임의로 추가하지 않고 종료했습니다.'
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">학습 및 연습 타이머</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          화면을 이동하거나 새로고침해도 시작·일시정지·누적 시간이 정확히 복원되며, 실제 측정된 시간만 기록됩니다.
        </p>
      </div>

      {lastSummary && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{lastSummary}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Circular Timer Display */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col items-center justify-center">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-[#1E293B]">
              {activeTimer ? activeTimer.title : customTitle}
            </span>
            {activeTimer && (
              <button
                type="button"
                onClick={toggleTimerSound}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#8B5CF6]"
              >
                {activeTimer.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                알림음 {activeTimer.soundEnabled ? '켜짐' : '꺼짐'}
              </button>
            )}
          </div>

          {/* Circular Progress Ring */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r={radius} stroke="#F1F5F9" strokeWidth="14" fill="none" />
              <circle
                cx="120"
                cy="120"
                r={radius}
                stroke={goalReached ? '#22C55E' : '#8B5CF6'}
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-xs font-medium text-slate-500">
                {goalReached ? '목표 시간 달성!' : activeTimer ? '남은 시간' : '목표 시간'}
              </p>
              <p className="text-5xl font-bold font-num text-[#1E293B] mt-1">
                {activeTimer ? formatClock(remainingSeconds) : formatClock(targetMinutes * 60)}
              </p>
              <p className="text-xs font-num text-slate-500 mt-2">
                누적 측정: <strong className="text-[#8B5CF6]">{formatClock(elapsedSeconds)}</strong>
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {!activeTimer ? (
              <button
                type="button"
                onClick={handleStartNew}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#8B5CF6] text-white text-base font-bold hover:bg-violet-600 min-h-[50px]"
              >
                <Play className="w-5 h-5" />
                타이머 시작
              </button>
            ) : (
              <>
                {activeTimer.status === 'running' ? (
                  <button
                    type="button"
                    onClick={pauseTimer}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 min-h-[46px]"
                  >
                    <Pause className="w-4 h-4" />
                    일시정지
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resumeTimer}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 min-h-[46px]"
                  >
                    <Play className="w-4 h-4" />
                    다시 시작
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#1E293B] text-white text-sm font-bold hover:bg-slate-800 min-h-[46px]"
                >
                  <Square className="w-4 h-4" />
                  종료 및 시간 기록
                </button>

                {activeTimer.missionId && (
                  <button
                    type="button"
                    onClick={() => handleFinish(true)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#22C55E] text-white text-sm font-bold hover:bg-green-600 min-h-[46px]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    미션 완료 처리
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetTimer}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 min-h-[46px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  초기화
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Activity Setup & Recent Sessions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1E293B]">활동 및 목표시간 선택</h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">오늘의 미션 연결 (선택)</label>
              <select
                value={selectedMissionId}
                disabled={Boolean(activeTimer)}
                onChange={(e) => handleSelectMission(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white disabled:opacity-50"
              >
                <option value="">자유 활동 (직접 입력)</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.targetMinutes}분)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">활동 이름</label>
              <input
                type="text"
                disabled={Boolean(activeTimer)}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">목표시간 (분)</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[5, 10, 15, 20, 30, 40].map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={Boolean(activeTimer)}
                    onClick={() => setTargetMinutes(m)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-num font-semibold border ${
                      targetMinutes === m
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {m}분
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={180}
                disabled={Boolean(activeTimer)}
                value={targetMinutes}
                onChange={(e) => setTargetMinutes(Math.max(1, Number(e.target.value)))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-num disabled:opacity-50"
              />
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">최근 타이머 측정 기록</h2>
            {state.timer_sessions.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">아직 완료된 타이머 기록이 없습니다.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {state.timer_sessions.slice(0, 8).map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1E293B] truncate">{s.title}</p>
                      <p className="text-slate-500">
                        {s.date} · {CATEGORY_META[s.category]?.label ?? '기타'}
                      </p>
                    </div>
                    <span className="font-num font-bold text-[#8B5CF6] shrink-0">
                      {formatClock(s.accumulatedSeconds)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
