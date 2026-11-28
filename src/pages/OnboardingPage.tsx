import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SsuksukAvatar } from '../components/SsuksukCharacter';
import { useApp } from '../context/AppContext';
import {
  ARTS_CATALOG,
  ARTS_CHECKLISTS,
  DREAM_OPTIONS,
  GRADES,
  GROWTH_GOAL_OPTIONS,
  HABIT_OPTIONS,
  SUBJECT_OPTIONS,
} from '../data/catalogs';
import { DAY_ORDER, DAY_SHORT_LABELS } from '../lib/dateKst';
import { callGeminiApi, getAiErrorLabel, type AiErrorCode } from '../lib/geminiClient';
import type { ArtsConfig, DayOfWeek, MissionCategory, SubjectConfig, WeeklyMissionTemplate } from '../types/growth';

interface AiOnboardingPlan {
  coreGoals: string[];
  subjectPlan: string;
  artsPlan: string;
  habitPlan: string;
  dailyEstimatedMinutes: number;
  weeklyEstimatedMinutes: number;
  restDay: string;
  childMessage: string;
  parentGuide: string;
  weeklyMissions: Array<{
    dayOfWeek: DayOfWeek;
    title: string;
    category: MissionCategory;
    description: string;
    targetMinutes: number;
    targetAmount: string;
    points: number;
    required: boolean;
    reason?: string;
  }>;
}

const STEP_TITLES = [
  '아이 기본 정보',
  '성장 목표 선택',
  '교과목 설정',
  '예체능 설정',
  '생활습관 설정',
  '부모님과 소원 약속',
  'AI 성장계획 생성',
];

