import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { pickRandomPraise, STICKER_CATALOG } from '../data/catalogs';
import { createDemoInitialState } from '../data/demoSeed';
import { compareWithToday, getDayOfWeekFromDate, getKstTodayString } from '../lib/dateKst';
import { getLevelInfo, playGentleChime } from '../lib/gamification';
import { checkApiHealth, type HealthStatus } from '../lib/geminiClient';
import { clearAllAttachmentsFromIdb, deleteAttachmentFromIdb } from '../lib/indexedDb';
import type {
  ActivityLog,
  AppSettings,
  AppState,
  ChildProfile,
  DailyMissionRecord,
  DayOfWeek,
  EmotionRecord,
  GrowthGoal,
  MissionAttachmentMeta,
  MissionCategory,
  PointPolicy,
  PointTransaction,
  PracticeRecord,
  QuizRecord,
  RewardRequest,
  SpeakingRecord,
  ThinkingRecord,
  TimerSession,
  WeeklyMissionTemplate,
  WishItem,
  WritingRecord,
} from '../types/growth';

const STORAGE_KEY = 'ai_growth_lab_state_v1';

export interface CelebrationEvent {
  id: string;
  kind: 'mission' | 'all_daily' | 'sticker' | 'levelup';
  title: string;
  subtitle: string;
  gpDelta?: number;
  stickerName?: string;
  newLevel?: number;
}

