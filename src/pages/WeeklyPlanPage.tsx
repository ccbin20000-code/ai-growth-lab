import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Moon, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data/catalogs';
import { DAY_LABELS, DAY_SHORT_LABELS, formatShortMonthDay, getWeekDates } from '../lib/dateKst';

export const WeeklyPlanPage: React.FC = () => {
  const { todayKst, getMissionsForDate } = useApp();
  const [weekOffset, setWeekOffset] = useState<-1 | 0 | 1>(0);
  const [mobileDayIdx, setMobileDayIdx] = useState(0);

  const weekDays = useMemo(() => getWeekDates(todayKst, weekOffset), [todayKst, weekOffset]);

  const weekSummary = useMemo(() => {
    let totalMissions = 0;
    let requiredMissions = 0;
    let optionalMissions = 0;
    let completed = 0;
    let targetMinutes = 0;
    let actualMinutes = 0;
    let possibleGp = 0;
    let earnedGp = 0;
    let restDayCount = 0;

    const perDay = weekDays.map(({ date, dayOfWeek }) => {
      const { isRestDay, templates, records } = getMissionsForDate(date);
      if (isRestDay) restDayCount++;

      let dayDone = 0;
      let dayTargetMin = 0;
      let dayActualMin = 0;
      let dayPossibleGp = 0;
      let dayEarnedGp = 0;

      templates.forEach((t) => {
        totalMissions++;
        if (t.required) requiredMissions++;
        else optionalMissions++;
        dayTargetMin += t.targetMinutes;
        dayPossibleGp += t.points;

        const rec = records[t.id];
        if (rec) {
          dayActualMin += rec.actualMinutes || 0;
          if (rec.status === 'completed' || rec.status === 'approved') {
            completed++;
            dayDone++;
            dayEarnedGp += t.points;
          }
        }
      });

      targetMinutes += dayTargetMin;
      actualMinutes += dayActualMin;
      possibleGp += dayPossibleGp;
      earnedGp += dayEarnedGp;

      return {
        date,
        dayOfWeek,
        isRestDay,
        templates,
        records,
        dayDone,
        dayTargetMin,
        dayActualMin,
        dayPossibleGp,
        dayEarnedGp,
        rate: templates.length > 0 ? Math.round((dayDone / templates.length) * 100) : isRestDay ? 100 : 0,
      };
    });

    const overallRate = totalMissions > 0 ? Math.round((completed / totalMissions) * 100) : 0;
    return {
      totalMissions,
      requiredMissions,
      optionalMissions,
      completed,
      targetMinutes,
      actualMinutes,
      possibleGp,
      earnedGp,
      restDayCount,
      overallRate,
      perDay,
    };
  }, [weekDays, getMissionsForDate]);

  const activeMobileDay = weekSummary.perDay[mobileDayIdx] ?? weekSummary.perDay[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">주간 미션 계획표</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            월요일부터 일요일까지 한눈에 확인합니다. 지난 날짜의 완료 기록은 설정 변경 후에도 그대로 유지됩니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
            {(
              [
                [-1, '지난주'],
                [0, '이번 주'],
                [1, '다음 주'],
              ] as const
            ).map(([off, label]) => (
              <button
                key={off}
                type="button"
                onClick={() => setWeekOffset(off)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  weekOffset === off ? 'bg-white text-[#8B5CF6] shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Link
            to="/mission-settings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[38px] whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5 text-[#8B5CF6]" />
            설정 변경
          </Link>
        </div>
      </div>

      {/* Weekly KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">등록 미션 (필수/선택)</p>
          <p className="text-lg font-bold font-num mt-0.5">
            {weekSummary.totalMissions}개{' '}
            <span className="text-xs font-normal text-slate-500">
              ({weekSummary.requiredMissions}/{weekSummary.optionalMissions})
            </span>
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">완료 / 달성률</p>
          <p className="text-lg font-bold font-num text-[#22C55E] mt-0.5">
            {weekSummary.completed}개 ({weekSummary.overallRate}%)
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">목표 / 실제 시간</p>
          <p className="text-lg font-bold font-num mt-0.5">
            {weekSummary.actualMinutes} / {weekSummary.targetMinutes}분
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">획득 / 가능 GP</p>
          <p className="text-lg font-bold font-num text-[#8B5CF6] mt-0.5">
            {weekSummary.earnedGp} / {weekSummary.possibleGp}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 col-span-2 md:col-span-1">
          <p className="text-xs text-slate-500">휴식일</p>
          <p className="text-lg font-bold font-num mt-0.5">{weekSummary.restDayCount}일</p>
        </div>
      </div>

      {/* Desktop 7-Column Timetable */}
      <div className="hidden lg:grid grid-cols-7 gap-3">
        {weekSummary.perDay.map((d) => {
          const isToday = d.date === todayKst;
          return (
            <div
              key={d.date}
              className={`rounded-2xl border p-3 flex flex-col min-h-[340px] ${
                isToday ? 'bg-[#EDE9FE]/30 border-[#8B5CF6]' : 'bg-white border-slate-200'
              }`}
            >
              <div className="pb-2.5 mb-2.5 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-bold ${isToday ? 'text-[#8B5CF6]' : 'text-[#1E293B]'}`}>
                    {DAY_LABELS[d.dayOfWeek]}
                  </span>
                  <span className="text-[11px] font-num text-slate-500">{formatShortMonthDay(d.date)}</span>
                </div>
                <p className="text-[11px] font-num text-slate-500 mt-1">
                  {d.isRestDay ? '휴식일' : `${d.dayDone}/${d.templates.length} 완료 · ${d.rate}%`}
                </p>
              </div>

              {d.isRestDay ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-2 text-emerald-700">
                  <Moon className="w-6 h-6 mb-1.5" />
                  <span className="text-xs font-semibold">휴식일</span>
                </div>
              ) : (
                <div className="space-y-2 flex-1">
                  {d.templates.map((t) => {
                    const rec = d.records[t.id];
                    const done = rec && (rec.status === 'completed' || rec.status === 'approved');
                    const meta = CATEGORY_META[t.category] ?? CATEGORY_META.other;
                    return (
                      <div
                        key={t.id}
                        className={`p-2.5 rounded-xl border text-xs ${
                          done ? 'bg-emerald-50 border-emerald-200' : 'bg-[#F8FAFC] border-slate-200/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="font-semibold text-[#1E293B] leading-snug">{t.title}</span>
                          {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 font-num">
                          <span className={meta.textClass}>{meta.label}</span> · {t.targetMinutes}분 · +{t.points}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-num text-slate-500 flex justify-between">
                <span>{d.dayTargetMin}분</span>
                <span className="text-[#8B5CF6] font-semibold">{d.dayEarnedGp}/{d.dayPossibleGp} GP</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Day Selector + Vertical Cards */}
      <div className="lg:hidden space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 grid grid-cols-7 gap-1">
          {weekSummary.perDay.map((d, idx) => (
            <button
              key={d.date}
              type="button"
              onClick={() => setMobileDayIdx(idx)}
              className={`py-2 rounded-xl text-xs font-semibold flex flex-col items-center ${
                mobileDayIdx === idx ? 'bg-[#8B5CF6] text-white' : 'text-slate-600'
              }`}
            >
              <span>{DAY_SHORT_LABELS[d.dayOfWeek]}</span>
              <span className="text-[10px] font-num opacity-80">{formatShortMonthDay(d.date)}</span>
            </button>
          ))}
        </div>

        {activeMobileDay && (
          <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#1E293B]">
                {DAY_LABELS[activeMobileDay.dayOfWeek]} ({formatShortMonthDay(activeMobileDay.date)})
              </h2>
              <span className="text-xs font-num text-[#8B5CF6] font-semibold">
                {activeMobileDay.dayDone}/{activeMobileDay.templates.length} 완료 ({activeMobileDay.rate}%)
              </span>
            </div>
            {activeMobileDay.isRestDay ? (
              <p className="text-sm text-emerald-700 py-4 text-center">휴식일입니다.</p>
            ) : (
              activeMobileDay.templates.map((t) => {
                const rec = activeMobileDay.records[t.id];
                const done = rec && (rec.status === 'completed' || rec.status === 'approved');
                return (
                  <div key={t.id} className={`p-3.5 rounded-2xl border ${done ? 'bg-emerald-50 border-emerald-200' : 'bg-[#F8FAFC] border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#1E293B]">{t.title}</span>
                      {done && <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-num">
                      {t.required ? '필수' : '선택'} · {t.targetMinutes}분 · {t.targetAmount} · +{t.points} GP
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