export const OnboardingPage: React.FC = () => {
  const { saveOnboardingResult, aiHealth } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  // STEP 1
  const [nickname, setNickname] = useState('');
  const [grade, setGrade] = useState('초등학교 5학년');
  const [interestsText, setInterestsText] = useState('독서, 노래, 만들기');
  const [favoriteText, setFavoriteText] = useState('음악 듣기, 이야기 만들기');
  const [dream, setDream] = useState('뮤지컬 배우');
  const [customDream, setCustomDream] = useState('');
  const [dailyMinutes, setDailyMinutes] = useState(60);

  // STEP 2
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['학교 공부 잘하기', '독서 습관 만들기', '자기주도 학습']);
  const [customGoalInput, setCustomGoalInput] = useState('');

  // STEP 3
  const [subjects, setSubjects] = useState<SubjectConfig[]>([
    { id: 's_kor', name: '국어', level: '보통', targetMinutes: 15, targetAmount: '독해 2쪽', days: ['mon', 'wed', 'fri'], points: 20 },
    { id: 's_eng', name: '영어', level: '보통', targetMinutes: 15, targetAmount: '단어 10개', days: ['mon', 'tue', 'thu', 'fri'], points: 20 },
    { id: 's_math', name: '수학', level: '보통', targetMinutes: 20, targetAmount: '문제집 2쪽', days: ['mon', 'tue', 'wed', 'thu', 'fri'], points: 30 },
  ]);
  const [customSubjectName, setCustomSubjectName] = useState('');

  // STEP 4
  const [arts, setArts] = useState<ArtsConfig[]>([]);
  const [customArtName, setCustomArtName] = useState('');

  // STEP 5
  const [habits, setHabits] = useState<string[]>(['학교 준비물 챙기기', '독서', '책상 정리']);
  const [customHabit, setCustomHabit] = useState('');

  // STEP 6
  const [wishTitle, setWishTitle] = useState('가족과 영화관 가기');
  const [wishIcon, setWishIcon] = useState('🎬');
  const [wishReason, setWishReason] = useState('매일 약속한 미션을 꾸준히 지켜 가족과 즐거운 시간을 보내고 싶어요!');
  const [wishGp, setWishGp] = useState(1500);
  const [wishPeriod, setWishPeriod] = useState('1개월');
  const [wishParentApproved, setWishParentApproved] = useState(true);

  // STEP 7
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<{ code?: string; message: string } | null>(null);
  const [aiPlan, setAiPlan] = useState<AiOnboardingPlan | null>(null);
  const [editableMissions, setEditableMissions] = useState<AiOnboardingPlan['weeklyMissions']>([]);
  const [parentPlanApproved, setParentPlanApproved] = useState(false);

  const resolvedDream = dream === '__custom__' ? customDream.trim() || '아직 정하지 않음' : dream;

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const toggleSubject = (name: string) => {
    setSubjects((prev) => {
      if (prev.some((s) => s.name === name)) {
        return prev.filter((s) => s.name !== name);
      }
      return [
        ...prev,
        {
          id: `sub_${Date.now()}_${name}`,
          name,
          level: '보통',
          targetMinutes: 15,
          targetAmount: '1세트',
          days: ['mon', 'wed', 'fri'],
          points: name === '수학' ? 30 : 20,
        },
      ];
    });
  };

  const toggleArtItem = (category: ArtsConfig['category'], name: string) => {
    setArts((prev) => {
      if (prev.some((a) => a.name === name)) {
        return prev.filter((a) => a.name !== name);
      }
      return [
        ...prev,
        {
          id: `art_${Date.now()}_${name}`,
          category,
          name,
          targetMinutes: 20,
          practiceItems: ARTS_CHECKLISTS[name] ?? ['기본기 연습', '집중 연습', '자기평가'],
          days: ['mon', 'wed', 'fri'],
          weeklyGoal: `${name} 주 3회 즐겁게 연습하기`,
          monthlyGoal: `${name} 자신감 한 단계 높이기`,
          points: 30,
        },
      ];
    });
  };

  const buildLocalDraftMissions = (): AiOnboardingPlan['weeklyMissions'] => {
    const draft: AiOnboardingPlan['weeklyMissions'] = [];
    subjects.forEach((s) => {
      const cat: MissionCategory = s.name === '국어' ? 'korean' : s.name === '영어' ? 'english' : s.name === '수학' ? 'math' : 'other';
      s.days.forEach((d) => {
        draft.push({
          dayOfWeek: d,
          title: `${s.name} ${s.targetAmount}`,
          category: cat,
          description: `${s.level} 수준 목표 실천`,
          targetMinutes: s.targetMinutes,
          targetAmount: s.targetAmount,
          points: s.points,
          required: d !== 'sun',
        });
      });
    });
    arts.forEach((a) => {
      a.days.forEach((d) => {
        draft.push({
          dayOfWeek: d,
          title: `${a.name} 연습`,
          category: 'arts',
          description: a.weeklyGoal,
          targetMinutes: a.targetMinutes,
          targetAmount: '1세트',
          points: a.points,
          required: d !== 'sun',
        });
      });
    });
    habits.slice(0, 2).forEach((h, idx) => {
      const days: DayOfWeek[] = idx === 0 ? ['mon', 'tue', 'wed', 'thu', 'fri'] : ['sat', 'sun'];
      days.forEach((d) => {
        draft.push({
          dayOfWeek: d,
          title: h,
          category: 'habit',
          description: '매일 스스로 실천하는 생활습관',
          targetMinutes: 10,
          targetAmount: '1회',
          points: 10,
          required: d !== 'sun',
        });
      });
    });
    return draft;
  };

  const handleGenerateAiPlan = async () => {
    setAiLoading(true);
    setAiError(null);
    const res = await callGeminiApi<AiOnboardingPlan>('onboarding_plan', {
      nickname: nickname.trim() || '우리 아이',
      grade,
      interests: interestsText,
      favoriteActivities: favoriteText,
      dream: resolvedDream,
      dailyAvailableMinutes: dailyMinutes,
      goals: selectedGoals,
      subjects,
      arts,
      habits,
      wish: { title: wishTitle, requiredGp: wishGp, period: wishPeriod },
    });

    if (res.ok && res.data) {
      setAiPlan(res.data);
      const missions = Array.isArray(res.data.weeklyMissions) ? res.data.weeklyMissions : [];
      setEditableMissions(missions.length > 0 ? missions : buildLocalDraftMissions());
    } else {
      setAiError({
        code: res.code,
        message: res.error || 'AI 성장계획 생성 중 오류가 발생했습니다.',
      });
      if (editableMissions.length === 0) {
        setEditableMissions(buildLocalDraftMissions());
      }
    }
    setAiLoading(false);
  };

  const handleCompleteSave = () => {
    const finalMissions: Array<Omit<WeeklyMissionTemplate, 'id' | 'childId'>> = (
      editableMissions.length > 0 ? editableMissions : buildLocalDraftMissions()
    ).map((m, idx) => ({
      title: m.title,
      category: m.category || 'other',
      description: m.description || '',
      targetMinutes: Number(m.targetMinutes) || 15,
      targetAmount: m.targetAmount || '1회',
      dayOfWeek: DAY_ORDER.includes(m.dayOfWeek) ? m.dayOfWeek : 'mon',
      points: Number(m.points) || 20,
      repeating: true,
      icon: m.category === 'arts' ? '🎭' : m.category === 'habit' ? '🌱' : '📖',
      allowPhoto: true,
      useTimer: true,
      requireTimer: false,
      requireParentApproval: false,
      required: m.required ?? true,
      active: true,
      order: idx + 1,
    }));

    saveOnboardingResult(
      {
        nickname: nickname.trim() || '새싹이',
        grade,
        interests: interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        favoriteActivities: favoriteText.split(',').map((s) => s.trim()).filter(Boolean),
        dream: resolvedDream,
        dreamReason: `${resolvedDream}의 꿈을 매일 조금씩 키워가고 싶어요.`,
        dreamSkills: selectedGoals.slice(0, 4),
        yearlyGoal: selectedGoals[0] || '매일 스스로 성장하기',
        monthlyGoal: aiPlan?.subjectPlan?.slice(0, 60) || '이번 달 꾸준히 미션 실천하기',
        weeklyGoal: '월요일부터 토요일까지 나만의 성장 미션 즐겁게 실천하기',
        dailyAvailableMinutes: dailyMinutes,
        selectedSubjects: subjects,
        selectedArts: arts,
        selectedHabits: habits,
      },
      selectedGoals,
      wishTitle.trim()
        ? {
            title: wishTitle.trim(),
            icon: wishIcon || '🌟',
            reason: wishReason.trim() || '열심히 모은 포인트로 이루고 싶은 소원이에요.',
            requiredGp: Math.max(100, Number(wishGp) || 1000),
            targetPeriod: wishPeriod || '1개월',
            parentApproved: wishParentApproved,
          }
        : null,
      finalMissions
    );

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header & Progress */}
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#8B5CF6]">
            <ArrowLeft className="w-4 h-4" />
            홈으로
          </Link>
          <span className="text-xs font-semibold text-[#8B5CF6] font-num">
            STEP {step} / 7 · {STEP_TITLES[step - 1]}
          </span>
        </div>

        {/* Step Progress Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <SsuksukAvatar stage={Math.min(5, Math.ceil(step / 1.5)) as 1 | 2 | 3 | 4 | 5} size={40} />
              <div>
                <h1 className="text-base sm:text-lg font-bold text-[#1E293B]">
                  {step}. {STEP_TITLES[step - 1]}
                </h1>
                <p className="text-xs text-slate-500">아이와 부모님이 함께 설정하는 맞춤형 성장 연구소</p>
              </div>
            </div>
            <span className="text-sm font-bold font-num text-[#8B5CF6]">{Math.round((step / 7) * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#8B5CF6] rounded-full transition-all duration-300"
              style={{ width: `${(step / 7) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">아이 이름 또는 별명 (실명 대신 별명 권장)</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="예: 별이, 꿈나무, 민수"
                  maxLength={20}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/30 focus:border-[#8B5CF6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">현재 학년</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/30"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">하루 활용 가능 시간 (분)</label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    step={5}
                    value={dailyMinutes}
                    onChange={(e) => setDailyMinutes(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-num"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">장래 희망</label>
                <div className="flex flex-wrap gap-2">
                  {DREAM_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDream(opt)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                        dream === opt
                          ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setDream('__custom__')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                      dream === '__custom__'
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    직접 입력
                  </button>
                </div>
                {dream === '__custom__' && (
                  <input
                    type="text"
                    value={customDream}
                    onChange={(e) => setCustomDream(e.target.value)}
                    placeholder="장래 희망을 직접 입력해 주세요"
                    className="mt-2.5 w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">관심사 (쉼표로 구분)</label>
                  <input
                    type="text"
                    value={interestsText}
                    onChange={(e) => setInterestsText(e.target.value)}
                    placeholder="예: 노래, 과학실험, 동물"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">좋아하는 활동</label>
                  <input
                    type="text"
                    value={favoriteText}
                    onChange={(e) => setFavoriteText(e.target.value)}
                    placeholder="예: 그림 그리기, 축구, 책 읽기"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">아이와 함께 이루고 싶은 성장 목표를 여러 개 선택할 수 있습니다.</p>
              <div className="flex flex-wrap gap-2">
                {GROWTH_GOAL_OPTIONS.map((g) => {
                  const active = selectedGoals.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[40px] ${
                        active
                          ? 'bg-[#EDE9FE] text-[#6D28D9] border-violet-300'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {g}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customGoalInput}
                  onChange={(e) => setCustomGoalInput(e.target.value)}
                  placeholder="목표 직접 입력..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const t = customGoalInput.trim();
                    if (t && !selectedGoals.includes(t)) {
                      setSelectedGoals((prev) => [...prev, t]);
                      setCustomGoalInput('');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
                >
                  목표 추가
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">실천할 교과목을 선택하고 과목별 수준, 목표시간, 포인트를 조정하세요.</p>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_OPTIONS.map((name) => {
                  const active = subjects.some((s) => s.name === name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleSubject(name)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[40px] ${
                        active
                          ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSubjectName}
                  onChange={(e) => setCustomSubjectName(e.target.value)}
                  placeholder="기타 과목 직접 입력 (예: 논술, 제2외국어)"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const t = customSubjectName.trim();
                    if (t && !subjects.some((s) => s.name === t)) {
                      toggleSubject(t);
                      setCustomSubjectName('');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
                >
                  과목 추가
                </button>
              </div>

              <div className="space-y-3 pt-2">
                {subjects.map((sub) => (
                  <div key={sub.id} className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-[#F8FAFC]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#1E293B]">{sub.name}</span>
                      <select
                        value={sub.level}
                        onChange={(e) =>
                          setSubjects((prev) =>
                            prev.map((s) => (s.id === sub.id ? { ...s, level: e.target.value as SubjectConfig['level'] } : s))
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option value="기초">기초</option>
                        <option value="보통">보통</option>
                        <option value="심화">심화</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-500">목표시간(분)</label>
                        <input
                          type="number"
                          value={sub.targetMinutes}
                          onChange={(e) =>
                            setSubjects((prev) =>
                              prev.map((s) => (s.id === sub.id ? { ...s, targetMinutes: Number(e.target.value) } : s))
                            )
                          }
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-num bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">목표 분량</label>
                        <input
                          type="text"
                          value={sub.targetAmount}
                          onChange={(e) =>
                            setSubjects((prev) =>
                              prev.map((s) => (s.id === sub.id ? { ...s, targetAmount: e.target.value } : s))
                            )
                          }
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">포인트(GP)</label>
                        <input
                          type="number"
                          value={sub.points}
                          onChange={(e) =>
                            setSubjects((prev) =>
                              prev.map((s) => (s.id === sub.id ? { ...s, points: Number(e.target.value) } : s))
                            )
                          }
                          className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-num bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DAY_ORDER.map((d) => {
                        const on = sub.days.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              setSubjects((prev) =>
                                prev.map((s) =>
                                  s.id === sub.id
                                    ? { ...s, days: on ? s.days.filter((x) => x !== d) : [...s.days, d] }
                                    : s
                                )
                              )
                            }
                            className={`w-8 h-8 rounded-lg text-xs font-semibold ${
                              on ? 'bg-[#8B5CF6] text-white' : 'bg-white border border-slate-200 text-slate-600'
                            }`}
                          >
                            {DAY_SHORT_LABELS[d]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-slate-600">활동 중인 예체능 분야를 선택하세요. 예체능을 하지 않는 경우 건너뛸 수 있습니다.</p>
                <button
                  type="button"
                  onClick={() => {
                    setArts([]);
                    setStep(5);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#8B5CF6] whitespace-nowrap"
                >
                  건너뛰기 →
                </button>
              </div>

              {(Object.entries(ARTS_CATALOG) as Array<[ArtsConfig['category'], string[]]>).map(([cat, list]) => (
                <div key={cat} className="space-y-2">
                  <p className="text-xs font-bold text-slate-500">{cat} 분야</p>
                  <div className="flex flex-wrap gap-2">
                    {list.map((name) => {
                      const active = arts.some((a) => a.name === name);
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => toggleArtItem(cat, name)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border min-h-[36px] ${
                            active
                              ? 'bg-[#F472B6] text-white border-[#F472B6]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customArtName}
                  onChange={(e) => setCustomArtName(e.target.value)}
                  placeholder="기타 예체능/특기 직접 입력"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const t = customArtName.trim();
                    if (t && !arts.some((a) => a.name === t)) {
                      toggleArtItem('기타', t);
                      setCustomArtName('');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
                >
                  분야 추가
                </button>
              </div>

              {arts.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  {arts.map((art) => (
                    <div key={art.id} className="rounded-2xl border border-pink-100 bg-pink-50/40 p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#1E293B]">{art.name} ({art.category})</span>
                        <span className="text-xs font-num text-pink-600 font-semibold">{art.points} GP</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={art.weeklyGoal}
                          onChange={(e) =>
                            setArts((prev) => prev.map((a) => (a.id === art.id ? { ...a, weeklyGoal: e.target.value } : a)))
                          }
                          placeholder="주간 목표"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={art.monthlyGoal}
                          onChange={(e) =>
                            setArts((prev) => prev.map((a) => (a.id === art.id ? { ...a, monthlyGoal: e.target.value } : a)))
                          }
                          placeholder="월간 목표"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">매일 꾸준히 실천하고 싶은 생활습관을 선택하세요.</p>
              <div className="flex flex-wrap gap-2">
                {HABIT_OPTIONS.map((h) => {
                  const active = habits.includes(h);
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() =>
                        setHabits((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]))
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[40px] ${
                        active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      {h}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customHabit}
                  onChange={(e) => setCustomHabit(e.target.value)}
                  placeholder="생활습관 직접 입력..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const t = customHabit.trim();
                    if (t && !habits.includes(t)) {
                      setHabits((prev) => [...prev, t]);
                      setCustomHabit('');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap"
                >
                  습관 추가
                </button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">포인트를 모아 이루고 싶은 첫 번째 소원을 부모님과 함께 약속해 보세요.</p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">아이콘</label>
                  <input
                    type="text"
                    value={wishIcon}
                    onChange={(e) => setWishIcon(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-center text-lg"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">소원 이름</label>
                  <input
                    type="text"
                    value={wishTitle}
                    onChange={(e) => setWishTitle(e.target.value)}
                    placeholder="예: 뮤지컬 관람, 가족 보드게임"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">소원을 이루고 싶은 이유</label>
                <textarea
                  rows={2}
                  value={wishReason}
                  onChange={(e) => setWishReason(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">필요 포인트 (GP)</label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={wishGp}
                    onChange={(e) => setWishGp(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">희망 달성 기간</label>
                  <input
                    type="text"
                    value={wishPeriod}
                    onChange={(e) => setWishPeriod(e.target.value)}
                    placeholder="예: 1개월, 3주"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={wishParentApproved}
                  onChange={(e) => setWishParentApproved(e.target.checked)}
                  className="w-4 h-4 accent-[#8B5CF6]"
                />
                <span className="text-sm font-medium text-[#1E293B]">부모님이 이 소원과 필요 포인트를 함께 확인하고 승인했어요.</span>
              </label>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#1E293B]">맞춤형 주간 성장계획 구성</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {aiHealth.aiAvailable
                      ? '설정 정보를 바탕으로 AI 주간 성장계획을 생성하거나 기본 초안을 편집할 수 있습니다.'
                      : 'AI 미연결 상태에서도 직접 설정한 과목·예체능·생활습관 기반 기본 초안을 바로 구성하고 수정할 수 있습니다.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAiError(null);
                      setAiPlan(null);
                      setEditableMissions(buildLocalDraftMissions());
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 min-h-[44px]"
                  >
                    기본 초안 불러오기
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateAiPlan}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-violet-600 disabled:opacity-50 min-h-[44px]"
                  >
                    {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {aiPlan ? 'AI 성장계획 다시 생성' : 'AI 성장계획 생성하기'}
                  </button>
                </div>
              </div>

              {aiError && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">AI 기능 안내 · {getAiErrorLabel(aiError.code)}</p>
                    <p className="mt-0.5">{aiError.message}</p>
                    <p className="mt-1">아래에 선택하신 과목·예체능·습관 기준의 기본 초안 미션(프로그램 제공 · AI 생성 아님)을 준비했습니다.</p>
                  </div>
                </div>
              )}

              {aiPlan && (
                <div className="rounded-2xl bg-[#EDE9FE]/50 border border-violet-200 p-4 space-y-2.5 text-sm">
                  <p className="font-bold text-[#5B21B6]">쑥쑥이 응원 메시지: {aiPlan.childMessage}</p>
                  <p className="text-xs text-slate-700"><strong>교과 계획:</strong> {aiPlan.subjectPlan}</p>
                  {aiPlan.artsPlan && <p className="text-xs text-slate-700"><strong>예체능 계획:</strong> {aiPlan.artsPlan}</p>}
                  <p className="text-xs text-slate-700"><strong>생활습관:</strong> {aiPlan.habitPlan}</p>
                  <p className="text-xs text-slate-700"><strong>학부모 지도 팁:</strong> {aiPlan.parentGuide}</p>
                  <p className="text-xs text-slate-500 font-num">
                    하루 예상 {aiPlan.dailyEstimatedMinutes}분 · 주간 예상 {aiPlan.weeklyEstimatedMinutes}분 · 휴식일: {aiPlan.restDay}
                  </p>
                </div>
              )}

              {/* Editable mission list before saving */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#1E293B]">
                    {aiPlan ? 'AI 추천' : '기본 초안 (프로그램 제공 · AI 생성 아님)'} 주간 미션 확인 및 수정 ({editableMissions.length}개)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setEditableMissions((prev) => [
                        ...prev,
                        {
                          dayOfWeek: 'mon',
                          title: '새 성장 미션',
                          category: 'habit',
                          description: '',
                          targetMinutes: 15,
                          targetAmount: '1회',
                          points: 20,
                          required: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B5CF6] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> 미션 추가
                  </button>
                </div>

                {editableMissions.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center bg-[#F8FAFC] rounded-xl">
                    위 버튼을 눌러 AI 성장계획을 생성하거나, 바로 저장하면 선택한 과목과 습관으로 기본 주간 미션이 구성됩니다.
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {editableMissions.map((m, idx) => (
                      <div key={idx} className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                        <select
                          value={m.dayOfWeek}
                          onChange={(e) =>
                            setEditableMissions((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, dayOfWeek: e.target.value as DayOfWeek } : x))
                            )
                          }
                          className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        >
                          {DAY_ORDER.map((d) => (
                            <option key={d} value={d}>{DAY_SHORT_LABELS[d]}요일</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={m.title}
                          onChange={(e) =>
                            setEditableMissions((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                            )
                          }
                          className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                        <input
                          type="number"
                          value={m.targetMinutes}
                          onChange={(e) =>
                            setEditableMissions((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, targetMinutes: Number(e.target.value) } : x))
                            )
                          }
                          className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-num bg-white"
                        />
                        <span className="text-xs text-slate-500">분</span>
                        <input
                          type="number"
                          value={m.points}
                          onChange={(e) =>
                            setEditableMissions((prev) =>
                              prev.map((x, i) => (i === idx ? { ...x, points: Number(e.target.value) } : x))
                            )
                          }
                          className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-num bg-white"
                        />
                        <span className="text-xs text-slate-500">GP</span>
                        <button
                          type="button"
                          onClick={() => setEditableMissions((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="미션 삭제"
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={parentPlanApproved}
                  onChange={(e) => setParentPlanApproved(e.target.checked)}
                  className="w-4 h-4 accent-[#22C55E]"
                />
                <span className="text-sm font-semibold text-emerald-900">
                  부모님이 위 성장계획과 주간 미션을 최종 확인하고 승인합니다.
                </span>
              </label>
            </div>
          )}

          {/* Footer Navigation Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              이전 단계
            </button>

            {step < 7 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 6 && editableMissions.length === 0) {
                    setEditableMissions(buildLocalDraftMissions());
                  }
                  setStep((s) => Math.min(7, s + 1));
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-violet-600 min-h-[44px]"
              >
                저장 후 계속하기
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!parentPlanApproved}
                onClick={handleCompleteSave}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#22C55E] text-white text-sm font-bold hover:bg-green-600 disabled:opacity-40 min-h-[44px]"
              >
                <CheckCircle2 className="w-4 h-4" />
                승인 완료 · 연구소 시작하기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
