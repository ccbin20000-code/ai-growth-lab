export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MissionCategory =
  | 'korean'
  | 'english'
  | 'math'
  | 'arts'
  | 'habit'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'thinking'
  | 'mind'
  | 'dream'
  | 'other';

export type MissionStatus =
  | 'not_started'
  | 'in_progress'
  | 'completed'
  | 'pending_approval'
  | 'approved'
  | 'rest_day';

export interface UserAccount {
  id: string;
  nickname: string;
  role: 'guardian' | 'child';
  mode: 'demo' | 'local' | 'firebase';
  createdAt: string;
}

export interface FamilyRecord {
  id: string;
  name: string;
  guardianId: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  familyId: string;
  userId: string;
  role: 'guardian' | 'child';
  displayName: string;
}

export interface SubjectConfig {
  id: string;
  name: string;
  level: '기초' | '보통' | '심화';
  targetMinutes: number;
  targetAmount: string;
  days: DayOfWeek[];
  points: number;
}

export interface ArtsConfig {
  id: string;
  category: '음악' | '공연' | '미술 및 창작' | '체육' | '기타';
  name: string;
  targetMinutes: number;
  practiceItems: string[];
  days: DayOfWeek[];
  weeklyGoal: string;
  monthlyGoal: string;
  points: number;
}

export interface ChildProfile {
  id: string;
  familyId: string;
  nickname: string;
  grade: string;
  interests: string[];
  favoriteActivities: string[];
  dream: string;
  dreamReason: string;
  dreamSkills: string[];
  yearlyGoal: string;
  monthlyGoal: string;
  weeklyGoal: string;
  dailyAvailableMinutes: number;
  selectedSubjects: SubjectConfig[];
  selectedArts: ArtsConfig[];
  selectedHabits: string[];
  gp: number;
  xp: number;
  streakDays: number;
  createdAt: string;
}

export interface GrowthGoal {
  id: string;
  childId: string;
  title: string;
  active: boolean;
  createdAt: string;
}

export interface WeeklyMissionTemplate {
  id: string;
  childId: string;
  weekScope?: string; // optional YYYY-MM-DD (Monday of target week), undefined = recurring default
  title: string;
  category: MissionCategory;
  customCategoryName?: string;
  description: string;
  targetMinutes: number;
  targetAmount: string;
  dayOfWeek: DayOfWeek;
  points: number;
  startDate?: string;
  endDate?: string;
  repeating: boolean;
  icon: string;
  allowPhoto: boolean;
  useTimer: boolean;
  requireTimer: boolean;
  requireParentApproval: boolean;
  required: boolean; // true = 필수, false = 선택
  active: boolean;
  order: number;
}

export interface MissionDateOverride {
  id: string;
  childId: string;
  date: string; // YYYY-MM-DD (KST)
  isRestDay?: boolean;
  specialMissions?: WeeklyMissionTemplate[];
}

export interface DailyMissionRecord {
  id: string; // `${childId}:${date}:${missionId}`
  childId: string;
  date: string; // YYYY-MM-DD (KST)
  dayOfWeek: DayOfWeek;
  missionId: string;
  // Snapshot of mission metadata so historical logs remain intact when templates change
  titleSnapshot: string;
  categorySnapshot: MissionCategory;
  targetMinutesSnapshot: number;
  targetAmountSnapshot: string;
  pointsSnapshot: number;
  requiredSnapshot: boolean;
  requireParentApprovalSnapshot: boolean;
  status: MissionStatus;
  actualMinutes: number;
  note: string;
  attachmentIds: string[];
  completedAt?: string;
  approvedAt?: string;
  praiseMessage?: string;
}

export interface MissionAttachmentMeta {
  id: string;
  childId: string;
  date: string;
  missionId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  childId: string;
  date: string; // YYYY-MM-DD
  category: MissionCategory;
  title: string;
  minutes: number;
  gpEarned: number;
  xpEarned: number;
  source: 'mission' | 'timer' | 'korean_lab' | 'english_lab' | 'math_lab' | 'practice_lab' | 'writing_lab' | 'thinking_lab' | 'speaking_lab' | 'mind_lab' | 'dream_lab' | 'parent_bonus';
  createdAt: string;
}

export interface TimerSession {
  id: string;
  childId: string;
  missionId?: string;
  title: string;
  category: MissionCategory;
  targetSeconds: number;
  accumulatedSeconds: number;
  startedAtMs: number | null; // null when paused/idle
  status: 'idle' | 'running' | 'paused' | 'completed';
  soundEnabled: boolean;
  date: string;
}

export interface PointTransaction {
  id: string; // unique idempotency key e.g. mission:child:date:missionId
  childId: string;
  date: string;
  type: 'earn' | 'spend' | 'reversal';
  gpDelta: number;
  xpDelta: number;
  reason: string;
  category: string;
  createdAt: string;
}

export interface StickerDefinition {
  id: string;
  name: string;
  description: string;
  conditionText: string;
  accentColor: string;
  symbol: string;
}

export interface ChildSticker {
  id: string;
  childId: string;
  stickerId: string;
  earnedAt: string;
  reason: string;
}

