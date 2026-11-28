import React, { useState } from 'react';
import { Award, Coins, Lock, TreeDeciduous } from 'lucide-react';
import { GrowthTreeVisual, SsuksukAvatar } from '../components/SsuksukCharacter';
import { useApp } from '../context/AppContext';
import { STICKER_CATALOG } from '../data/catalogs';
import { getLevelInfo, GROWTH_LEVELS } from '../lib/gamification';

/* -------------------------------------------------------------------------- */
/* 1. Points Ledger Page (/points)                                            */
/* -------------------------------------------------------------------------- */
export const PointsPage: React.FC = () => {
  const { state, activeChild } = useApp();
  const [filter, setFilter] = useState<'all' | 'earn' | 'spend'>('all');

  const txs = state.point_transactions.filter((t) => {
    if (t.childId !== activeChild.id) return false;
    if (filter === 'earn') return t.type === 'earn';
    if (filter === 'spend') return t.type === 'spend' || t.type === 'reversal';
    return true;
  });

  const totalEarned = state.point_transactions
    .filter((t) => t.childId === activeChild.id && t.type === 'earn')
    .reduce((s, t) => s + t.gpDelta, 0);

  const totalSpent = state.point_transactions
    .filter((t) => t.childId === activeChild.id && t.type === 'spend')
    .reduce((s, t) => s + Math.abs(t.gpDelta), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">성장 포인트 내역</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          GP는 소원 교환에 사용되고, XP는 누적 성장 경험치로 유지됩니다. 같은 미션의 중복 적립은 자동 차단됩니다.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">현재 보유 GP</p>
          <p className="text-xl font-bold font-num text-[#8B5CF6] mt-1">{activeChild.gp.toLocaleString()} GP</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">누적 성장 XP</p>
          <p className="text-xl font-bold font-num text-[#22C55E] mt-1">{activeChild.xp.toLocaleString()} XP</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">기록된 총 적립 GP</p>
          <p className="text-xl font-bold font-num text-[#1E293B] mt-1">+{totalEarned.toLocaleString()} GP</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">소원 교환 사용 GP</p>
          <p className="text-xl font-bold font-num text-rose-600 mt-1">-{totalSpent.toLocaleString()} GP</p>
        </div>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-[#FBBF24]" />
            <h2 className="text-base font-bold text-[#1E293B]">적립 및 사용 내역</h2>
          </div>
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            {(
              [
                ['all', '전체'],
                ['earn', '적립'],
                ['spend', '사용/취소'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  filter === k ? 'bg-white text-[#8B5CF6] shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {txs.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">해당 조건의 포인트 거래 기록이 없습니다.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {txs.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1E293B] truncate">{tx.reason}</p>
                  <p className="text-xs text-slate-500 font-num">{tx.date} · {tx.category}</p>
                </div>
                <div className="text-right shrink-0 font-num">
                  <p className={`text-sm font-bold ${tx.gpDelta >= 0 ? 'text-[#22C55E]' : 'text-rose-600'}`}>
                    {tx.gpDelta >= 0 ? `+${tx.gpDelta}` : tx.gpDelta} GP
                  </p>
                  {tx.xpDelta !== 0 && (
                    <p className="text-[11px] text-slate-400">
                      {tx.xpDelta >= 0 ? `+${tx.xpDelta}` : tx.xpDelta} XP
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Praise Stickers Gallery (/stickers)                                     */
/* -------------------------------------------------------------------------- */
export const StickersPage: React.FC = () => {
  const { state, activeChild } = useApp();
  const earnedList = state.child_stickers.filter((s) => s.childId === activeChild.id);
  const earnedBySticker = new Map<string, typeof earnedList>();
  earnedList.forEach((item) => {
    const arr = earnedBySticker.get(item.stickerId) ?? [];
    arr.push(item);
    earnedBySticker.set(item.stickerId, arr);
  });

  const unlockedTypes = earnedBySticker.size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">참 잘했어요 칭찬 스티커</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            노력과 꾸준함으로 모으는 20종의 디지털 칭찬 스티커 도감입니다.
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 px-4 py-2.5 text-xs font-num">
          <span className="text-slate-500">누적 획득 </span>
          <strong className="text-[#8B5CF6] text-base">{earnedList.length}개</strong>
          <span className="text-slate-400"> · </span>
          <span className="text-slate-600 font-semibold">{unlockedTypes} / 20종 달성</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STICKER_CATALOG.map((st, idx) => {
          const hits = earnedBySticker.get(st.id) ?? [];
          const unlocked = hits.length > 0;
          const latest = hits[0];
          return (
            <article
              key={st.id}
              className={`rounded-3xl border p-5 flex flex-col justify-between gap-3 transition-colors ${
                unlocked ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-50/80 border-slate-200/70 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
                  style={{ backgroundColor: unlocked ? st.accentColor : '#CBD5E1' }}
                >
                  {unlocked ? st.symbol : <Lock className="w-5 h-5 text-slate-500" />}
                </div>
                <span className="text-xs font-num text-slate-400">#{String(idx + 1).padStart(2, '0')}</span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#1E293B]">{st.name}</h2>
                  {unlocked && (
                    <span className="text-xs font-num font-bold text-[#8B5CF6]">×{hits.length}</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1">{st.description}</p>
              </div>

              <div className="pt-2.5 border-t border-slate-100 text-[11px]">
                {unlocked && latest ? (
                  <div className="text-emerald-700 space-y-0.5">
                    <p className="font-semibold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> 획득일: {latest.earnedAt}
                    </p>
                    <p className="text-slate-500 truncate">{latest.reason}</p>
                  </div>
                ) : (
                  <p className="text-slate-500">획득 조건: {st.conditionText}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Growth Levels & Tree Showcase (/levels)                                 */
/* -------------------------------------------------------------------------- */
export const LevelsPage: React.FC = () => {
  const { activeChild } = useApp();
  const levelInfo = getLevelInfo(activeChild.xp);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">성장 레벨 및 성장 나무</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          누적 경험치(XP)에 따라 쑥쑥이와 성장 나무가 자라납니다. GP로 소원을 교환해도 XP와 레벨은 절대 줄어들지 않습니다.
        </p>
      </div>

      {/* Current Level Hero */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 flex justify-center">
          <GrowthTreeVisual
            stage={levelInfo.treeStage}
            stageName={levelInfo.treeStageName}
            level={levelInfo.level}
            xp={activeChild.xp}
            progressPercent={levelInfo.progressPercent}
          />
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex items-center gap-3">
            <SsuksukAvatar stage={levelInfo.treeStage} size={56} />
            <div>
              <p className="text-xs font-bold text-[#8B5CF6]">현재 성장 단계 · {levelInfo.treeStageName}</p>
              <h2 className="text-2xl font-bold text-[#1E293B]">
                LEVEL {levelInfo.level} · {levelInfo.title}
              </h2>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] p-4 space-y-2">
            <div className="flex justify-between text-xs font-num">
              <span className="text-slate-600">누적 경험치: <strong>{activeChild.xp.toLocaleString()} XP</strong></span>
              <span className="text-[#8B5CF6] font-bold">
                {levelInfo.nextXp !== null
                  ? `다음 레벨까지 ${levelInfo.remainingXp.toLocaleString()} XP`
                  : '최고 레벨 달성!'}
              </span>
            </div>
            <div className="h-3 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            AI 우리 아이 성장 연구소는 다른 아이와의 공개 순위 경쟁을 두지 않습니다. 오직 어제의 나와 비교하며 나만의 속도로 성장합니다.
          </p>
        </div>
      </div>

      {/* All 8 Levels Roadmap */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <TreeDeciduous className="w-5 h-5 text-[#22C55E]" />
          <h2 className="text-base font-bold text-[#1E293B]">전체 성장 레벨 단계 (LEVEL 1 ~ 8)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {GROWTH_LEVELS.map((lv) => {
            const reached = activeChild.xp >= lv.minXp;
            const isCurrent = levelInfo.level === lv.level;
            return (
              <div
                key={lv.level}
                className={`rounded-2xl border p-4 space-y-1.5 ${
                  isCurrent
                    ? 'bg-[#EDE9FE]/50 border-[#8B5CF6]'
                    : reached
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-num">
                  <span className={`font-bold ${isCurrent ? 'text-[#6D28D9]' : reached ? 'text-emerald-700' : 'text-slate-400'}`}>
                    LEVEL {lv.level}
                  </span>
                  <span className="text-slate-500">{lv.minXp.toLocaleString()} XP</span>
                </div>
                <p className="text-sm font-bold text-[#1E293B]">{lv.title}</p>
                <p className="text-xs text-slate-500">성장 나무: {lv.treeStageName}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
