import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Gift,
  Heart,
  Loader2,
  Plus,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META, GRADES } from '../data/catalogs';
import { DAY_LABELS, DAY_ORDER } from '../lib/dateKst';
import { callGeminiApi, getAiErrorLabel, type AiErrorCode } from '../lib/geminiClient';
import { getAttachmentsByIds, type StoredAttachmentBlob } from '../lib/indexedDb';
import type { DayOfWeek, MissionCategory } from '../types/growth';

/* -------------------------------------------------------------------------- */
/* 1. Parent Admin Dashboard (/parent)                                        */
/* -------------------------------------------------------------------------- */
export const ParentDashboardPage: React.FC = () => {
  const {
    state,
    activeChild,
    pendingApprovalCount,
    switchChild,
    addChild,
    updatePointPolicy,
    giveParentSpecialPraise,
    addGoal,
    toggleGoal,
    deleteGoal,
  } = useApp();

  const [praiseMsg, setPraiseMsg] = useState('');
  const [praiseGp, setPraiseGp] = useState(30);
  const [praiseSent, setPraiseSent] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');

  const [addChildOpen, setAddChildOpen] = useState(false);
  const [childNick, setChildNick] = useState('');
  const [childGrade, setChildGrade] = useState('초등학교 3학년');
  const [childDream, setChildDream] = useState('과학자');

  const goals = state.growth_goals.filter((g) => g.childId === activeChild.id);
  const sharedEmotions = state.emotion_records.filter((e) => e.childId === activeChild.id && e.sharedWithParent);

  const handlePraiseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!praiseMsg.trim()) return;
    giveParentSpecialPraise(praiseMsg, praiseGp);
    setPraiseMsg('');
    setPraiseSent(true);
    window.setTimeout(() => setPraiseSent(false), 3000);
  };

  const handleAddChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childNick.trim()) return;
    addChild({
      nickname: childNick.trim(),
      grade: childGrade,
      interests: [],
      favoriteActivities: [],
      dream: childDream.trim() || '아직 정하지 않음',
      dreamReason: '',
      dreamSkills: [],
      yearlyGoal: '즐겁게 배우고 매일 성장하기',
      monthlyGoal: '이번 달 약속 미션 꾸준히 지키기',
      weeklyGoal: '스스로 할 일 먼저 챙기기',
      dailyAvailableMinutes: 60,
      selectedSubjects: [],
      selectedArts: [],
      selectedHabits: ['독서', '학교 준비물 챙기기'],
    });
    setChildNick('');
    setAddChildOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#8B5CF6]">보호자 전용 관리 콘솔</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">학부모 관리 화면</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {state.mode === 'demo'
              ? '체험 모드에서는 사용자가 학부모 관리 화면을 자유롭게 체험할 수 있습니다.'
              : '실제 가족 모드에서는 Firestore 보안 규칙으로 보호자 권한을 검증합니다.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/parent/approvals"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold min-h-[42px]"
          >
            <ShieldCheck className="w-4 h-4" />
            승인 대기 ({pendingApprovalCount})
          </Link>
          <Link
            to="/parent/rewards"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 min-h-[42px]"
          >
            <Gift className="w-4 h-4 text-[#8B5CF6]" /> 보상 관리
          </Link>
          <Link
            to="/parent/coaching"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 min-h-[42px]"
          >
            <Sparkles className="w-4 h-4 text-[#8B5CF6]" /> AI 학부모 코칭
          </Link>
          <Link
            to="/mission-settings"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 min-h-[42px]"
          >
            <Sliders className="w-4 h-4 text-[#8B5CF6]" /> 미션 설정 연구소
          </Link>
        </div>
      </div>

      {/* Child Switcher & Add Child */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1E293B]">자녀 프로필 전환 및 관리</h2>
          <button
            type="button"
            onClick={() => setAddChildOpen((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8B5CF6]"
          >
            <UserPlus className="w-4 h-4" /> 자녀 추가
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {state.child_profiles.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => switchChild(c.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold border min-h-[42px] ${
                c.id === activeChild.id
                  ? 'bg-[#EDE9FE] border-[#8B5CF6] text-[#5B21B6]'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {c.nickname} ({c.grade}) · {c.gp.toLocaleString()} GP
            </button>
          ))}
        </div>

        {addChildOpen && (
          <form onSubmit={handleAddChild} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
            <input type="text" required value={childNick} onChange={(e) => setChildNick(e.target.value)} placeholder="자녀 별명" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <select value={childGrade} onChange={(e) => setChildGrade(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            <input type="text" value={childDream} onChange={(e) => setChildDream(e.target.value)} placeholder="장래 희망" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold">자녀 등록</button>
          </form>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Special Praise & Bonus GP */}
        <form onSubmit={handlePraiseSubmit} className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#1E293B]">특별 칭찬 메시지 & 보너스 포인트 지급</h2>
          <p className="text-xs text-slate-500">
            칭찬 메시지를 보내면 아이의 대시보드에 표시되며 '부모님의 특별 칭찬' 스티커가 함께 전달됩니다.
          </p>
          <textarea
            rows={3}
            required
            value={praiseMsg}
            onChange={(e) => setPraiseMsg(e.target.value)}
            placeholder="예: 오늘 스스로 책상 정리까지 깔끔하게 해줘서 정말 고마워!"
            className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 text-sm"
          />
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
              특별 포인트 (GP):
              <input
                type="number"
                min={0}
                max={500}
                step={10}
                value={praiseGp}
                onChange={(e) => setPraiseGp(Number(e.target.value))}
                className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-200 font-num text-xs"
              />
            </label>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold min-h-[42px]">
              <Send className="w-3.5 h-3.5" /> 칭찬 보내기
            </button>
          </div>
          {praiseSent && (
            <p className="text-xs font-semibold text-[#22C55E] flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> 특별 칭찬과 포인트가 전달되었습니다!
            </p>
          )}
        </form>

        {/* Point Policy Settings */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#1E293B]">포인트 지급 기준 설정 (GP)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
            {(
              [
                ['korean', '국어 학습'],
                ['english', '영어 학습'],
                ['math', '수학 학습'],
                ['arts', '예체능 연습'],
                ['habit', '생활습관'],
                ['diary', '일기 작성'],
                ['speaking', '발표 연습'],
                ['dailyAllBonus', '일일 전체 보너스'],
                ['weeklyAllBonus', '주간 전체 보너스'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="rounded-xl bg-[#F8FAFC] p-2.5 border border-slate-200/80">
                <label className="block text-[11px] text-slate-500">{label}</label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  step={5}
                  value={state.app_settings.pointPolicy[key]}
                  onChange={(e) => updatePointPolicy({ [key]: Number(e.target.value) })}
                  className="w-full mt-1 px-2 py-1 rounded-lg border border-slate-200 bg-white font-num font-bold text-[#1E293B]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Growth Goals Management */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">성장 목표 관리</h2>
        <div className="flex flex-wrap gap-2">
          {goals.map((g) => (
            <div key={g.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs">
              <button type="button" onClick={() => toggleGoal(g.id)} className={g.active ? 'font-bold text-[#5B21B6]' : 'line-through text-slate-400'}>
                {g.title}
              </button>
              <button type="button" onClick={() => deleteGoal(g.id)} className="text-slate-400 hover:text-rose-600 ml-1">×</button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newGoalText}
            onChange={(e) => setNewGoalText(e.target.value)}
            placeholder="새 성장 목표 추가..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (newGoalText.trim()) {
                addGoal(newGoalText);
                setNewGoalText('');
              }
            }}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> 추가
          </button>
        </div>
      </section>

      {/* Shared Emotions Only */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-pink-500" />
          <h2 className="text-base font-bold text-[#1E293B]">아이가 공유한 마음 기록 ({sharedEmotions.length})</h2>
        </div>
        <p className="text-xs text-slate-500">아이가 직접 '부모님과 공유'를 선택한 감정 기록만 안전하게 표시됩니다.</p>
        {sharedEmotions.length === 0 ? (
          <p className="text-xs text-slate-500 py-2">현재 공유된 마음 기록이 없습니다.</p>
        ) : (
          sharedEmotions.map((e) => (
            <div key={e.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5 text-xs">
              <p className="font-bold text-[#1E293B]">{e.emotion} · {e.date}</p>
              <p className="text-slate-600 mt-1">{e.journal}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Parent Approvals Page (/parent/approvals)                               */
/* -------------------------------------------------------------------------- */
export const ParentApprovalsPage: React.FC = () => {
  const { state, activeChild, approveMissionCompletion, rejectMissionCompletion, approveWish } = useApp();
  const [photosByRec, setPhotosByRec] = useState<Record<string, StoredAttachmentBlob[]>>({});

  const pendingMissions = Object.values(state.daily_missions).filter(
    (r) => r.childId === activeChild.id && r.status === 'pending_approval'
  );
  const pendingWishes = state.wishes.filter((w) => w.childId === activeChild.id && !w.parentApproved);

  useEffect(() => {
    pendingMissions.forEach((rec) => {
      if (rec.attachmentIds.length > 0 && !photosByRec[rec.id]) {
        getAttachmentsByIds(rec.attachmentIds).then((imgs) => {
          setPhotosByRec((prev) => ({ ...prev, [rec.id]: imgs }));
        });
      }
    });
  }, [pendingMissions, photosByRec]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">학부모 승인 관리</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          부모님 확인이 필요한 미션 완료와 새 소원을 승인합니다. 사진 첨부가 없어도 승인할 수 있습니다.
        </p>
      </div>

      {/* Pending Missions */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#1E293B]">활동 완료 승인 대기 ({pendingMissions.length})</h2>
        {pendingMissions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">현재 승인 대기 중인 활동이 없습니다.</p>
        ) : (
          pendingMissions.map((rec) => (
            <div key={rec.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#1E293B]">{rec.titleSnapshot}</p>
                  <p className="text-xs text-slate-500 font-num">
                    {rec.date} · 활동 {rec.actualMinutes}분 · 승인 시 +{rec.pointsSnapshot} GP 지급
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => approveMissionCompletion(rec.id)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-bold min-h-[40px]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> 승인 및 포인트 지급
                  </button>
                  <button
                    type="button"
                    onClick={() => rejectMissionCompletion(rec.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 min-h-[40px]"
                  >
                    <XCircle className="w-3.5 h-3.5" /> 다시 확인 요청
                  </button>
                </div>
              </div>
              {rec.note && <p className="text-xs text-slate-700">아이 메모: {rec.note}</p>}
              {(photosByRec[rec.id]?.length ?? 0) > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {photosByRec[rec.id].map((img) => (
                    <img key={img.id} src={img.dataUrl} alt={img.fileName} className="rounded-xl border border-slate-200 aspect-[4/3] object-cover" />
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </section>

      {/* Pending Wishes */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#1E293B]">신규 소원 등록 승인 대기 ({pendingWishes.length})</h2>
        {pendingWishes.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">승인 대기 중인 새 소원이 없습니다.</p>
        ) : (
          pendingWishes.map((w) => (
            <div key={w.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1E293B]">{w.icon} {w.title}</p>
                <p className="text-xs text-slate-500 font-num">{w.requiredGp.toLocaleString()} GP · {w.reason}</p>
              </div>
              <button
                type="button"
                onClick={() => approveWish(w.id)}
                className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold min-h-[40px]"
              >
                소원 약속 승인
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Parent Rewards Management (/parent/rewards)                             */
/* -------------------------------------------------------------------------- */
export const ParentRewardsPage: React.FC = () => {
  const { state, activeChild, approveRewardRequest, markRewardDelivered, rejectRewardRequest } = useApp();
  const [notice, setNotice] = useState<string | null>(null);

  const requests = state.reward_requests.filter((r) => r.childId === activeChild.id);

  const handleApprove = (id: string) => {
    const res = approveRewardRequest(id, '약속한 보상을 멋지게 달성했어요!');
    setNotice(res.ok ? '보상 교환을 승인하고 GP를 차감했습니다. (XP와 성장 레벨은 유지됩니다)' : res.error || '오류');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">학부모 보상 관리</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          아이가 신청한 소원 보상 교환을 승인하면 GP만 차감되며 중복 승인이 자동 방지됩니다. 실제 보상을 전달한 뒤 지급 완료 처리하세요.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">{notice}</div>
      )}

      <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
          <span>현재 {activeChild.nickname} 보유 포인트</span>
          <span className="font-num font-bold text-base text-[#8B5CF6]">{activeChild.gp.toLocaleString()} GP</span>
        </div>

        {requests.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">보상 교환 신청 내역이 없습니다.</p>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1E293B]">{r.wishTitle}</p>
                <p className="text-xs text-slate-500 font-num">
                  신청일 {r.requestedAt} · 차감 예정 {r.gpCost.toLocaleString()} GP · 상태:{' '}
                  <strong>
                    {r.status === 'pending'
                      ? '승인 대기'
                      : r.status === 'approved'
                      ? '승인 완료 (보상 지급 예정)'
                      : r.status === 'delivered'
                      ? '보상 지급 완료'
                      : '보류'}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {r.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleApprove(r.id)}
                      className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold min-h-[40px]"
                    >
                      교환 승인 (GP 차감)
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectRewardRequest(r.id, '다음에 다시 신청해 보자')}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 min-h-[40px]"
                    >
                      보류
                    </button>
                  </>
                )}
                {r.status === 'approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      markRewardDelivered(r.id);
                      setNotice('실제 보상 지급 완료 기록을 남겼습니다!');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-bold min-h-[40px]"
                  >
                    보상 지급 완료 처리
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. AI Parent Coaching (/parent/coaching)                                   */
/* -------------------------------------------------------------------------- */
interface CoachingResult {
  wellDone: string;
  consistentArea: string;
  highInterestArea: string;
  growthVsLastWeek: string;
  needsAttention: string;
  workloadAdvice: string;
  praiseSentences: string[];
  conversationQuestions: string[];
  artsSubjectBridge: string;
  recommendedNextWeekMissions: Array<{
    dayOfWeek: DayOfWeek;
    title: string;
    category: MissionCategory;
    targetMinutes: number;
    points: number;
    reason: string;
  }>;
}

export const ParentCoachingPage: React.FC = () => {
  const { state, activeChild, addMultipleMissionTemplates } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [report, setReport] = useState<CoachingResult | null>(null);
  const [showBasicSummary, setShowBasicSummary] = useState(false);
  const [applied, setApplied] = useState(false);

  const childLogs = state.activity_logs.filter((l) => l.childId === activeChild.id);
  const childWritings = state.writing_records.filter((w) => w.childId === activeChild.id);
  const childPractices = state.practice_records.filter((p) => p.childId === activeChild.id);
  const totalMinutes = childLogs.reduce((s, l) => s + (l.minutes || 0), 0);
  const categoryCounts = childLogs.reduce<Record<string, number>>((acc, l) => {
    acc[l.category] = (acc[l.category] ?? 0) + 1;
    return acc;
  }, {});
  const topCategoryEntry = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
  const topCategoryLabel = topCategoryEntry
    ? CATEGORY_META[topCategoryEntry[0] as MissionCategory]?.label ?? topCategoryEntry[0]
    : null;

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setApplied(false);

    const res = await callGeminiApi<CoachingResult>('parent_coaching', {
      child: {
        nickname: activeChild.nickname,
        grade: activeChild.grade,
        dream: activeChild.dream,
        gp: activeChild.gp,
        xp: activeChild.xp,
        streakDays: activeChild.streakDays,
        arts: activeChild.selectedArts.map((a) => a.name),
      },
      totalRecordedLogs: childLogs.length,
      recentLogs: childLogs.slice(0, 30).map((l) => ({
        date: l.date,
        category: l.category,
        title: l.title,
        minutes: l.minutes,
      })),
      writingCount: childWritings.length,
      practiceCount: childPractices.length,
    });

    if (res.ok && res.data) {
      setReport(res.data);
    } else {
      setError({
        code: res.code,
        message: res.error || 'AI 학부모 코칭 분석을 불러오지 못했습니다. 실제 기록 기본 요약은 바로 확인하실 수 있습니다.',
      });
      setShowBasicSummary(true);
    }
    setLoading(false);
  };

  const handleApproveRecommendedMissions = () => {
    if (!report?.recommendedNextWeekMissions?.length) return;
    addMultipleMissionTemplates(
      report.recommendedNextWeekMissions.map((m, idx) => ({
        title: m.title,
        category: m.category || 'other',
        description: `AI 학부모 코칭 추천: ${m.reason}`,
        targetMinutes: Number(m.targetMinutes) || 15,
        targetAmount: '1회',
        dayOfWeek: DAY_ORDER.includes(m.dayOfWeek) ? m.dayOfWeek : 'mon',
        points: Number(m.points) || 20,
        repeating: true,
        icon: '✨',
        allowPhoto: true,
        useTimer: true,
        requireTimer: false,
        requireParentApproval: false,
        required: true,
        active: true,
        order: 60 + idx,
      }))
    );
    setApplied(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#8B5CF6]">실제 저장된 활동 기록 기반 분석 ({childLogs.length}건)</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">AI 학부모 코칭</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            자녀의 실제 성장기록을 분석해 효과적인 칭찬 문장, 대화 질문, 학습량 조절 방법과 다음 주 추천 미션을 제안합니다.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowBasicSummary((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 min-h-[44px] whitespace-nowrap"
          >
            {showBasicSummary ? '기본 요약 닫기' : '실제 기록 기본 요약 보기'}
          </button>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 disabled:opacity-50 min-h-[44px] whitespace-nowrap"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            실제 기록으로 AI 코칭 받기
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

      {showBasicSummary && (
        <section className="rounded-3xl bg-white border border-emerald-200 p-6 space-y-4">
          <div>
            <p className="text-[11px] font-semibold text-emerald-700">실제 기록 기반 기본 요약 (프로그램 계산 · AI 생성 아님)</p>
            <h2 className="text-base font-bold text-[#1E293B] mt-0.5">'{activeChild.nickname}' 누적 성장 기록 현황</h2>
          </div>

          {childLogs.length === 0 ? (
            <p className="text-xs text-slate-600">
              아직 저장된 활동 기록이 없습니다. 오늘의 미션이나 기본 학습 연구소 활동을 완료하면 실제 기록을 바탕으로 현황이 집계됩니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <p className="text-slate-500">누적 완료 활동</p>
                <p className="text-lg font-bold font-num text-[#1E293B] mt-1">{childLogs.length}건</p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <p className="text-slate-500">총 활동 시간</p>
                <p className="text-lg font-bold font-num text-[#1E293B] mt-1">{totalMinutes}분</p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <p className="text-slate-500">가장 많이 실천한 분야</p>
                <p className="text-sm font-bold text-[#5B21B6] mt-1">
                  {topCategoryLabel} ({topCategoryEntry?.[1]}회)
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-3.5">
                <p className="text-slate-500">글쓰기 · 예체능 기록</p>
                <p className="text-sm font-bold font-num text-[#1E293B] mt-1">
                  글 {childWritings.length}편 · 연습 {childPractices.length}회
                </p>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 text-xs text-emerald-950 space-y-1">
            <p className="font-bold">학부모 대화 참고 질문 (기본 제공)</p>
            <p>• 오늘 실천한 활동 중에서 가장 집중이 잘 되었던 순간은 언제였어?</p>
            <p>• 다음 주에는 어떤 미션의 시간을 조금 줄이거나 늘려 보고 싶어?</p>
          </div>
        </section>
      )}

      {!report && !loading && !showBasicSummary && (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-[#8B5CF6] mx-auto" />
          <p className="text-base font-bold text-[#1E293B]">'{activeChild.nickname}'의 실제 성장 기록을 분석할 준비가 되었습니다</p>
          <p className="text-xs text-slate-500">활동 기록이 없을 경우 성과를 임의로 만들어내지 않고 사실 그대로 안내합니다.</p>
        </div>
      )}

      {report && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              ['이번 주 잘한 점', report.wellDone],
              ['꾸준히 실천한 분야', report.consistentArea],
              ['관심이 높은 분야', report.highInterestArea],
              ['지난주보다 성장한 활동', report.growthVsLastWeek],
              ['계획보다 부족했던 활동', report.needsAttention],
              ['학습량 조절 방법', report.workloadAdvice],
              ['예체능 · 교과목 연계 학습', report.artsSubjectBridge],
            ].map(([title, content]) => (
              <div key={title} className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="font-bold text-sm text-[#1E293B]">{title}</p>
                <p className="text-slate-600 mt-1.5 leading-relaxed">{content}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-[#EDE9FE]/50 border border-violet-200 p-5 space-y-2 text-xs text-[#4C1D95]">
              <p className="text-sm font-bold">효과적인 칭찬 문장</p>
              {report.praiseSentences?.map((s, i) => <p key={i}>• "{s}"</p>)}
            </div>
            <div className="rounded-3xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-2 text-xs text-emerald-950">
              <p className="text-sm font-bold">자녀와 대화할 질문</p>
              {report.conversationQuestions?.map((q, i) => <p key={i}>• {q}</p>)}
            </div>
          </div>

          {report.recommendedNextWeekMissions?.length > 0 && (
            <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1E293B]">다음 주 AI 추천 미션</h2>
                  <p className="text-xs text-slate-500">부모님이 확인하고 승인한 경우에만 주간 미션에 추가됩니다.</p>
                </div>
                <button
                  type="button"
                  disabled={applied}
                  onClick={handleApproveRecommendedMissions}
                  className="px-4 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-bold disabled:opacity-50 min-h-[40px]"
                >
                  {applied ? '승인 및 적용 완료!' : '부모님 승인 후 주간 미션에 추가'}
                </button>
              </div>

              <div className="space-y-2">
                {report.recommendedNextWeekMissions.map((m, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#8B5CF6]">{DAY_LABELS[m.dayOfWeek] ?? m.dayOfWeek}</span> ·{' '}
                      <strong className="text-[#1E293B]">{m.title}</strong> ({m.targetMinutes}분 · +{m.points} GP)
                      <p className="text-slate-500 mt-0.5">{m.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