export interface WishItem {
  id: string;
  childId: string;
  title: string;
  icon: string;
  reason: string;
  requiredGp: number;
  targetPeriod: string;
  parentApproved: boolean;
  createdAt: string;
}

export interface RewardRequest {
  id: string;
  childId: string;
  wishId: string;
  wishTitle: string;
  gpCost: number;
  status: 'pending' | 'approved' | 'delivered' | 'rejected';
  requestedAt: string;
  approvedAt?: string;
  deliveredAt?: string;
  parentNote?: string;
}

export interface ParentApproval {
  id: string;
  childId: string;
  targetType: 'mission' | 'wish' | 'reward' | 'ai_plan';
  targetId: string;
  date?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  decidedAt?: string;
  note?: string;
}

export interface WritingRecord {
  id: string;
  childId: string;
  date: string;
  genre: string;
  title: string;
  originalContent: string;
  revisedContent: string;
  attachmentIds: string[];
  aiFeedback?: {
    strengths: string;
    structure: string;
    vocabulary: string;
    spelling: string;
    clarity: string;
    emotion: string;
    vividDetail: string;
    expansionQuestions: string[];
    improvements: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface QuizRecord {
  id: string;
  childId: string;
  date: string;
  subject: 'korean' | 'english' | 'math';
  topic: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  explanation: string;
  retriedSolved?: boolean;
  createdAt: string;
}

export interface PracticeRecord {
  id: string;
  childId: string;
  date: string;
  discipline: string;
  goal: string;
  checkedItems: string[];
  actualMinutes: number;
  bestThing: string;
  hardThing: string;
  nextGoal: string;
  selfRating: number; // 1~5
  attachmentIds: string[];
  parentChecked: boolean;
  createdAt: string;
}

export interface EmotionRecord {
  id: string;
  childId: string;
  date: string;
  emotion: string;
  journal: string;
  sharedWithParent: boolean; // default false (private)
  aiResponse?: {
    empathy: string;
    encouragement: string;
    gentleQuestion: string;
    safetyAlert: boolean;
    safetyGuidance: string;
  };
  createdAt: string;
}

export interface ThinkingRecord {
  id: string;
  childId: string;
  date: string;
  question: string;
  answer: string;
  aiFeedback?: {
    praise: string;
    insight: string;
    followUpQuestions: string[];
  };
  createdAt: string;
}

export interface SpeakingRecord {
  id: string;
  childId: string;
  date: string;
  topicType: string;
  durationSec: number;
  transcript: string;
  repeatedWords: Array<{ word: string; count: number }>;
  aiFeedback?: {
    praise: string;
    repeatedWordsNote: string;
    structureFeedback: string;
    nextChallengeTip: string;
  };
  createdAt: string;
}

export interface AiFeedbackLog {
  id: string;
  childId: string;
  lab: string;
  summary: string;
  createdAt: string;
}

export interface ParentMessage {
  id: string;
  childId: string;
  date: string;
  message: string;
  bonusGp?: number;
  createdAt: string;
}

export interface PointPolicy {
  korean: number;
  english: number;
  math: number;
  reading: number;
  diary: number;
  writingRevision: number;
  thinking: number;
  speaking: number;
  mind: number;
  arts: number;
  habit: number;
  special: number;
  dailyAllBonus: number;
  weeklyAllBonus: number;
  monthlyGoalBonus: number;
}

export interface WeeklyPlanSettings {
  childId: string;
  restDays: DayOfWeek[];
  lastWeekSnapshot?: WeeklyMissionTemplate[];
  nextWeekMissions?: WeeklyMissionTemplate[];
}

export interface AppSettings {
  animationsEnabled: boolean;
  soundEnabled: boolean;
  guardianMode: boolean;
  pointPolicy: PointPolicy;
}

export interface DemoSessionMeta {
  active: boolean;
  startedAt: string;
  sessionId: string;
}

export interface AppState {
  version: number;
  mode: 'demo' | 'local' | 'firebase';
  activeChildId: string;
  users: UserAccount[];
  families: FamilyRecord[];
  family_members: FamilyMember[];
  child_profiles: ChildProfile[];
  growth_goals: GrowthGoal[];
  weekly_mission_templates: WeeklyMissionTemplate[];
  daily_missions: Record<string, DailyMissionRecord>; // key: `${childId}:${date}:${missionId}`
  mission_date_overrides: MissionDateOverride[];
  mission_attachments: MissionAttachmentMeta[];
  activity_logs: ActivityLog[];
  timer_sessions: TimerSession[];
  active_timer: TimerSession | null;
  point_transactions: PointTransaction[];
  child_stickers: ChildSticker[];
  wishes: WishItem[];
  reward_requests: RewardRequest[];
  parent_approvals: ParentApproval[];
  writing_records: WritingRecord[];
  quiz_records: QuizRecord[];
  practice_records: PracticeRecord[];
  emotion_records: EmotionRecord[];
  thinking_records: ThinkingRecord[];
  speaking_records: SpeakingRecord[];
  ai_feedback: AiFeedbackLog[];
  parent_messages: ParentMessage[];
  app_settings: AppSettings;
  weekly_plan_settings: Record<string, WeeklyPlanSettings>; // keyed by childId
  demo_sessions: DemoSessionMeta;
}
