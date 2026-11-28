import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data/catalogs';
import {
  addDays,
  DAY_SHORT_LABELS,
  formatShortMonthDay,
  getDayOfWeekFromDate,
  getMonthRange,
  getWeekStartMonday,
} from '../lib/dateKst';

type PeriodKey = 'today' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'custom';

export const ReportsPage: React.FC = () => {
  const { state, activeChild, todayKst } = useApp();
  const [period, setPeriod] = useState<PeriodKey>('this_week');
  const [customStart, setCustomStart] = useState(addDays(todayKst, -13));
  const [customEnd, setCustomEnd] = useState(todayKst);

  const range = useMemo(() => {
    const [y, m] = todayKst.split('-').map(Number);
    switch (period) {
      case 'today':
        return { start: todayKst, end: todayKst, label: '오늘' };
      case 'this_week': {
        const mon = getWeekStartMonday(todayKst);
        return { start: mon, end: addDays(mon, 6), label: '이번 주' };
      }
      case 'last_week': {
        const prevMon = addDays(getWeekStartMonday(todayKst), -7);
        return { start: prevMon, end: addDays(prevMon, 6), label: '지난주' };
      }
      case 'this_month': {
        const r = getMonthRange(y, m);
        return { ...r, label: `${y}년 ${m}월` };
      }
      case 'last_month': {
        const pm = m === 1 ? 12 : m - 1;
        const py = m === 1 ? y - 1 : y;
        const r = getMonthRange(py, pm);
        return { ...r, label: `${py}년 ${pm}월` };
      }
      case 'custom':
        return { start: customStart <= customEnd ? customStart : customEnd, end: customEnd >= customStart ? customEnd : customStart, label: '사용자 지정 기간' };
    }
  }, [period, todayKst, customStart, customEnd]);

  const childId = activeChild.id;

  const stats = useMemo(() => {
    const inRange = (d: string) => d >= range.start && d <= range.end;
    const logs = state.activity_logs.filter((l) => l.childId === childId && inRange(l.date));
    const txs = state.point_transactions.filter((t) => t.childId === childId && inRange(t.date));
    const dailyRecs = Object.values(state.daily_missions).filter((r) => r.childId === childId && inRange(r.date));

    const sumCat = (cats: string[]) =>
      logs.filter((l) => cats.includes(l.category)).reduce((s, l) => s + l.minutes, 0);

    const koreanMin = sumCat(['korean']);
    const englishMin = sumCat(['english']);
    const mathMin = sumCat(['math']);
    const readingMin = sumCat(['reading']);
    const artsMin = sumCat(['arts']);
    const otherMin = sumCat(['other', 'dream', 'thinking', 'mind', 'speaking', 'writing']);

    const habitDoneCount = logs.filter((l) => l.category === 'habit').length;
    const writingCount = state.writing_records.filter((w) => w.childId === childId && inRange(w.date)).length;
    const speakingCount = state.speaking_records.filter((s) => s.childId === childId && inRange(s.date)).length;
    const stickerCount = state.child_stickers.filter((s) => s.childId === childId && inRange(s.earnedAt)).length;
    const wishDoneCount = state.reward_requests.filter(
      (r) => r.childId === childId && (r.status === 'approved' || r.status === 'delivered') && r.approvedAt && inRange(r.approvedAt)
    ).length;

    const earnedGp = txs.filter((t) => t.type === 'earn').reduce((s, t) => s + t.gpDelta, 0);
    const spentGp = txs.filter((t) => t.type === 'spend').reduce((s, t) => s + Math.abs(t.gpDelta), 0);

    const completedDaily = dailyRecs.filter((r) => r.status === 'completed' || r.status === 'approved').length;
    const totalTracked = dailyRecs.length;
    const completionRate = totalTracked > 0 ? Math.round((completedDaily / totalTracked) * 100) : 0;

    // Daily chart series (up to 14 days for readability)
    const dates: string[] = [];
    let cur = range.start;
    while (cur <= range.end && dates.length < 31) {
      dates.push(cur);
      cur = addDays(cur, 1);
    }

    const dailySeries = dates.map((d) => {
      const dayLogs = logs.filter((l) => l.date === d);
      const dayTxs = txs.filter((t) => t.date === d && t.type === 'earn');
      return {
        date: formatShortMonthDay(d),
        dayLabel: DAY_SHORT_LABELS[getDayOfWeekFromDate(d)],
        minutes: dayLogs.reduce((s, l) => s + l.minutes, 0),
        studyMinutes: dayLogs.filter((l) => ['korean', 'english', 'math', 'reading'].includes(l.category)).reduce((s, l) => s + l.minutes, 0),
        artsMinutes: dayLogs.filter((l) => l.category === 'arts').reduce((s, l) => s + l.minutes, 0),
        gp: dayTxs.reduce((s, t) => s + t.gpDelta, 0),
      };
    });

    const subjectPie = [
      { name: '국어', value: koreanMin, color: CATEGORY_META.korean.color },
      { name: '영어', value: englishMin, color: CATEGORY_META.english.color },
      { name: '수학', value: mathMin, color: CATEGORY_META.math.color },
      { name: '예체능', value: artsMin, color: CATEGORY_META.arts.color },
      { name: '독서', value: readingMin, color: '#3B82F6' },
      { name: '기타', value: otherMin, color: '#94A3B8' },
    ].filter((x) => x.value > 0);

    // Last week vs This week real comparison
    const thisMon = getWeekStartMonday(todayKst);
    const lastMon = addDays(thisMon, -7);
    const thisWeekMin = state.activity_logs
      .filter((l) => l.childId === childId && l.date >= thisMon && l.date <= addDays(thisMon, 6))
      .reduce((s, l) => s + l.minutes, 0);
    const lastWeekMin = state.activity_logs
      .filter((l) => l.childId === childId && l.date >= lastMon && l.date <= addDays(lastMon, 6))
      .reduce((s, l) => s + l.minutes, 0);

    return {
      hasData: logs.length > 0 || txs.length > 0,
      totalMinutes: logs.reduce((s, l) => s + l.minutes, 0),
      koreanMin,
      englishMin,
      mathMin,
      readingMin,
      artsMin,
      otherMin,
      habitDoneCount,
      writingCount,
      speakingCount,
      stickerCount,
      wishDoneCount,
      earnedGp,
      spentGp,
      completedDaily,
      completionRate,
      dailySeries,
      subjectPie,
      thisWeekMin,
      lastWeekMin,
    };
  }, [state, childId, range, todayKst]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#8B5CF6]">실제 저장된 활동 기록 기반 통계</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">주간 및 월간 성장 리포트</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {activeChild.nickname} ({activeChild.grade}) · 조회 기간: {range.start} ~ {range.end}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E293B] text-white text-xs font-bold hover:bg-slate-800 min-h-[42px] whitespace-nowrap"
        >
          <Printer className="w-4 h-4" />
          리포트 인쇄 / PDF 저장
        </button>
      </div>

      {/* Period Filter Bar */}
      <div className="no-print flex flex-wrap items-center gap-2">
        {(
          [
            ['today', '오늘'],
            ['this_week', '이번 주'],
            ['last_week', '지난주'],
            ['this_month', '이번 달'],
            ['last_month', '지난달'],
            ['custom', '사용자 지정'],
          ] as Array<[PeriodKey, string]>
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setPeriod(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[38px] ${
              period === k ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {label}
          </button>
        ))}

        {period === 'custom' && (
          <div className="flex items-center gap-2 ml-2 text-xs">
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white" />
            <span>~</span>
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white" />
          </div>
        )}
      </div>

      {/* Core Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="print-card rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">완료 미션 / 달성률</p>
          <p className="text-xl font-bold font-num text-[#22C55E] mt-1">
            {stats.completedDaily}개 ({stats.completionRate}%)
          </p>
        </div>
        <div className="print-card rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">총 활동시간</p>
          <p className="text-xl font-bold font-num text-[#1E293B] mt-1">{stats.totalMinutes}분</p>
        </div>
        <div className="print-card rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">획득 GP / 사용 GP</p>
          <p className="text-xl font-bold font-num text-[#8B5CF6] mt-1">
            +{stats.earnedGp.toLocaleString()} / -{stats.spentGp.toLocaleString()}
          </p>
        </div>
        <div className="print-card rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">누적 XP / 스티커 / 소원</p>
          <p className="text-base font-bold font-num text-[#1E293B] mt-1">
            {activeChild.xp.toLocaleString()} XP · {stats.stickerCount}개 · {stats.wishDoneCount}회
          </p>
        </div>
      </div>

      {/* Subject & Activity Breakdown Strip */}
      <div className="print-card rounded-3xl bg-white border border-slate-200 p-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-center text-xs">
        {[
          ['국어', `${stats.koreanMin}분`, 'text-blue-600'],
          ['영어', `${stats.englishMin}분`, 'text-emerald-600'],
          ['수학', `${stats.mathMin}분`, 'text-orange-600'],
          ['예체능', `${stats.artsMin}분`, 'text-pink-600'],
          ['독서', `${stats.readingMin}분`, 'text-sky-600'],
          ['생활습관', `${stats.habitDoneCount}회`, 'text-green-600'],
          ['글쓰기', `${stats.writingCount}편`, 'text-violet-600'],
          ['발표', `${stats.speakingCount}회`, 'text-amber-600'],
        ].map(([label, val, cls]) => (
          <div key={label} className="rounded-2xl bg-[#F8FAFC] p-3">
            <p className="text-slate-500">{label}</p>
            <p className={`text-base font-bold font-num mt-0.5 ${cls}`}>{val}</p>
          </div>
        ))}
      </div>

      {/* Last Week vs This Week Comparison */}
      <div className="print-card rounded-2xl bg-[#EDE9FE]/50 border border-violet-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="font-bold text-[#4C1D95]">지난주 vs 이번 주 활동시간 비교</span>
        <span className="font-num text-[#5B21B6]">
          지난주 <strong>{stats.lastWeekMin}분</strong> → 이번 주 <strong>{stats.thisWeekMin}분</strong> (
          {stats.thisWeekMin - stats.lastWeekMin >= 0 ? `+${stats.thisWeekMin - stats.lastWeekMin}분` : `${stats.thisWeekMin - stats.lastWeekMin}분`})
        </span>
      </div>

      {!stats.hasData ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-1">
          <p className="text-base font-bold text-slate-700">선택한 기간에 기록된 활동 데이터가 없습니다.</p>
          <p className="text-xs text-slate-500">임의의 가상 통계를 생성하지 않고 실제 저장된 활동만 집계합니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Daily Activity Minutes BarChart */}
          <div className="print-card rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">일일 활동시간 (분)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="minutes" name="총 활동(분)" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Study vs Arts Comparison BarChart */}
          <div className="print-card rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">교과 학습 vs 예체능 연습 비교 (분)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="studyMinutes" name="교과·독서(분)" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="artsMinutes" name="예체능(분)" fill="#F472B6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 3: Subject Time PieChart */}
          <div className="print-card rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">분야별 활동시간 비율</h2>
            {stats.subjectPie.length === 0 ? (
              <p className="text-xs text-slate-500 py-12 text-center">분야별 시간 기록 없음</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.subjectPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={86} label>
                      {stats.subjectPie.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Chart 4: Earned GP Trend LineChart */}
          <div className="print-card rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">일자별 포인트(GP) 변화 추이</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="gp" name="획득 GP" stroke="#22C55E" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