interface AppContextValue {
  state: AppState;
  todayKst: string;
  activeChild: ChildProfile;
  aiHealth: HealthStatus;
  celebration: CelebrationEvent | null;
  dismissCelebration: () => void;
  // Mode & Profile
  enterDemoMode: () => void;
  resetDemoData: () => Promise<void>;
  clearAllLocalData: () => Promise<void>;
  setGuardianMode: (enabled: boolean) => void;
  switchChild: (childId: string) => void;
  addChild: (profile: Omit<ChildProfile, 'id' | 'familyId' | 'gp' | 'xp' | 'streakDays' | 'createdAt'>) => string;
  updateChildProfile: (childId: string, patch: Partial<ChildProfile>) => void;
  saveOnboardingResult: (
    profile: Omit<ChildProfile, 'id' | 'familyId' | 'gp' | 'xp' | 'streakDays' | 'createdAt'>,
    goals: string[],
    wish: Omit<WishItem, 'id' | 'childId' | 'createdAt'> | null,
    missions: Array<Omit<WeeklyMissionTemplate, 'id' | 'childId'>>
  ) => void;
  // Goals
  toggleGoal: (goalId: string) => void;
  addGoal: (title: string) => void;
  deleteGoal: (goalId: string) => void;
  // Mission Templates (Mission Settings Lab)
  getMissionsForDate: (dateStr: string) => {
    isRestDay: boolean;
    templates: WeeklyMissionTemplate[];
    records: Record<string, DailyMissionRecord>;
  };
  addMissionTemplate: (tpl: Omit<WeeklyMissionTemplate, 'id' | 'childId'>) => void;
  addMultipleMissionTemplates: (tpls: Array<Omit<WeeklyMissionTemplate, 'id' | 'childId'>>) => void;
  updateMissionTemplate: (id: string, patch: Partial<WeeklyMissionTemplate>) => void;
  deleteMissionTemplate: (id: string) => void;
  reorderMissionTemplate: (dayOfWeek: DayOfWeek, missionId: string, direction: 'up' | 'down') => void;
  copyMissionToDays: (missionId: string, targetDays: DayOfWeek[]) => void;
  addSpecialDateMission: (dateStr: string, tpl: Omit<WeeklyMissionTemplate, 'id' | 'childId'>) => void;
  toggleRestDayOfWeek: (dayOfWeek: DayOfWeek) => void;
  toggleRestDateOverride: (dateStr: string) => void;
  saveLastWeekSnapshot: () => void;
  loadLastWeekSnapshot: () => boolean;
  // Daily Mission Execution
  completeMission: (dateStr: string, mission: WeeklyMissionTemplate, extra?: { note?: string; actualMinutes?: number }) => { ok: boolean; error?: string };
  cancelMissionCompletion: (dateStr: string, missionId: string) => void;
  updateMissionNote: (dateStr: string, mission: WeeklyMissionTemplate, note: string) => void;
  addMissionAttachment: (dateStr: string, mission: WeeklyMissionTemplate, meta: MissionAttachmentMeta) => void;
  removeMissionAttachment: (dateStr: string, missionId: string, attachmentId: string) => Promise<void>;
  // Parent Approvals & Rewards
  approveMissionCompletion: (recordId: string, note?: string) => void;
  rejectMissionCompletion: (recordId: string, note?: string) => void;
  addWish: (wish: Omit<WishItem, 'id' | 'childId' | 'createdAt'>) => void;
  approveWish: (wishId: string) => void;
  deleteWish: (wishId: string) => void;
  requestRewardExchange: (wishId: string) => { ok: boolean; error?: string };
  approveRewardRequest: (requestId: string, note?: string) => { ok: boolean; error?: string };
  markRewardDelivered: (requestId: string) => void;
  rejectRewardRequest: (requestId: string, note?: string) => void;
  giveParentSpecialPraise: (message: string, bonusGp: number) => void;
  // Timer
  startTimer: (opts: { title: string; category: MissionCategory; targetMinutes: number; missionId?: string }) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  finishTimer: (markMissionComplete?: boolean) => { actualMinutes: number };
  toggleTimerSound: () => void;
  // AI Labs Persistence & Rewards
  recordLabActivity: (opts: {
    category: MissionCategory;
    title: string;
    minutes: number;
    gp: number;
    source: ActivityLog['source'];
    uniqueKey?: string;
  }) => void;
  saveQuizRecords: (records: Array<Omit<QuizRecord, 'id' | 'childId' | 'createdAt'>>) => void;
  markQuizRetrySolved: (quizId: string) => void;
  saveWritingRecord: (rec: Omit<WritingRecord, 'id' | 'childId' | 'createdAt' | 'updatedAt'>, existingId?: string) => string;
  savePracticeRecord: (rec: Omit<PracticeRecord, 'id' | 'childId' | 'createdAt'>) => void;
  saveEmotionRecord: (rec: Omit<EmotionRecord, 'id' | 'childId' | 'createdAt'>) => void;
  toggleEmotionShare: (id: string) => void;
  saveThinkingRecord: (rec: Omit<ThinkingRecord, 'id' | 'childId' | 'createdAt'>) => void;
  saveSpeakingRecord: (rec: Omit<SpeakingRecord, 'id' | 'childId' | 'createdAt'>) => void;
  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
  updatePointPolicy: (patch: Partial<PointPolicy>) => void;
  pendingApprovalCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.child_profiles && parsed.child_profiles.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback to demo seed
  }
  return createDemoInitialState();
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [todayKst, setTodayKst] = useState<string>(() => getKstTodayString());
  const [aiHealth, setAiHealth] = useState<HealthStatus>({
    ok: true,
    aiConfigured: false,
    aiAvailable: false,
    statusCode: 'AI_NOT_CONFIGURED',
    message: '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
    model: 'gemini-4-hydrogen',
  });
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const timerDismissRef = useRef<number | null>(null);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota warning ignored gracefully
    }
  }, [state]);

  // Check KST midnight rollover every 30s
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = getKstTodayString();
      setTodayKst((prev) => (prev !== current ? current : prev));
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Check Gemini backend health on mount
  useEffect(() => {
    checkApiHealth().then(setAiHealth);
  }, []);

  const triggerCelebration = (ev: CelebrationEvent) => {
    if (state.app_settings.soundEnabled) {
      playGentleChime(ev.kind === 'levelup' ? 'levelup' : 'complete');
    }
    if (!state.app_settings.animationsEnabled) return;
    setCelebration(ev);
    if (timerDismissRef.current) window.clearTimeout(timerDismissRef.current);
    timerDismissRef.current = window.setTimeout(() => {
      setCelebration((cur) => (cur?.id === ev.id ? null : cur));
    }, 3600);
  };

  const activeChild = useMemo(() => {
    return state.child_profiles.find((c) => c.id === state.activeChildId) ?? state.child_profiles[0];
  }, [state.child_profiles, state.activeChildId]);

  const pendingApprovalCount = useMemo(() => {
    const childId = activeChild.id;
    const pendingMissions = Object.values(state.daily_missions).filter(
      (r) => r.childId === childId && r.status === 'pending_approval'
    ).length;
    const pendingWishes = state.wishes.filter((w) => w.childId === childId && !w.parentApproved).length;
    const pendingRewards = state.reward_requests.filter((r) => r.childId === childId && r.status === 'pending').length;
    return pendingMissions + pendingWishes + pendingRewards;
  }, [state.daily_missions, state.wishes, state.reward_requests, activeChild.id]);

  // Helper to evaluate newly unlocked stickers & return updated state + unlocked sticker name
  const evaluateStickers = (nextState: AppState, childId: string): { state: AppState; newlyUnlocked?: string } => {
    const child = nextState.child_profiles.find((c) => c.id === childId);
    if (!child) return { state: nextState };
    const existingSet = new Set(
      nextState.child_stickers.filter((s) => s.childId === childId).map((s) => s.stickerId)
    );
    const logs = nextState.activity_logs.filter((l) => l.childId === childId);
    const completedRecords = Object.values(nextState.daily_missions).filter(
      (r) => r.childId === childId && (r.status === 'completed' || r.status === 'approved')
    );

    const checks: Array<[string, boolean, string]> = [
      ['st_good_job', completedRecords.length >= 1, '첫 미션 완료 달성'],
      ['st_korean_dr', logs.filter((l) => l.category === 'korean').length >= 3, '국어 활동 3회 이상 달성'],
      ['st_english_champ', logs.filter((l) => l.category === 'english').length >= 3, '영어 활동 3회 이상 달성'],
      ['st_math_challenger', logs.filter((l) => l.category === 'math').length >= 3, '수학 활동 3회 이상 달성'],
      ['st_reading_king', logs.filter((l) => l.category === 'reading').length >= 3, '독서 활동 3회 이상 달성'],
      ['st_writing_dr', nextState.writing_records.filter((w) => w.childId === childId).length >= 1, '글쓰기 연구소 기록 완료'],
      ['st_speaking_king', nextState.speaking_records.filter((s) => s.childId === childId).length >= 1, '발표 연구소 연습 완료'],
      ['st_practice_king', logs.filter((l) => l.category === 'arts').length >= 3, '예체능 연습 3회 이상 달성'],
      ['st_musical_star', logs.filter((l) => l.category === 'arts' || l.category === 'dream').length >= 5, '꿈과 예체능 5회 이상 달성'],
      ['st_consistency', completedRecords.length >= 15, '누적 완료 미션 15회 달성'],
      ['st_habit_award', logs.filter((l) => l.category === 'habit').length >= 5, '생활습관 미션 5회 달성'],
      [
        'st_courage_retry',
        nextState.quiz_records.some((q) => q.childId === childId && q.retriedSolved) ||
          nextState.writing_records.some((w) => w.childId === childId && w.revisedContent && w.revisedContent !== w.originalContent),
        '오답 재도전 또는 글 고쳐쓰기 완료',
      ],
      ['st_growth_champ', child.xp >= 3000, '누적 3,000 XP 달성'],
      ['st_streak_3', child.streakDays >= 3, '3일 연속 도전 달성'],
      ['st_streak_7', child.streakDays >= 7, '7일 연속 도전 달성'],
      ['st_streak_30', child.streakDays >= 30, '30일 성장 도전 달성'],
      [
        'st_first_wish',
        nextState.reward_requests.some((r) => r.childId === childId && (r.status === 'approved' || r.status === 'delivered')),
        '첫 소원 보상 승인 달성',
      ],
    ];

    const additions: typeof nextState.child_stickers = [];
    let firstUnlockedName: string | undefined;

    for (const [stickerId, met, reason] of checks) {
      if (met && !existingSet.has(stickerId)) {
        additions.push({
          id: uid('cs'),
          childId,
          stickerId,
          earnedAt: todayKst,
          reason,
        });
        if (!firstUnlockedName) {
          firstUnlockedName = STICKER_CATALOG.find((s) => s.id === stickerId)?.name;
        }
      }
    }

    if (additions.length === 0) return { state: nextState };
    return {
      state: { ...nextState, child_stickers: [...additions, ...nextState.child_stickers] },
      newlyUnlocked: firstUnlockedName,
    };
  };

  const getMissionsForDate = (dateStr: string) => {
    const childId = activeChild.id;
    const dow = getDayOfWeekFromDate(dateStr);
    const planSettings = state.weekly_plan_settings[childId];
    const override = state.mission_date_overrides.find((o) => o.childId === childId && o.date === dateStr);
    const isRestDay =
      override?.isRestDay !== undefined
        ? override.isRestDay
        : Boolean(planSettings?.restDays.includes(dow));

    const baseTemplates = state.weekly_mission_templates
      .filter((t) => {
        if (t.childId !== childId || !t.active || t.dayOfWeek !== dow) return false;
        if (t.startDate && dateStr < t.startDate) return false;
        if (t.endDate && dateStr > t.endDate) return false;
        return true;
      })
      .sort((a, b) => a.order - b.order);

    const specialTemplates = (override?.specialMissions ?? []).filter((t) => t.active);
    const templates = isRestDay ? [] : [...baseTemplates, ...specialTemplates];

    const records: Record<string, DailyMissionRecord> = {};
    Object.values(state.daily_missions).forEach((rec) => {
      if (rec.childId === childId && rec.date === dateStr) {
        records[rec.missionId] = rec;
      }
    });

    // If past date has recorded missions whose templates were later deleted/edited, preserve historical snapshots!
    const dateComparison = compareWithToday(dateStr, todayKst);
    const mergedTemplates: WeeklyMissionTemplate[] = [...templates];
    if (dateComparison < 0) {
      Object.values(records).forEach((rec) => {
        if (!mergedTemplates.some((t) => t.id === rec.missionId)) {
          mergedTemplates.push({
            id: rec.missionId,
            childId,
            title: rec.titleSnapshot,
            category: rec.categorySnapshot,
            description: '기록 당시 완료된 미션입니다.',
            targetMinutes: rec.targetMinutesSnapshot,
            targetAmount: rec.targetAmountSnapshot,
            dayOfWeek: rec.dayOfWeek,
            points: rec.pointsSnapshot,
            repeating: false,
            icon: '⭐',
            allowPhoto: true,
            useTimer: false,
            requireTimer: false,
            requireParentApproval: rec.requireParentApprovalSnapshot,
            required: rec.requiredSnapshot,
            active: true,
            order: 999,
          });
        }
      });
    }

    return { isRestDay, templates: mergedTemplates, records };
  };

  const enterDemoMode = () => {
    setState((prev) => {
      if (prev.mode === 'demo' && prev.child_profiles.length > 0) return prev;
      return createDemoInitialState();
    });
  };

  const resetDemoData = async () => {
    await clearAllAttachmentsFromIdb();
    const fresh = createDemoInitialState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  };

  const clearAllLocalData = async () => {
    await clearAllAttachmentsFromIdb();
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createDemoInitialState();
    setState(fresh);
  };

  const setGuardianMode = (enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      app_settings: { ...prev.app_settings, guardianMode: enabled },
    }));
  };

  const switchChild = (childId: string) => {
    setState((prev) => ({ ...prev, activeChildId: childId }));
  };

  const addChild = (profile: Omit<ChildProfile, 'id' | 'familyId' | 'gp' | 'xp' | 'streakDays' | 'createdAt'>) => {
    const newId = uid('child');
    const newChild: ChildProfile = {
      ...profile,
      id: newId,
      familyId: state.families[0]?.id ?? 'family_local',
      gp: 0,
      xp: 0,
      streakDays: 0,
      createdAt: todayKst,
    };
    setState((prev) => ({
      ...prev,
      activeChildId: newId,
      child_profiles: [...prev.child_profiles, newChild],
      weekly_plan_settings: {
        ...prev.weekly_plan_settings,
        [newId]: { childId: newId, restDays: [] },
      },
    }));
    return newId;
  };

  const updateChildProfile = (childId: string, patch: Partial<ChildProfile>) => {
    setState((prev) => ({
      ...prev,
      child_profiles: prev.child_profiles.map((c) => (c.id === childId ? { ...c, ...patch } : c)),
    }));
  };

  const saveOnboardingResult = (
    profile: Omit<ChildProfile, 'id' | 'familyId' | 'gp' | 'xp' | 'streakDays' | 'createdAt'>,
    goals: string[],
    wish: Omit<WishItem, 'id' | 'childId' | 'createdAt'> | null,
    missions: Array<Omit<WeeklyMissionTemplate, 'id' | 'childId'>>
  ) => {
    const newId = uid('child');
    const newChild: ChildProfile = {
      ...profile,
      id: newId,
      familyId: state.families[0]?.id ?? 'family_local',
      gp: 0,
      xp: 0,
      streakDays: 0,
      createdAt: todayKst,
    };

    const newGoals: GrowthGoal[] = goals.map((title) => ({
      id: uid('gg'),
      childId: newId,
      title,
      active: true,
      createdAt: todayKst,
    }));

    const newMissions: WeeklyMissionTemplate[] = missions.map((m, idx) => ({
      ...m,
      id: uid(`m_${m.dayOfWeek}`),
      childId: newId,
      order: idx + 1,
    }));

    const newWishes: WishItem[] = wish
      ? [{ ...wish, id: uid('wish'), childId: newId, createdAt: todayKst }]
      : [];

    setState((prev) => ({
      ...prev,
      mode: prev.mode === 'demo' ? 'demo' : 'local',
      activeChildId: newId,
      child_profiles: [...prev.child_profiles, newChild],
      growth_goals: [...prev.growth_goals, ...newGoals],
      weekly_mission_templates: [...prev.weekly_mission_templates, ...newMissions],
      wishes: [...prev.wishes, ...newWishes],
      weekly_plan_settings: {
        ...prev.weekly_plan_settings,
        [newId]: { childId: newId, restDays: [] },
      },
    }));
  };

  const toggleGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      growth_goals: prev.growth_goals.map((g) => (g.id === goalId ? { ...g, active: !g.active } : g)),
    }));
  };

  const addGoal = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      growth_goals: [
        ...prev.growth_goals,
        { id: uid('gg'), childId: activeChild.id, title: trimmed, active: true, createdAt: todayKst },
      ],
    }));
  };

  const deleteGoal = (goalId: string) => {
    setState((prev) => ({
      ...prev,
      growth_goals: prev.growth_goals.filter((g) => g.id !== goalId),
    }));
  };

  const addMissionTemplate = (tpl: Omit<WeeklyMissionTemplate, 'id' | 'childId'>) => {
    const id = uid('tpl');
    setState((prev) => ({
      ...prev,
      weekly_mission_templates: [...prev.weekly_mission_templates, { ...tpl, id, childId: activeChild.id }],
    }));
  };

  const addMultipleMissionTemplates = (tpls: Array<Omit<WeeklyMissionTemplate, 'id' | 'childId'>>) => {
    const items = tpls.map((tpl) => ({ ...tpl, id: uid('tpl'), childId: activeChild.id }));
    setState((prev) => ({
      ...prev,
      weekly_mission_templates: [...prev.weekly_mission_templates, ...items],
    }));
  };

  const updateMissionTemplate = (id: string, patch: Partial<WeeklyMissionTemplate>) => {
    setState((prev) => ({
      ...prev,
      weekly_mission_templates: prev.weekly_mission_templates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const deleteMissionTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      weekly_mission_templates: prev.weekly_mission_templates.filter((t) => t.id !== id),
    }));
  };

  const reorderMissionTemplate = (dayOfWeek: DayOfWeek, missionId: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const childId = activeChild.id;
      const dayItems = prev.weekly_mission_templates
        .filter((t) => t.childId === childId && t.dayOfWeek === dayOfWeek)
        .sort((a, b) => a.order - b.order);
      const idx = dayItems.findIndex((t) => t.id === missionId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= dayItems.length) return prev;
      const reordered = [...dayItems];
      [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
      const orderMap = new Map(reordered.map((item, i) => [item.id, i + 1]));
      return {
        ...prev,
        weekly_mission_templates: prev.weekly_mission_templates.map((t) =>
          orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t
        ),
      };
    });
  };

  const copyMissionToDays = (missionId: string, targetDays: DayOfWeek[]) => {
    setState((prev) => {
      const src = prev.weekly_mission_templates.find((t) => t.id === missionId);
      if (!src) return prev;
      const copies: WeeklyMissionTemplate[] = targetDays
        .filter((d) => d !== src.dayOfWeek)
        .map((day) => {
          const count = prev.weekly_mission_templates.filter(
            (t) => t.childId === src.childId && t.dayOfWeek === day
          ).length;
          return {
            ...src,
            id: uid('tpl_copy'),
            dayOfWeek: day,
            order: count + 1,
          };
        });
      return {
        ...prev,
        weekly_mission_templates: [...prev.weekly_mission_templates, ...copies],
      };
    });
  };

  const addSpecialDateMission = (dateStr: string, tpl: Omit<WeeklyMissionTemplate, 'id' | 'childId'>) => {
    const childId = activeChild.id;
    const newMission: WeeklyMissionTemplate = { ...tpl, id: uid('special'), childId };
    setState((prev) => {
      const existing = prev.mission_date_overrides.find((o) => o.childId === childId && o.date === dateStr);
      if (existing) {
        return {
          ...prev,
          mission_date_overrides: prev.mission_date_overrides.map((o) =>
            o.id === existing.id
              ? { ...o, specialMissions: [...(o.specialMissions ?? []), newMission] }
              : o
          ),
        };
      }
      return {
        ...prev,
        mission_date_overrides: [
          ...prev.mission_date_overrides,
          { id: uid('ov'), childId, date: dateStr, specialMissions: [newMission] },
        ],
      };
    });
  };

  const toggleRestDayOfWeek = (dayOfWeek: DayOfWeek) => {
    const childId = activeChild.id;
    setState((prev) => {
      const cur = prev.weekly_plan_settings[childId] ?? { childId, restDays: [] };
      const exists = cur.restDays.includes(dayOfWeek);
      const restDays = exists ? cur.restDays.filter((d) => d !== dayOfWeek) : [...cur.restDays, dayOfWeek];
      return {
        ...prev,
        weekly_plan_settings: {
          ...prev.weekly_plan_settings,
          [childId]: { ...cur, restDays },
        },
      };
    });
  };

  const toggleRestDateOverride = (dateStr: string) => {
    const childId = activeChild.id;
    setState((prev) => {
      const existing = prev.mission_date_overrides.find((o) => o.childId === childId && o.date === dateStr);
      if (existing) {
        return {
          ...prev,
          mission_date_overrides: prev.mission_date_overrides.map((o) =>
            o.id === existing.id ? { ...o, isRestDay: !o.isRestDay } : o
          ),
        };
      }
      return {
        ...prev,
        mission_date_overrides: [
          ...prev.mission_date_overrides,
          { id: uid('ov'), childId, date: dateStr, isRestDay: true },
        ],
      };
    });
  };

  const saveLastWeekSnapshot = () => {
    const childId = activeChild.id;
    setState((prev) => {
      const currentTemplates = prev.weekly_mission_templates.filter((t) => t.childId === childId);
      const cur = prev.weekly_plan_settings[childId] ?? { childId, restDays: [] };
      return {
        ...prev,
        weekly_plan_settings: {
          ...prev.weekly_plan_settings,
          [childId]: { ...cur, lastWeekSnapshot: currentTemplates },
        },
      };
    });
  };

  const loadLastWeekSnapshot = (): boolean => {
    const childId = activeChild.id;
    const snap = state.weekly_plan_settings[childId]?.lastWeekSnapshot;
    if (!snap || snap.length === 0) return false;
    setState((prev) => {
      const others = prev.weekly_mission_templates.filter((t) => t.childId !== childId);
      return {
        ...prev,
        weekly_mission_templates: [...others, ...snap.map((s) => ({ ...s, id: uid('tpl_lw') }))],
      };
    });
    return true;
  };

  const completeMission = (
    dateStr: string,
    mission: WeeklyMissionTemplate,
    extra?: { note?: string; actualMinutes?: number }
  ): { ok: boolean; error?: string } => {
    if (compareWithToday(dateStr, todayKst) > 0) {
      return { ok: false, error: '미래 날짜의 미션은 미리 완료하여 포인트를 받을 수 없습니다.' };
    }

    const childId = activeChild.id;
    const key = `${childId}:${dateStr}:${mission.id}`;
    const existing = state.daily_missions[key];

    if (existing && (existing.status === 'completed' || existing.status === 'approved' || existing.status === 'pending_approval')) {
      return { ok: false, error: '이미 완료 또는 승인 대기 중인 미션입니다.' };
    }

    if (mission.requireTimer && (!extra?.actualMinutes || extra.actualMinutes <= 0) && (!existing?.actualMinutes || existing.actualMinutes <= 0)) {
      return { ok: false, error: '이 미션은 부모님이 타이머 사용을 필수로 설정했습니다. 학습 타이머로 측정 후 완료해 주세요.' };
    }

    const praise = pickRandomPraise();
    const needsApproval = mission.requireParentApproval;
    const nowIso = new Date().toISOString();
    const actualMinutes = extra?.actualMinutes ?? existing?.actualMinutes ?? mission.targetMinutes;

    const record: DailyMissionRecord = {
      id: key,
      childId,
      date: dateStr,
      dayOfWeek: getDayOfWeekFromDate(dateStr),
      missionId: mission.id,
      titleSnapshot: mission.title,
      categorySnapshot: mission.category,
      targetMinutesSnapshot: mission.targetMinutes,
      targetAmountSnapshot: mission.targetAmount,
      pointsSnapshot: mission.points,
      requiredSnapshot: mission.required,
      requireParentApprovalSnapshot: needsApproval,
      status: needsApproval ? 'pending_approval' : 'completed',
      actualMinutes,
      note: extra?.note ?? existing?.note ?? '',
      attachmentIds: existing?.attachmentIds ?? [],
      completedAt: nowIso,
      praiseMessage: praise,
    };

    const prevLevel = getLevelInfo(activeChild.xp).level;
    let triggerEvent: CelebrationEvent | null = null;

    setState((prev) => {
      const txKey = `mission:${childId}:${dateStr}:${mission.id}`;
      // Idempotency check: net points already granted for this mission+date
      const netAwarded = prev.point_transactions
        .filter((t) => t.id.startsWith(txKey))
        .reduce((sum, t) => sum + t.gpDelta, 0);

      let nextState: AppState = {
        ...prev,
        daily_missions: { ...prev.daily_missions, [key]: record },
      };

      if (!needsApproval && netAwarded === 0) {
        let gpGain = mission.points;
        let xpGain = mission.points;
        const newTxs: PointTransaction[] = [
          {
            id: `${txKey}:${Date.now()}`,
            childId,
            date: dateStr,
            type: 'earn',
            gpDelta: mission.points,
            xpDelta: mission.points,
            reason: `${mission.title} 완료`,
            category: mission.category,
            createdAt: nowIso,
          },
        ];

        const newLog: ActivityLog = {
          id: uid('log'),
          childId,
          date: dateStr,
          category: mission.category,
          title: mission.title,
          minutes: actualMinutes,
          gpEarned: mission.points,
          xpEarned: mission.points,
          source: 'mission',
          createdAt: nowIso,
        };

        // Check Daily All-Required Bonus (only when there is >= 1 required mission and not already granted)
        const dow = getDayOfWeekFromDate(dateStr);
        const requiredTemplates = prev.weekly_mission_templates.filter(
          (t) => t.childId === childId && t.active && t.dayOfWeek === dow && t.required
        );
        const dailyBonusKey = `daily_bonus:${childId}:${dateStr}`;
        const bonusAlreadyGranted = prev.point_transactions.some((t) => t.id === dailyBonusKey);
        const allRequiredDone =
          requiredTemplates.length > 0 &&
          requiredTemplates.every((rt) => {
            const rec = nextState.daily_missions[`${childId}:${dateStr}:${rt.id}`];
            return rec && (rec.status === 'completed' || rec.status === 'approved');
          });

        if (allRequiredDone && !bonusAlreadyGranted) {
          const bonusGp = prev.app_settings.pointPolicy.dailyAllBonus;
          gpGain += bonusGp;
          xpGain += bonusGp;
          newTxs.push({
            id: dailyBonusKey,
            childId,
            date: dateStr,
            type: 'earn',
            gpDelta: bonusGp,
            xpDelta: bonusGp,
            reason: '일일 필수 미션 전체 완료 보너스',
            category: 'bonus',
            createdAt: nowIso,
          });
        }

        const updatedProfiles = prev.child_profiles.map((c) =>
          c.id === childId ? { ...c, gp: c.gp + gpGain, xp: c.xp + xpGain } : c
        );

        nextState = {
          ...nextState,
          child_profiles: updatedProfiles,
          point_transactions: [...newTxs, ...prev.point_transactions],
          activity_logs: [newLog, ...prev.activity_logs],
        };

        const evaluated = evaluateStickers(nextState, childId);
        nextState = evaluated.state;

        const updatedChild = nextState.child_profiles.find((c) => c.id === childId)!;
        const nextLevel = getLevelInfo(updatedChild.xp).level;

        if (nextLevel > prevLevel) {
          triggerEvent = {
            id: uid('cel'),
            kind: 'levelup',
            title: `LEVEL ${nextLevel} 달성!`,
            subtitle: `성장 나무가 한 단계 더 자랐어요! (+${gpGain} GP)`,
            gpDelta: gpGain,
            newLevel: nextLevel,
          };
        } else if (allRequiredDone && !bonusAlreadyGranted) {
          triggerEvent = {
            id: uid('cel'),
            kind: 'all_daily',
            title: '오늘의 필수 미션 모두 완료!',
            subtitle: `${praise} 일일 완료 보너스 +${prev.app_settings.pointPolicy.dailyAllBonus} GP 지급!`,
            gpDelta: gpGain,
          };
        } else if (evaluated.newlyUnlocked) {
          triggerEvent = {
            id: uid('cel'),
            kind: 'sticker',
            title: `칭찬 스티커 획득!`,
            subtitle: `'${evaluated.newlyUnlocked}' 스티커를 받았어요!`,
            gpDelta: gpGain,
            stickerName: evaluated.newlyUnlocked,
          };
        } else {
          triggerEvent = {
            id: uid('cel'),
            kind: 'mission',
            title: praise,
            subtitle: `${mission.title} 완료 · +${mission.points} GP · +${mission.points} XP`,
            gpDelta: mission.points,
          };
        }
      }

      return nextState;
    });

    if (triggerEvent) {
      triggerCelebration(triggerEvent);
    }

    return { ok: true };
  };

  const cancelMissionCompletion = (dateStr: string, missionId: string) => {
    const childId = activeChild.id;
    const key = `${childId}:${dateStr}:${missionId}`;
    setState((prev) => {
      const existing = prev.daily_missions[key];
      if (!existing) return prev;

      const txPrefix = `mission:${childId}:${dateStr}:${missionId}`;
      const netAwarded = prev.point_transactions
        .filter((t) => t.id.startsWith(txPrefix))
        .reduce((sum, t) => sum + t.gpDelta, 0);

      const updatedRecord: DailyMissionRecord = {
        ...existing,
        status: 'not_started',
        completedAt: undefined,
        approvedAt: undefined,
      };

      const nextTxs = [...prev.point_transactions];
      let nextProfiles = prev.child_profiles;

      if (netAwarded > 0) {
        nextTxs.unshift({
          id: `${txPrefix}:rev:${Date.now()}`,
          childId,
          date: dateStr,
          type: 'reversal',
          gpDelta: -netAwarded,
          xpDelta: -netAwarded,
          reason: `${existing.titleSnapshot} 완료 취소`,
          category: existing.categorySnapshot,
          createdAt: new Date().toISOString(),
        });
        nextProfiles = prev.child_profiles.map((c) =>
          c.id === childId
            ? { ...c, gp: Math.max(0, c.gp - netAwarded), xp: Math.max(0, c.xp - netAwarded) }
            : c
        );
      }

      return {
        ...prev,
        child_profiles: nextProfiles,
        point_transactions: nextTxs,
        daily_missions: { ...prev.daily_missions, [key]: updatedRecord },
      };
    });
  };

  const updateMissionNote = (dateStr: string, mission: WeeklyMissionTemplate, note: string) => {
    const childId = activeChild.id;
    const key = `${childId}:${dateStr}:${mission.id}`;
    setState((prev) => {
      const existing = prev.daily_missions[key];
      const rec: DailyMissionRecord = existing
        ? { ...existing, note }
        : {
            id: key,
            childId,
            date: dateStr,
            dayOfWeek: getDayOfWeekFromDate(dateStr),
            missionId: mission.id,
            titleSnapshot: mission.title,
            categorySnapshot: mission.category,
            targetMinutesSnapshot: mission.targetMinutes,
            targetAmountSnapshot: mission.targetAmount,
            pointsSnapshot: mission.points,
            requiredSnapshot: mission.required,
            requireParentApprovalSnapshot: mission.requireParentApproval,
            status: 'in_progress',
            actualMinutes: 0,
            note,
            attachmentIds: [],
          };
      return {
        ...prev,
        daily_missions: { ...prev.daily_missions, [key]: rec },
      };
    });
  };

  const addMissionAttachment = (dateStr: string, mission: WeeklyMissionTemplate, meta: MissionAttachmentMeta) => {
    const childId = activeChild.id;
    const key = `${childId}:${dateStr}:${mission.id}`;
    setState((prev) => {
      const existing = prev.daily_missions[key];
      const rec: DailyMissionRecord = existing
        ? { ...existing, attachmentIds: [...existing.attachmentIds, meta.id] }
        : {
            id: key,
            childId,
            date: dateStr,
            dayOfWeek: getDayOfWeekFromDate(dateStr),
            missionId: mission.id,
            titleSnapshot: mission.title,
            categorySnapshot: mission.category,
            targetMinutesSnapshot: mission.targetMinutes,
            targetAmountSnapshot: mission.targetAmount,
            pointsSnapshot: mission.points,
            requiredSnapshot: mission.required,
            requireParentApprovalSnapshot: mission.requireParentApproval,
            status: 'in_progress',
            actualMinutes: 0,
            note: '',
            attachmentIds: [meta.id],
          };
      return {
        ...prev,
        daily_missions: { ...prev.daily_missions, [key]: rec },
        mission_attachments: [meta, ...prev.mission_attachments],
      };
    });
  };

  const removeMissionAttachment = async (dateStr: string, missionId: string, attachmentId: string) => {
    await deleteAttachmentFromIdb(attachmentId);
    const childId = activeChild.id;
    const key = `${childId}:${dateStr}:${missionId}`;
    setState((prev) => {
      const existing = prev.daily_missions[key];
      if (!existing) return prev;
      return {
        ...prev,
        daily_missions: {
          ...prev.daily_missions,
          [key]: { ...existing, attachmentIds: existing.attachmentIds.filter((id) => id !== attachmentId) },
        },
        mission_attachments: prev.mission_attachments.filter((a) => a.id !== attachmentId),
      };
    });
  };

  const approveMissionCompletion = (recordId: string, note?: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const rec = prev.daily_missions[recordId];
      if (!rec || rec.status !== 'pending_approval') return prev;
      const txPrefix = `mission:${rec.childId}:${rec.date}:${rec.missionId}`;
      const netAwarded = prev.point_transactions
        .filter((t) => t.id.startsWith(txPrefix))
        .reduce((sum, t) => sum + t.gpDelta, 0);

      const updatedRec: DailyMissionRecord = {
        ...rec,
        status: 'approved',
        approvedAt: nowIso,
      };

      let nextState: AppState = {
        ...prev,
        daily_missions: { ...prev.daily_missions, [recordId]: updatedRec },
        parent_approvals: [
          {
            id: uid('pa'),
            childId: rec.childId,
            targetType: 'mission',
            targetId: recordId,
            date: rec.date,
            status: 'approved',
            createdAt: nowIso,
            decidedAt: nowIso,
            note,
          },
          ...prev.parent_approvals,
        ],
      };

      if (netAwarded === 0) {
        nextState = {
          ...nextState,
          child_profiles: prev.child_profiles.map((c) =>
            c.id === rec.childId
              ? { ...c, gp: c.gp + rec.pointsSnapshot, xp: c.xp + rec.pointsSnapshot }
              : c
          ),
          point_transactions: [
            {
              id: `${txPrefix}:${Date.now()}`,
              childId: rec.childId,
              date: rec.date,
              type: 'earn',
              gpDelta: rec.pointsSnapshot,
              xpDelta: rec.pointsSnapshot,
              reason: `${rec.titleSnapshot} (부모님 승인 완료)`,
              category: rec.categorySnapshot,
              createdAt: nowIso,
            },
            ...prev.point_transactions,
          ],
          activity_logs: [
            {
              id: uid('log'),
              childId: rec.childId,
              date: rec.date,
              category: rec.categorySnapshot,
              title: rec.titleSnapshot,
              minutes: rec.actualMinutes || rec.targetMinutesSnapshot,
              gpEarned: rec.pointsSnapshot,
              xpEarned: rec.pointsSnapshot,
              source: 'mission',
              createdAt: nowIso,
            },
            ...prev.activity_logs,
          ],
        };
      }

      return evaluateStickers(nextState, rec.childId).state;
    });
  };

  const rejectMissionCompletion = (recordId: string, note?: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const rec = prev.daily_missions[recordId];
      if (!rec) return prev;
      return {
        ...prev,
        daily_missions: {
          ...prev.daily_missions,
          [recordId]: { ...rec, status: 'in_progress' },
        },
        parent_approvals: [
          {
            id: uid('pa'),
            childId: rec.childId,
            targetType: 'mission',
            targetId: recordId,
            date: rec.date,
            status: 'rejected',
            createdAt: nowIso,
            decidedAt: nowIso,
            note,
          },
          ...prev.parent_approvals,
        ],
      };
    });
  };

  const addWish = (wish: Omit<WishItem, 'id' | 'childId' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      wishes: [
        { ...wish, id: uid('wish'), childId: activeChild.id, createdAt: todayKst },
        ...prev.wishes,
      ],
    }));
  };

  const approveWish = (wishId: string) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.map((w) => (w.id === wishId ? { ...w, parentApproved: true } : w)),
    }));
  };

  const deleteWish = (wishId: string) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wishId),
    }));
  };

  const requestRewardExchange = (wishId: string): { ok: boolean; error?: string } => {
    const wish = state.wishes.find((w) => w.id === wishId && w.childId === activeChild.id);
    if (!wish) return { ok: false, error: '소원을 찾을 수 없습니다.' };
    if (!wish.parentApproved) return { ok: false, error: '부모님이 먼저 소원과 포인트를 승인해야 교환 신청할 수 있습니다.' };
    if (activeChild.gp < wish.requiredGp) {
      return { ok: false, error: `포인트가 ${(wish.requiredGp - activeChild.gp).toLocaleString()} GP 부족합니다.` };
    }
    const alreadyPending = state.reward_requests.some(
      (r) => r.childId === activeChild.id && r.wishId === wishId && r.status === 'pending'
    );
    if (alreadyPending) {
      return { ok: false, error: '이미 부모님 승인 대기 중인 보상 교환 요청이 있습니다.' };
    }

    const req: RewardRequest = {
      id: uid('rr'),
      childId: activeChild.id,
      wishId: wish.id,
      wishTitle: wish.title,
      gpCost: wish.requiredGp,
      status: 'pending',
      requestedAt: todayKst,
    };

    // NOTE: Do NOT deduct GP before parent approves!
    setState((prev) => ({
      ...prev,
      reward_requests: [req, ...prev.reward_requests],
    }));
    return { ok: true };
  };

  const approveRewardRequest = (requestId: string, note?: string): { ok: boolean; error?: string } => {
    const req = state.reward_requests.find((r) => r.id === requestId);
    if (!req) return { ok: false, error: '요청을 찾을 수 없습니다.' };
    if (req.status !== 'pending') return { ok: false, error: '이미 처리된 보상 요청입니다. (중복 승인 방지)' };
    const child = state.child_profiles.find((c) => c.id === req.childId);
    if (!child || child.gp < req.gpCost) {
      return { ok: false, error: '아이의 보유 GP가 부족하여 승인할 수 없습니다.' };
    }

    const nowIso = new Date().toISOString();
    setState((prev) => {
      const txId = `reward:${requestId}`;
      if (prev.point_transactions.some((t) => t.id === txId)) return prev;

      // Deduct GP ONLY; keep XP and growth level intact!
      const nextState: AppState = {
        ...prev,
        child_profiles: prev.child_profiles.map((c) =>
          c.id === req.childId ? { ...c, gp: Math.max(0, c.gp - req.gpCost) } : c
        ),
        reward_requests: prev.reward_requests.map((r) =>
          r.id === requestId ? { ...r, status: 'approved', approvedAt: todayKst, parentNote: note } : r
        ),
        point_transactions: [
          {
            id: txId,
            childId: req.childId,
            date: todayKst,
            type: 'spend',
            gpDelta: -req.gpCost,
            xpDelta: 0,
            reason: `소원 보상 교환 승인: ${req.wishTitle}`,
            category: 'reward',
            createdAt: nowIso,
          },
          ...prev.point_transactions,
        ],
      };
      return evaluateStickers(nextState, req.childId).state;
    });
    return { ok: true };
  };

  const markRewardDelivered = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      reward_requests: prev.reward_requests.map((r) =>
        r.id === requestId && r.status === 'approved'
          ? { ...r, status: 'delivered', deliveredAt: todayKst }
          : r
      ),
    }));
  };

  const rejectRewardRequest = (requestId: string, note?: string) => {
    setState((prev) => ({
      ...prev,
      reward_requests: prev.reward_requests.map((r) =>
        r.id === requestId && r.status === 'pending'
          ? { ...r, status: 'rejected', parentNote: note }
          : r
      ),
    }));
  };

  const giveParentSpecialPraise = (message: string, bonusGp: number) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    const safeGp = Math.max(0, Math.min(500, Math.round(bonusGp)));
    const nowIso = new Date().toISOString();
    const childId = activeChild.id;

    setState((prev) => {
      const nextTxs = [...prev.point_transactions];
      let nextProfiles = prev.child_profiles;
      if (safeGp > 0) {
        nextTxs.unshift({
          id: `parent_praise:${childId}:${Date.now()}`,
          childId,
          date: todayKst,
          type: 'earn',
          gpDelta: safeGp,
          xpDelta: safeGp,
          reason: `부모님 특별 칭찬: ${trimmed.slice(0, 30)}`,
          category: 'parent_bonus',
          createdAt: nowIso,
        });
        nextProfiles = prev.child_profiles.map((c) =>
          c.id === childId ? { ...c, gp: c.gp + safeGp, xp: c.xp + safeGp } : c
        );
      }

      const stickerRecord = {
        id: uid('cs_parent'),
        childId,
        stickerId: 'st_parent_special',
        earnedAt: todayKst,
        reason: trimmed.slice(0, 50),
      };

      return {
        ...prev,
        child_profiles: nextProfiles,
        point_transactions: nextTxs,
        child_stickers: [stickerRecord, ...prev.child_stickers],
        parent_messages: [
          {
            id: uid('pm'),
            childId,
            date: todayKst,
            message: trimmed,
            bonusGp: safeGp > 0 ? safeGp : undefined,
            createdAt: nowIso,
          },
          ...prev.parent_messages,
        ],
      };
    });
  };

  // Accurate timestamp-based persistent Timer
  const startTimer = (opts: { title: string; category: MissionCategory; targetMinutes: number; missionId?: string }) => {
    const session: TimerSession = {
      id: uid('tm'),
      childId: activeChild.id,
      missionId: opts.missionId,
      title: opts.title,
      category: opts.category,
      targetSeconds: Math.max(60, Math.round(opts.targetMinutes * 60)),
      accumulatedSeconds: 0,
      startedAtMs: Date.now(),
      status: 'running',
      soundEnabled: state.app_settings.soundEnabled,
      date: todayKst,
    };
    setState((prev) => ({ ...prev, active_timer: session }));
  };

  const pauseTimer = () => {
    setState((prev) => {
      const t = prev.active_timer;
      if (!t || t.status !== 'running' || !t.startedAtMs) return prev;
      const elapsed = Math.floor((Date.now() - t.startedAtMs) / 1000);
      return {
        ...prev,
        active_timer: {
          ...t,
          accumulatedSeconds: t.accumulatedSeconds + Math.max(0, elapsed),
          startedAtMs: null,
          status: 'paused',
        },
      };
    });
  };

  const resumeTimer = () => {
    setState((prev) => {
      const t = prev.active_timer;
      if (!t || t.status !== 'paused') return prev;
      return {
        ...prev,
        active_timer: {
          ...t,
          startedAtMs: Date.now(),
          status: 'running',
        },
      };
    });
  };

  const resetTimer = () => {
    setState((prev) => ({ ...prev, active_timer: null }));
  };

  const toggleTimerSound = () => {
    setState((prev) => {
      if (!prev.active_timer) return prev;
      return {
        ...prev,
        active_timer: { ...prev.active_timer, soundEnabled: !prev.active_timer.soundEnabled },
      };
    });
  };

  const finishTimer = (markMissionComplete = false): { actualMinutes: number } => {
    const t = state.active_timer;
    if (!t) return { actualMinutes: 0 };
    const extraSec = t.status === 'running' && t.startedAtMs ? Math.floor((Date.now() - t.startedAtMs) / 1000) : 0;
    const totalSeconds = t.accumulatedSeconds + Math.max(0, extraSec);
    // Record ONLY genuinely measured time (0 if < 10s, otherwise round up to nearest minute when >= 30s or keep fractional >= 1)
    const actualMinutes = totalSeconds < 10 ? 0 : Math.max(1, Math.round(totalSeconds / 60));

    const completedSession: TimerSession = {
      ...t,
      accumulatedSeconds: totalSeconds,
      startedAtMs: null,
      status: 'completed',
    };

    const linkedMission = t.missionId
      ? state.weekly_mission_templates.find((m) => m.id === t.missionId)
      : undefined;

    setState((prev) => {
      const nextDaily = { ...prev.daily_missions };
      if (t.missionId && linkedMission && actualMinutes > 0) {
        const key = `${t.childId}:${t.date}:${t.missionId}`;
        const existing = nextDaily[key];
        nextDaily[key] = existing
          ? { ...existing, actualMinutes: (existing.actualMinutes || 0) + actualMinutes }
          : {
              id: key,
              childId: t.childId,
              date: t.date,
              dayOfWeek: getDayOfWeekFromDate(t.date),
              missionId: t.missionId,
              titleSnapshot: linkedMission.title,
              categorySnapshot: linkedMission.category,
              targetMinutesSnapshot: linkedMission.targetMinutes,
              targetAmountSnapshot: linkedMission.targetAmount,
              pointsSnapshot: linkedMission.points,
              requiredSnapshot: linkedMission.required,
              requireParentApprovalSnapshot: linkedMission.requireParentApproval,
              status: 'in_progress',
              actualMinutes,
              note: '',
              attachmentIds: [],
            };
      }

      const nextLogs =
        actualMinutes > 0 && !linkedMission
          ? [
              {
                id: uid('log_tm'),
                childId: t.childId,
                date: t.date,
                category: t.category,
                title: `${t.title} (타이머 측정)`,
                minutes: actualMinutes,
                gpEarned: 0,
                xpEarned: 0,
                source: 'timer' as const,
                createdAt: new Date().toISOString(),
              },
              ...prev.activity_logs,
            ]
          : prev.activity_logs;

      return {
        ...prev,
        active_timer: null,
        timer_sessions: [completedSession, ...prev.timer_sessions],
        daily_missions: nextDaily,
        activity_logs: nextLogs,
      };
    });

    if (markMissionComplete && linkedMission && actualMinutes > 0) {
      completeMission(t.date, linkedMission, { actualMinutes });
    } else if (state.app_settings.soundEnabled && t.soundEnabled) {
      playGentleChime('timer');
    }

    return { actualMinutes };
  };

  const recordLabActivity = (opts: {
    category: MissionCategory;
    title: string;
    minutes: number;
    gp: number;
    source: ActivityLog['source'];
    uniqueKey?: string;
  }) => {
    const childId = activeChild.id;
    const nowIso = new Date().toISOString();
    const txId = opts.uniqueKey ? `lab:${childId}:${todayKst}:${opts.uniqueKey}` : `lab:${childId}:${Date.now()}`;

    setState((prev) => {
      if (opts.uniqueKey && prev.point_transactions.some((t) => t.id === txId)) {
        return prev;
      }
      const nextState: AppState = {
        ...prev,
        child_profiles: prev.child_profiles.map((c) =>
          c.id === childId ? { ...c, gp: c.gp + opts.gp, xp: c.xp + opts.gp } : c
        ),
        point_transactions:
          opts.gp > 0
            ? [
                {
                  id: txId,
                  childId,
                  date: todayKst,
                  type: 'earn',
                  gpDelta: opts.gp,
                  xpDelta: opts.gp,
                  reason: opts.title,
                  category: opts.category,
                  createdAt: nowIso,
                },
                ...prev.point_transactions,
              ]
            : prev.point_transactions,
        activity_logs: [
          {
            id: uid('log_lab'),
            childId,
            date: todayKst,
            category: opts.category,
            title: opts.title,
            minutes: opts.minutes,
            gpEarned: opts.gp,
            xpEarned: opts.gp,
            source: opts.source,
            createdAt: nowIso,
          },
          ...prev.activity_logs,
        ],
      };
      return evaluateStickers(nextState, childId).state;
    });

    if (opts.gp > 0) {
      triggerCelebration({
        id: uid('cel_lab'),
        kind: 'mission',
        title: pickRandomPraise(),
        subtitle: `${opts.title} · +${opts.gp} GP · +${opts.gp} XP`,
        gpDelta: opts.gp,
      });
    }
  };

  const saveQuizRecords = (records: Array<Omit<QuizRecord, 'id' | 'childId' | 'createdAt'>>) => {
    const nowIso = new Date().toISOString();
    const full = records.map((r) => ({ ...r, id: uid('qz'), childId: activeChild.id, createdAt: nowIso }));
    setState((prev) => ({
      ...prev,
      quiz_records: [...full, ...prev.quiz_records],
    }));
  };

  const markQuizRetrySolved = (quizId: string) => {
    setState((prev) => {
      const next: AppState = {
        ...prev,
        quiz_records: prev.quiz_records.map((q) => (q.id === quizId ? { ...q, retriedSolved: true } : q)),
      };
      return evaluateStickers(next, activeChild.id).state;
    });
  };

  const saveWritingRecord = (
    rec: Omit<WritingRecord, 'id' | 'childId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ): string => {
    const nowIso = new Date().toISOString();
    const id = existingId || uid('wr');
    setState((prev) => {
      const exists = prev.writing_records.some((w) => w.id === id);
      const nextRecords = exists
        ? prev.writing_records.map((w) => (w.id === id ? { ...w, ...rec, updatedAt: nowIso } : w))
        : [{ ...rec, id, childId: activeChild.id, createdAt: nowIso, updatedAt: nowIso }, ...prev.writing_records];
      return evaluateStickers({ ...prev, writing_records: nextRecords }, activeChild.id).state;
    });
    return id;
  };

  const savePracticeRecord = (rec: Omit<PracticeRecord, 'id' | 'childId' | 'createdAt'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const next: AppState = {
        ...prev,
        practice_records: [{ ...rec, id: uid('pr'), childId: activeChild.id, createdAt: nowIso }, ...prev.practice_records],
      };
      return evaluateStickers(next, activeChild.id).state;
    });
  };

  const saveEmotionRecord = (rec: Omit<EmotionRecord, 'id' | 'childId' | 'createdAt'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      emotion_records: [{ ...rec, id: uid('emo'), childId: activeChild.id, createdAt: nowIso }, ...prev.emotion_records],
    }));
  };

  const toggleEmotionShare = (id: string) => {
    setState((prev) => ({
      ...prev,
      emotion_records: prev.emotion_records.map((e) =>
        e.id === id ? { ...e, sharedWithParent: !e.sharedWithParent } : e
      ),
    }));
  };

  const saveThinkingRecord = (rec: Omit<ThinkingRecord, 'id' | 'childId' | 'createdAt'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      thinking_records: [{ ...rec, id: uid('thk'), childId: activeChild.id, createdAt: nowIso }, ...prev.thinking_records],
    }));
  };

  const saveSpeakingRecord = (rec: Omit<SpeakingRecord, 'id' | 'childId' | 'createdAt'>) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const next: AppState = {
        ...prev,
        speaking_records: [{ ...rec, id: uid('spk'), childId: activeChild.id, createdAt: nowIso }, ...prev.speaking_records],
      };
      return evaluateStickers(next, activeChild.id).state;
    });
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      app_settings: { ...prev.app_settings, ...patch },
    }));
  };

  const updatePointPolicy = (patch: Partial<PointPolicy>) => {
    setState((prev) => ({
      ...prev,
      app_settings: {
        ...prev.app_settings,
        pointPolicy: { ...prev.app_settings.pointPolicy, ...patch },
      },
    }));
  };

  const value: AppContextValue = {
    state,
    todayKst,
    activeChild,
    aiHealth,
    celebration,
    dismissCelebration: () => setCelebration(null),
    enterDemoMode,
    resetDemoData,
    clearAllLocalData,
    setGuardianMode,
    switchChild,
    addChild,
    updateChildProfile,
    saveOnboardingResult,
    toggleGoal,
    addGoal,
    deleteGoal,
    getMissionsForDate,
    addMissionTemplate,
    addMultipleMissionTemplates,
    updateMissionTemplate,
    deleteMissionTemplate,
    reorderMissionTemplate,
    copyMissionToDays,
    addSpecialDateMission,
    toggleRestDayOfWeek,
    toggleRestDateOverride,
    saveLastWeekSnapshot,
    loadLastWeekSnapshot,
    completeMission,
    cancelMissionCompletion,
    updateMissionNote,
    addMissionAttachment,
    removeMissionAttachment,
    approveMissionCompletion,
    rejectMissionCompletion,
    addWish,
    approveWish,
    deleteWish,
    requestRewardExchange,
    approveRewardRequest,
    markRewardDelivered,
    rejectRewardRequest,
    giveParentSpecialPraise,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    finishTimer,
    toggleTimerSound,
    recordLabActivity,
    saveQuizRecords,
    markQuizRetrySolved,
    saveWritingRecord,
    savePracticeRecord,
    saveEmotionRecord,
    toggleEmotionShare,
    saveThinkingRecord,
    saveSpeakingRecord,
    updateSettings,
    updatePointPolicy,
    pendingApprovalCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
