import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Gift, Lock, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WishesPage: React.FC = () => {
  const { state, activeChild, addWish, requestRewardExchange } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState('🎁');
  const [reason, setReason] = useState('');
  const [requiredGp, setRequiredGp] = useState(1000);
  const [targetPeriod, setTargetPeriod] = useState('1개월');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const wishes = state.wishes.filter((w) => w.childId === activeChild.id);
  const requests = state.reward_requests.filter((r) => r.childId === activeChild.id);

  // Estimate daily average GP from recent 7 days
  const recentAvgDailyGp = Math.max(
    60,
    Math.round(
      state.point_transactions
        .filter((t) => t.childId === activeChild.id && t.type === 'earn')
        .slice(0, 35)
        .reduce((s, t) => s + t.gpDelta, 0) / 7
    )
  );

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addWish({
      title: title.trim(),
      icon: icon || '🌟',
      reason: reason.trim() || '열심히 모은 포인트로 이루고 싶은 소원이에요.',
      requiredGp: Math.max(100, Number(requiredGp) || 500),
      targetPeriod: targetPeriod.trim() || '1개월',
      parentApproved: false,
    });
    setTitle('');
    setReason('');
    setFormOpen(false);
    setFeedback({ ok: true, msg: '새 소원이 등록되었습니다! 부모님 승인 후 교환 신청할 수 있어요.' });
  };

  const handleExchange = (wishId: string, wishTitle: string) => {
    const res = requestRewardExchange(wishId);
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: `'${wishTitle}' 보상 교환을 신청했습니다! 부모님이 승인하면 GP가 차감되며 XP와 성장 레벨은 그대로 유지됩니다.`,
      });
    } else {
      setFeedback({ ok: false, msg: res.error || '교환 신청할 수 없습니다.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">나의 소원 상점</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            부모님과 약속한 실제 보상을 GP로 교환 신청합니다. 온라인 결제는 없으며, GP를 사용해도 XP와 성장 레벨은 유지됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 min-h-[44px] whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          나만의 소원 등록
        </button>
      </div>

      {/* GP Balance Bar */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">{activeChild.nickname}의 현재 보유 포인트</p>
          <p className="text-2xl font-bold font-num text-[#8B5CF6] mt-0.5">{activeChild.gp.toLocaleString()} GP</p>
        </div>
        <div className="text-xs text-slate-500 space-y-0.5">
          <p>보상 절차: 소원 등록 → 부모님 승인 → 포인트 적립 → 교환 신청 → 부모님 승인(GP 차감) → 실제 보상 지급</p>
          <p>
            승인 대기 및 보상 관리는{' '}
            <Link to="/parent/rewards" className="text-[#8B5CF6] font-semibold underline">
              학부모 보상 관리 화면
            </Link>
            에서 바로 체험할 수 있습니다.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm flex items-center gap-2 ${
            feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* New Wish Form */}
      {formOpen && (
        <form onSubmit={handleAddWish} className="rounded-3xl bg-white border border-violet-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#1E293B]">새로운 소원 약속 등록하기</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">아이콘</label>
              <input type="text" value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-center text-lg" />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">소원 이름 *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="예: 주말 캠핑 가기, 새 그림 도구 세트" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">소원을 이루고 싶은 이유</label>
            <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="왜 이 소원을 이루고 싶은지 적어 주세요." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">필요 포인트 (GP)</label>
              <input type="number" min={100} step={100} value={requiredGp} onChange={(e) => setRequiredGp(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-num" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">희망 달성 기간</label>
              <input type="text" value={targetPeriod} onChange={(e) => setTargetPeriod(e.target.value)} placeholder="예: 2주, 1개월" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">취소</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold">등록하기</button>
          </div>
        </form>
      )}

      {/* Wish Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {wishes.map((w) => {
          const shortage = Math.max(0, w.requiredGp - activeChild.gp);
          const pct = Math.min(100, Math.round((activeChild.gp / w.requiredGp) * 100));
          const estDays = shortage > 0 ? Math.ceil(shortage / recentAvgDailyGp) : 0;
          const canRequest = w.parentApproved && shortage === 0;
          const hasPending = requests.some((r) => r.wishId === w.id && r.status === 'pending');

          return (
            <article key={w.id} className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center text-2xl shrink-0">
                      {w.icon}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[#1E293B]">{w.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {w.parentApproved ? (
                          <span className="text-emerald-700 font-semibold">부모님 승인 완료</span>
                        ) : (
                          <span className="text-amber-700 font-semibold">부모님 승인 대기 중</span>
                        )}
                        {' · '}희망 기간 {w.targetPeriod}
                      </p>
                    </div>
                  </div>
                  <span className="text-base font-bold font-num text-[#8B5CF6] shrink-0">
                    {w.requiredGp.toLocaleString()} GP
                  </span>
                </div>

                <p className="text-sm text-slate-600">{w.reason}</p>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-num">
                    <span className="text-slate-500">달성률 {pct}%</span>
                    <span className="text-slate-700 font-semibold">
                      {shortage === 0 ? '교환 가능!' : `${shortage.toLocaleString()} GP 부족 (예상 약 ${estDays}일)`}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${shortage === 0 ? 'bg-[#22C55E]' : 'bg-[#FBBF24]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 font-num">
                  현재 {activeChild.gp.toLocaleString()} GP 보유
                </span>
                <button
                  type="button"
                  disabled={!canRequest || hasPending}
                  onClick={() => handleExchange(w.id, w.title)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold min-h-[40px] whitespace-nowrap ${
                    hasPending
                      ? 'bg-amber-100 text-amber-800'
                      : canRequest
                      ? 'bg-[#8B5CF6] text-white hover:bg-violet-600'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {hasPending ? (
                    <>
                      <Clock className="w-3.5 h-3.5" /> 승인 대기 중
                    </>
                  ) : canRequest ? (
                    <>
                      <Gift className="w-3.5 h-3.5" /> 교환 신청하기
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> {w.parentApproved ? '포인트 부족' : '부모님 승인 필요'}
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Reward Exchange History */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
          <h2 className="text-base font-bold text-[#1E293B]">보상 교환 신청 및 지급 기록</h2>
        </div>
        {requests.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">아직 보상 교환 신청 내역이 없습니다.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {requests.map((r) => (
              <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold text-[#1E293B]">{r.wishTitle}</p>
                  <p className="text-xs text-slate-500 font-num">
                    신청일 {r.requestedAt} · {r.gpCost.toLocaleString()} GP
                    {r.approvedAt ? ` · 승인일 ${r.approvedAt}` : ''}
                    {r.deliveredAt ? ` · 지급완료 ${r.deliveredAt}` : ''}
                  </p>
                </div>
                <span
                  className={`text-xs font-bold ${
                    r.status === 'delivered'
                      ? 'text-[#22C55E]'
                      : r.status === 'approved'
                      ? 'text-blue-600'
                      : r.status === 'rejected'
                      ? 'text-rose-600'
                      : 'text-amber-600'
                  }`}
                >
                  {r.status === 'delivered'
                    ? '보상 지급 완료'
                    : r.status === 'approved'
                    ? '교환 승인됨 (지급 예정)'
                    : r.status === 'rejected'
                    ? '보류됨'
                    : '부모님 승인 대기'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
