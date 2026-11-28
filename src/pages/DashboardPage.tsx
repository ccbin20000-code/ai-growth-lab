import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Gift,
  Music,
  Sliders,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { GrowthTreeVisual, SsuksukAvatar } from '../components/SsuksukCharacter';
import { useApp } from '../context/AppContext';
import { CATEGORY_META, STICKER_CATALOG } from '../data/catalogs';
import { DAY_THEMES, formatKoreanDate, getDayOfWeekFromDate } from '../lib/dateKst';
import { getLevelInfo } from '../lib/gamification';

export const DashboardPage: React.FC = () => {
  const { state, activeChild, todayKst, getMissionsForDate, completeMission, cancelMissionCompletion } = useApp();

  const levelInfo = useMemo(() => getLevelInfo(activeChild.xp), [activeChild.xp]);
  const todayDow = getDayOfWeekFromDate(todayKst);
  const { isRestDay, templates, records } = getMissionsForDate(todayKst);

  const completedCount = templates.filter((t) => {
    const r = records[t.id];
    return r && (r.status === 'completed' || r.status === 'approved');
  }).length;
  const completionRate = templates.length > 0 ? Math.round((completedCount / templates.length) * 100) : isRestDay ? 100 : 0;

  const todayTransactions = state.point_transactions.filter(
    (t) => t.childId === activeChild.id && t.date === todayKst && t.type === 'earn'
  );
  const todayGpEarned = todayTransactions.reduce((sum, t) => sum + t.gpDelta, 0);

  const todayMinutes = state.activity_logs
    .filter((l) => l.childId === activeChild.id && l.date === todayKst)
    .reduce((sum, l) => sum + l.minutes, 0);

  // Group today's missions cleanly
  const studyMissions = templates.filter((t) => ['korean', 'english', 'math', 'reading', 'writing', 'speaking', 'thinking'].includes(t.category));
  const artsMissions = templates.filter((t) => t.category === 'arts' || t.category === 'dream');
  const habitMissions = templates.filter((t) => t.category === 'habit' || t.category === 'mind' || t.category === 'other');

  // Target wish (prioritize 뮤지컬 관람 or next unachieved wish)
  const childWishes = state.wishes.filter((w) => w.childId === activeChild.id);
  const focusWish =
    childWishes.find((w) => w.title === '뮤지컬 관람') ??
    childWishes.find((w) => w.requiredGp > activeChild.gp) ??
    childWishes[0];

  const recentStickers = state.child_stickers
    .filter((s) => s.childId === activeChild.id)
    .slice(0, 4)
    .map((cs) => ({
      ...cs,
      def: STICKER_CATALOG.find((d) => d.id === cs.stickerId),
    }));

  const latestParentMsg = state.parent_messages.find((m) => m.childId === activeChild.id);

  const renderMissionRow = (m: (typeof templates)[number]) => {
    const rec = records[m.id];
    const done = rec && (rec.status === 'completed' || rec.status === 'approved');
    const pending = rec?.status === 'pending_approval';
    const meta = CATEGORY_META[m.category] ?? CATEGORY_META.other;

    return (
      <div
        key={m.id}
        className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-colors ${
          done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 hover:border-violet-200'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (done ? cancelMissionCompletion(todayKst, m.id) : completeMission(todayKst, m))}
            aria-label={done ? `${m.title} 완료 취소` : `${m.title} 완료 체크`}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              done
                ? 'bg-[#22C55E] text-white'
                : pending
                ? 'bg-amber-100 text-amber-700'
                : 'bg-slate-100 text-slate-400 hover:bg-[#EDE9FE] hover:text-[#8B5CF6]'
            }`}
          >
            <Check className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className={`text-sm font-semibold truncate ${done ? 'line-through text-slate-500' : 'text-[#1E293B]'}`}>
              {m.title}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <span className={meta.textClass}>{meta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-num">{m.targetMinutes}분</span>
              <span aria-hidden="true">·</span>
              <span className="font-num font-semibold text-[#8B5CF6]">+{m.points} GP</span>
              {pending && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 font-semibold">부모님 확인 대기</span>
                </>
              )}
            </div>
          </div>
        </div>

        <Link
          to="/missions"
          className="text-xs font-semibold text-slate-500 hover:text-[#8B5CF6] whitespace-nowrap shrink-0 px-2 py-1"
        >
          상세
        </Link>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Summary Card */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <SsuksukAvatar stage={levelInfo.treeStage} size={68} className="shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-500">
                {formatKoreanDate(todayKst)} · {DAY_THEMES[todayDow]}
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] mt-0.5">
                안녕, {activeChild.nickname}! 오늘도 한 뼘 성장해 볼까?
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                <span>{activeChild.grade}</span>
                <span aria-hidden="true">·</span>
                <span>장래 희망: <strong className="text-[#8B5CF6]">{activeChild.dream}</strong></span>
                <span aria-hidden="true">·</span>
                <span>LEVEL {levelInfo.level} {levelInfo.title}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/missions"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-violet-600 transition-colors min-h-[44px] whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              오늘의 미션 보기
            </Link>
            <Link
              to="/mission-settings"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors min-h-[44px] whitespace-nowrap"
            >
              <Sliders className="w-4 h-4 text-[#8B5CF6]" />
              미션 설정
            </Link>
          </div>
        </div>

        {/* 4 Key Metrics Strip */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>보유 GP / 누적 XP</span>
              <Coins className="w-4 h-4 text-[#FBBF24]" />
            </div>
            <p className="mt-1.5 text-xl font-bold font-num text-[#8B5CF6]">{activeChild.gp.toLocaleString()} GP</p>
            <p className="text-xs text-slate-500 font-num mt-0.5">
              {activeChild.xp.toLocaleString()} XP · 오늘 +{todayGpEarned} GP
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>오늘 미션 달성률</span>
              <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
            </div>
            <p className="mt-1.5 text-xl font-bold font-num text-[#1E293B]">{completionRate}%</p>
            <p className="text-xs text-slate-500 font-num mt-0.5">
              {isRestDay ? '오늘은 휴식일' : `${completedCount} / ${templates.length}개 완료`}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>연속 활동일</span>
              <Flame className="w-4 h-4 text-[#FB923C]" />
            </div>
            <p className="mt-1.5 text-xl font-bold font-num text-[#1E293B]">{activeChild.streakDays}일</p>
            <p className="text-xs text-slate-500 mt-0.5">꾸준한 발자국을 이어가요</p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>오늘 누적 활동시간</span>
              <Clock className="w-4 h-4 text-[#60A5FA]" />
            </div>
            <p className="mt-1.5 text-xl font-bold font-num text-[#1E293B]">{todayMinutes}분</p>
            <p className="text-xs text-slate-500 font-num mt-0.5">목표 하루 {activeChild.dailyAvailableMinutes}분</p>
          </div>
        </div>
      </section>

      {latestParentMsg && (
        <section className="rounded-2xl bg-[#EDE9FE]/60 border border-violet-200 px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="text-sm text-[#4C1D95]">
            <span className="font-bold">부모님의 칭찬 메시지 ({latestParentMsg.date}): </span>
            <span>{latestParentMsg.message}</span>
          </div>
          <Link to="/parent" className="text-xs font-semibold text-[#6D28D9] hover:underline whitespace-nowrap shrink-0">
            학부모 화면
          </Link>
        </section>
      )}

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Today's Missions & AI Labs */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">오늘의 성장 미션</h2>
                <p className="text-xs text-slate-500 mt-0.5">사진 없이 체크 버튼만으로 즉시 완료하고 포인트를 받을 수 있어요.</p>
              </div>
              <Link to="/missions" className="text-xs font-semibold text-[#8B5CF6] hover:underline whitespace-nowrap">
                전체 미션 관리 →
              </Link>
            </div>

            {isRestDay ? (
              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-6 text-center">
                <p className="text-base font-bold text-emerald-900">오늘은 푹 쉬고 에너지를 채우는 휴식일이에요!</p>
                <p className="text-xs text-emerald-700 mt-1">충분한 휴식도 멋진 성장의 일부입니다.</p>
              </div>
            ) : templates.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700">오늘 등록된 미션이 없습니다.</p>
                <Link to="/mission-settings" className="inline-flex text-xs font-semibold text-[#8B5CF6] hover:underline">
                  미션 설정 연구소에서 추가하기 →
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                {studyMissions.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <BookOpen className="w-3.5 h-3.5 text-[#60A5FA]" />
                      <span>기본 교과 학습</span>
                    </div>
                    <div className="space-y-2">{studyMissions.map(renderMissionRow)}</div>
                  </div>
                )}

                {artsMissions.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Music className="w-3.5 h-3.5 text-[#F472B6]" />
                      <span>예체능 · 꿈 활동</span>
                    </div>
                    <div className="space-y-2">{artsMissions.map(renderMissionRow)}</div>
                  </div>
                )}

                {habitMissions.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Sprout className="w-3.5 h-3.5 text-[#22C55E]" />
                      <span>생활습관 미션</span>
                    </div>
                    <div className="space-y-2">{habitMissions.map(renderMissionRow)}</div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* AI Recommended Labs */}
          <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">AI 추천 연구소 활동</h2>
                <p className="text-xs text-slate-500 mt-0.5">{activeChild.dream}의 꿈과 교과목을 재미있게 연결해 보세요.</p>
              </div>
              <Sparkles className="w-5 h-5 text-[#8B5CF6]" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { to: '/study/korean', title: 'AI 국어 연구소', sub: '독해 · 어휘 · 맞춤법', accent: 'text-blue-600 bg-blue-50' },
                { to: '/study/english', title: 'AI 영어 연구소', sub: '단어 · 발음 · 꿈 표현', accent: 'text-emerald-600 bg-emerald-50' },
                { to: '/study/math', title: 'AI 수학 연구소', sub: '연산 · 단계별 힌트', accent: 'text-orange-600 bg-orange-50' },
                { to: '/practice', title: 'AI 예체능 연구소', sub: activeChild.selectedArts.map((a) => a.name).slice(0, 3).join(' · ') || '연습 일지', accent: 'text-pink-600 bg-pink-50' },
                { to: '/writing', title: 'AI 글쓰기 연구소', sub: '일기 · 첨삭 · 수정 비교', accent: 'text-violet-600 bg-violet-50' },
                { to: '/dream', title: 'AI 꿈 연구소', sub: `${activeChild.dream} 교과 연계`, accent: 'text-amber-600 bg-amber-50' },
              ].map((card) => (
                <Link
                  key={card.to}
                  to={card.to}
                  className="rounded-2xl border border-slate-200 p-4 hover:border-[#8B5CF6]/50 hover:bg-[#F8FAFC] transition-colors flex flex-col justify-between min-h-[100px]"
                >
                  <span className={`inline-block w-fit px-2 py-0.5 rounded-md text-[11px] font-bold ${card.accent}`}>
                    AI LAB
                  </span>
                  <div className="mt-2">
                    <p className="text-sm font-bold text-[#1E293B]">{card.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{card.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Growth Tree, Next Wish, Recent Stickers */}
        <div className="lg:col-span-4 space-y-6">
          {/* Growth Tree Card */}
          <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-[#1E293B]">나의 성장 나무</h2>
              <Link to="/levels" className="text-xs font-semibold text-[#8B5CF6] hover:underline">
                레벨 보기
              </Link>
            </div>
            <GrowthTreeVisual
              stage={levelInfo.treeStage}
              stageName={levelInfo.treeStageName}
              level={levelInfo.level}
              xp={activeChild.xp}
              progressPercent={levelInfo.progressPercent}
              compact
            />
            {levelInfo.nextXp !== null && (
              <p className="text-xs text-center text-slate-500 mt-1 font-num">
                다음 레벨까지 {levelInfo.remainingXp.toLocaleString()} XP 남았어요
              </p>
            )}
          </section>

          {/* Next Wish Progress */}
          {focusWish && (
            <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#8B5CF6]" />
                  <h2 className="text-base font-bold text-[#1E293B]">목표 소원 진행률</h2>
                </div>
                <Link to="/wishes" className="text-xs font-semibold text-[#8B5CF6] hover:underline">
                  소원 상점
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{focusWish.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#1E293B] truncate">{focusWish.title}</p>
                  <p className="text-xs text-slate-500 font-num">
                    {activeChild.gp.toLocaleString()} / {focusWish.requiredGp.toLocaleString()} GP
                  </p>
                </div>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#FBBF24] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((activeChild.gp / focusWish.requiredGp) * 100))}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 font-num">
                {activeChild.gp >= focusWish.requiredGp
                  ? '목표 포인트 달성! 지금 바로 보상 교환을 신청할 수 있어요.'
                  : `소원 달성까지 ${(focusWish.requiredGp - activeChild.gp).toLocaleString()} GP 남았어요.`}
              </p>
            </section>
          )}

          {/* Recent Praise Stickers */}
          <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#FBBF24]" />
                <h2 className="text-base font-bold text-[#1E293B]">최근 칭찬 스티커</h2>
              </div>
              <Link to="/stickers" className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#8B5CF6] hover:underline">
                전체 {state.child_stickers.filter((s) => s.childId === activeChild.id).length}개
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {recentStickers.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC]">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                    style={{ backgroundColor: item.def?.accentColor ?? '#8B5CF6' }}
                  >
                    {item.def?.symbol ?? '★'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E293B] truncate">{item.def?.name ?? '칭찬 스티커'}</p>
                    <p className="text-[11px] text-slate-500 truncate">{item.reason} · {item.earnedAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
