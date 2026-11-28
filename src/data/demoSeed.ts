import { addDays, getDayOfWeekFromDate, getKstTodayString } from '../lib/dateKst';
import type {
  ActivityLog,
  AppState,
  ChildSticker,
  DailyMissionRecord,
  DayOfWeek,
  PointTransaction,
  WeeklyMissionTemplate,
  WishItem,
} from '../types/growth';
import { DEFAULT_POINT_POLICY, DEFAULT_WISH_PRESETS } from './catalogs';

export const DEMO_CHILD_ID = 'child_kkumnamu';
export const DEMO_FAMILY_ID = 'family_demo_01';

export function buildDefaultWeeklyMissions(childId: string): WeeklyMissionTemplate[] {
  const mk = (
    id: string,
    dayOfWeek: DayOfWeek,
    order: number,
    title: string,
    category: WeeklyMissionTemplate['category'],
    description: string,
    targetMinutes: number,
    targetAmount: string,
    points: number,
    required = true,
    requireParentApproval = false
  ): WeeklyMissionTemplate => ({
    id,
    childId,
    title,
    category,
    description,
    targetMinutes,
    targetAmount,
    dayOfWeek,
    points,
    repeating: true,
    icon:
      category === 'korean'
        ? '📖'
        : category === 'english'
        ? '🔤'
        : category === 'math'
        ? '🧮'
        : category === 'arts'
        ? '🎭'
        : category === 'reading'
        ? '📚'
        : category === 'writing'
        ? '✏️'
        : category === 'speaking'
        ? '🎤'
        : '🌱',
    allowPhoto: true,
    useTimer: true,
    requireTimer: false,
    requireParentApproval,
    required,
    active: true,
    order,
  });

  return [
    // 월요일: 새로운 한 주 시작
    mk('m_mon_1', 'mon', 1, '국어 독해 2쪽', 'korean', '지문을 천천히 읽고 핵심 문장에 밑줄 그으며 문제 풀기', 15, '2쪽', 20),
    mk('m_mon_2', 'mon', 2, '영어 단어 10개', 'english', '소리 내어 읽고 예문과 함께 10개 익히기', 10, '10개', 20),
    mk('m_mon_3', 'mon', 3, '수학 문제집 2쪽', 'math', '풀이 과정을 노트에 적으며 차근차근 풀기', 20, '2쪽', 30),
    mk('m_mon_4', 'mon', 4, '뮤지컬 발성 연습', 'arts', '복식호흡 5분 + 음계 발성 15분 (목이 아프면 바로 쉬기)', 20, '1세트', 30),
    mk('m_mon_5', 'mon', 5, '학교 준비물 챙기기', 'habit', '내일 시간표 확인하고 알림장 준비물 가방에 넣기', 5, '1회', 10),

    // 화요일: 기본기 향상
    mk('m_tue_1', 'tue', 1, '독서', 'reading', '좋아하는 책 20분 이상 집중해서 읽기', 20, '20분', 20),
    mk('m_tue_2', 'tue', 2, '영어 문장 5개 읽기', 'english', '발음을 들으며 자신감 있게 5문장 따라 읽기', 10, '5문장', 20),
    mk('m_tue_3', 'tue', 3, '수학 연산 20문제', 'math', '정확하고 깔끔하게 연산 20문제 해결하기', 15, '20문제', 30),
    mk('m_tue_4', 'tue', 4, '댄스 기본기 연습', 'arts', '준비운동 스트레칭 후 리듬 스텝과 아이솔레이션 연습', 20, '20분', 30),
    mk('m_tue_5', 'tue', 5, '책상 정리', 'habit', '공부한 책과 필기구를 제자리에 정리하기', 5, '1회', 10),

    // 수요일: 생각과 표현
    mk('m_wed_1', 'wed', 1, '일기 쓰기', 'writing', '오늘 기억에 남는 일과 느낀 점을 솔직하게 쓰기', 15, '1편', 30),
    mk('m_wed_2', 'wed', 2, '영어 듣기 연습', 'english', '짧은 영어 대화나 이야기 듣고 핵심 표현 따라 말하기', 10, '10분', 20),
    mk('m_wed_3', 'wed', 3, '수학 오답 복습', 'math', '틀렸던 문제를 힌트와 함께 다시 풀어보기', 20, '오답 5문제', 30),
    mk('m_wed_4', 'wed', 4, '연기 대사 암기', 'arts', '감정을 담아 대사 1장면 외우고 거울 보며 표정 연습', 20, '1장면', 30),
    mk('m_wed_5', 'wed', 5, '방 정리', 'habit', '옷과 소품을 정돈하고 바닥 깨끗이 정리하기', 10, '1회', 10),

    // 목요일: 실력 성장
    mk('m_thu_1', 'thu', 1, '국어 어휘 공부', 'korean', '새로운 낱말과 속담 뜻을 익히고 짧은 문장 만들기', 15, '10어휘', 20),
    mk('m_thu_2', 'thu', 2, '영어 단어 10개', 'english', '공연·무대 관련 영어 단어 포함 10개 복습', 10, '10개', 20),
    mk('m_thu_3', 'thu', 3, '수학 개념 복습', 'math', '이번 주 배운 단원의 핵심 개념을 내 말로 설명해 보기', 20, '1단원', 30),
    mk('m_thu_4', 'thu', 4, '뮤지컬 넘버 연습', 'arts', '지정 넘버 가사 음정 체크하고 감정 표현 연습', 20, '2회 완창', 30),
    mk('m_thu_5', 'thu', 5, '스트레칭', 'habit', '몸의 긴장을 풀어주는 전신 스트레칭', 10, '10분', 10),

    // 금요일: 한 주 복습
    mk('m_fri_1', 'fri', 1, '글쓰기 연습', 'writing', '주제를 골라 글쓰기 연구소에서 내 생각 표현하기', 15, '1편', 30),
    mk('m_fri_2', 'fri', 2, '영어 단어 복습', 'english', '월~목에 배운 영어 단어 퀴즈로 점검하기', 10, '20개 복습', 20),
    mk('m_fri_3', 'fri', 3, '수학 연산 20문제', 'math', '집중력을 높여 연산 정확도 높이기', 15, '20문제', 30),
    mk('m_fri_4', 'fri', 4, '댄스 안무 복습', 'arts', '이번 주 배운 안무를 음악에 맞춰 연결해 보기', 20, '3회', 30),
    mk('m_fri_5', 'fri', 5, '학교생활 정리', 'habit', '주간 가정통신문과 숙제, 사물함 물건 점검하기', 5, '1회', 10),

    // 토요일: 꿈을 향한 도전
    mk('m_sat_1', 'sat', 1, '자유 독서', 'reading', '주말에 읽고 싶은 책을 편안하게 읽기', 20, '20분', 20),
    mk('m_sat_2', 'sat', 2, '영어 영상 학습', 'english', '재미있는 영어 뮤지컬·애니메이션 클립 보고 표현 따라하기', 15, '1편', 20),
    mk('m_sat_3', 'sat', 3, '주간 수학 복습', 'math', '이번 주 핵심 문제와 사고력 문제 1개 도전', 20, '복습 1세트', 30),
    mk('m_sat_4', 'sat', 4, '뮤지컬 종합 연습', 'arts', '노래·안무·연기를 연결해 나만의 작은 무대 꾸며보기', 40, '종합 1세트', 30, true, true),
    mk('m_sat_5', 'sat', 5, '자기소개 및 발표 연습', 'speaking', '오디션이나 학교 발표를 생각하며 1분 자기소개 연습', 10, '1회', 30),
    mk('m_sat_6', 'sat', 6, '방 정리', 'habit', '주말 맞이 깔끔한 방 만들기', 10, '1회', 10),

    // 일요일: 휴식과 다음 주 준비 (기본 선택 미션)
    mk('m_sun_1', 'sun', 1, '가족과 대화하기', 'habit', '이번 주 가장 즐거웠던 일과 감사한 일 나누기', 10, '10분', 10, false),
    mk('m_sun_2', 'sun', 2, '자유 독서', 'reading', '부담 없이 좋아하는 책 펼치기', 15, '15분', 20, false),
    mk('m_sun_3', 'sun', 3, '다음 주 목표 생각하기', 'dream', '다음 주에 이루고 싶은 작은 목표 한 가지 정하기', 10, '1가지', 20, false),
    mk('m_sun_4', 'sun', 4, '학교 준비물 챙기기', 'habit', '월요일 등교 준비 미리 챙기기', 10, '1회', 10, false),
  ];
}

export function createDemoInitialState(): AppState {
  const today = getKstTodayString();
  const childId = DEMO_CHILD_ID;
  const templates = buildDefaultWeeklyMissions(childId);

  const dailyMissions: Record<string, DailyMissionRecord> = {};
  const activityLogs: ActivityLog[] = [];
  const transactions: PointTransaction[] = [];

  // Seed past 7 days (today-7 .. today-1) with realistic completed activity records
  for (let offset = 7; offset >= 1; offset--) {
    const dateStr = addDays(today, -offset);
    const dow = getDayOfWeekFromDate(dateStr);
    const dayTemplates = templates.filter((t) => t.dayOfWeek === dow && t.active);

    dayTemplates.forEach((tpl, idx) => {
      // Complete all required missions on most days (except 1 optional on day -4 so charts show realistic variation)
      const shouldComplete = offset === 4 && idx === dayTemplates.length - 1 ? false : true;
      if (!shouldComplete) return;

      const key = `${childId}:${dateStr}:${tpl.id}`;
      dailyMissions[key] = {
        id: key,
        childId,
        date: dateStr,
        dayOfWeek: dow,
        missionId: tpl.id,
        titleSnapshot: tpl.title,
        categorySnapshot: tpl.category,
        targetMinutesSnapshot: tpl.targetMinutes,
        targetAmountSnapshot: tpl.targetAmount,
        pointsSnapshot: tpl.points,
        requiredSnapshot: tpl.required,
        requireParentApprovalSnapshot: false,
        status: 'completed',
        actualMinutes: tpl.targetMinutes,
        note: idx === 0 ? '집중해서 끝까지 해냈어요!' : '',
        attachmentIds: [],
        completedAt: `${dateStr}T17:${String(10 + idx * 8).padStart(2, '0')}:00+09:00`,
        praiseMessage: '오늘도 한 뼘 성장했어요!',
      };

      activityLogs.push({
        id: `log_seed_${dateStr}_${tpl.id}`,
        childId,
        date: dateStr,
        category: tpl.category,
        title: tpl.title,
        minutes: tpl.targetMinutes,
        gpEarned: tpl.points,
        xpEarned: tpl.points,
        source: 'mission',
        createdAt: `${dateStr}T17:${String(10 + idx * 8).padStart(2, '0')}:00+09:00`,
      });

      transactions.push({
        id: `mission:${childId}:${dateStr}:${tpl.id}`,
        childId,
        date: dateStr,
        type: 'earn',
        gpDelta: tpl.points,
        xpDelta: tpl.points,
        reason: `${tpl.title} 완료`,
        category: tpl.category,
        createdAt: `${dateStr}T17:${String(10 + idx * 8).padStart(2, '0')}:00+09:00`,
      });
    });

    // Add daily bonus on completed weekdays
    if (dow !== 'sun' && offset !== 4) {
      transactions.push({
        id: `daily_bonus:${childId}:${dateStr}`,
        childId,
        date: dateStr,
        type: 'earn',
        gpDelta: 50,
        xpDelta: 50,
        reason: '일일 필수 미션 전체 완료 보너스',
        category: 'bonus',
        createdAt: `${dateStr}T19:30:00+09:00`,
      });
    }
  }

  // Also pre-create 1 pending approval mission on today (optional demo preview for parent approval badge)
  // Keep today's missions fresh and uncompleted so evaluators can immediately click "완료했어요!" and watch GP/XP/animations happen live!

  // 25 earned sticker records across 13 distinct sticker types (leaving 7 locked to earn)
  const stickerSeedPairs: Array<[string, string, number]> = [
    ['st_good_job', '첫 미션을 스스로 완료했어요!', 14],
    ['st_good_job', '월요일 국어 독해 완료', 12],
    ['st_good_job', '화요일 독서 습관 실천', 11],
    ['st_good_job', '수요일 일기 쓰기 완료', 10],
    ['st_good_job', '목요일 뮤지컬 넘버 연습 완료', 9],
    ['st_shining_effort', '하루 필수 미션 100% 달성', 6],
    ['st_shining_effort', '하루 필수 미션 100% 달성', 5],
    ['st_shining_effort', '하루 필수 미션 100% 달성', 3],
    ['st_shining_effort', '하루 필수 미션 100% 달성', 1],
    ['st_cool_challenge', '토요일 종합 연습 도전 성공', 5],
    ['st_korean_dr', '국어 학습 3회 이상 달성', 8],
    ['st_korean_dr', '국어 독해 꾸준히 실천', 2],
    ['st_english_champ', '영어 단어 10개 3회 달성', 7],
    ['st_english_champ', '뮤지컬 영어 표현 익히기', 3],
    ['st_math_challenger', '수학 연산과 오답 복습 실천', 6],
    ['st_math_challenger', '주간 수학 복습 완료', 2],
    ['st_reading_king', '독서 미션 3회 이상 완료', 5],
    ['st_writing_dr', '생활일기 작성 완료', 4],
    ['st_practice_king', '뮤지컬·보컬·댄스 연습 실천', 6],
    ['st_practice_king', '연기 대사 암기 완료', 2],
    ['st_musical_star', '뮤지컬 꿈을 향한 5회 연습 달성', 3],
    ['st_habit_award', '학교 준비와 정리 정돈 우수', 4],
    ['st_streak_3', '3일 연속 성장 기록 달성', 5],
    ['st_streak_7', '7일 연속 활동 달성!', 1],
    ['st_growth_champ', '누적 3,000 XP · LEVEL 4 달성!', 1],
  ];

  const childStickers: ChildSticker[] = stickerSeedPairs.map(([stickerId, reason, daysAgo], idx) => ({
    id: `cs_seed_${idx + 1}`,
    childId,
    stickerId,
    earnedAt: addDays(today, -daysAgo),
    reason,
  }));

  const wishes: WishItem[] = DEFAULT_WISH_PRESETS.map((preset, idx) => ({
    id: `wish_seed_${idx + 1}`,
    childId,
    title: preset.title,
    icon: preset.icon,
    reason: preset.reason,
    requiredGp: preset.requiredGp,
    targetPeriod: preset.targetPeriod,
    parentApproved: true,
    createdAt: addDays(today, -15),
  }));

  const nowIso = new Date().toISOString();

  return {
    version: 1,
    mode: 'demo',
    activeChildId: childId,
    users: [
      {
        id: 'user_demo_guardian',
        nickname: '꿈나무 보호자',
        role: 'guardian',
        mode: 'demo',
        createdAt: nowIso,
      },
    ],
    families: [
      {
        id: DEMO_FAMILY_ID,
        name: '꿈나무 성장 가족 (공모전 체험)',
        guardianId: 'user_demo_guardian',
        createdAt: nowIso,
      },
    ],
    family_members: [
      {
        id: 'fm_guardian',
        familyId: DEMO_FAMILY_ID,
        userId: 'user_demo_guardian',
        role: 'guardian',
        displayName: '꿈나무 보호자',
      },
    ],
    child_profiles: [
      {
        id: childId,
        familyId: DEMO_FAMILY_ID,
        nickname: '꿈나무',
        grade: '초등학교 5학년',
        interests: ['뮤지컬', '노래 부르기', '책 읽기', '무대 공연'],
        favoriteActivities: ['뮤지컬 넘버 따라 부르기', '댄스 안무 연습', '이야기 상상하기'],
        dream: '뮤지컬 배우',
        dreamReason: '노래와 춤, 연기로 관객들에게 따뜻한 감동과 즐거움을 전하는 배우가 되고 싶어요.',
        dreamSkills: ['탄탄한 호흡과 발성', '풍부한 감정 표현', '체력과 리듬감', '대본을 깊이 이해하는 국어 실력'],
        yearlyGoal: '학교 발표회 뮤지컬 무대에 자신감 있게 서기',
        monthlyGoal: '뮤지컬 지정 넘버 1곡 완창 & 매일 영어 단어 10개 익히기',
        weeklyGoal: '월~토 필수 미션 꾸준히 완료하고 일요일은 즐겁게 휴식하기',
        dailyAvailableMinutes: 75,
        selectedSubjects: [
          { id: 'sub_kor', name: '국어', level: '보통', targetMinutes: 15, targetAmount: '독해 2쪽 / 어휘', days: ['mon', 'thu'], points: 20 },
          { id: 'sub_eng', name: '영어', level: '보통', targetMinutes: 10, targetAmount: '단어 10개 / 읽기', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], points: 20 },
          { id: 'sub_math', name: '수학', level: '보통', targetMinutes: 20, targetAmount: '문제집 2쪽 / 연산', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'], points: 30 },
        ],
        selectedArts: [
          {
            id: 'art_musical',
            category: '공연',
            name: '뮤지컬',
            targetMinutes: 25,
            practiceItems: ['호흡 연습', '발성 연습', '뮤지컬 넘버 연습', '가사 암기', '무대 표현'],
            days: ['mon', 'thu', 'sat'],
            weeklyGoal: '지정 넘버 가사 완벽 암기 및 호흡 안정화',
            monthlyGoal: '가족 앞에서 미니 뮤지컬 넘버 발표하기',
            points: 30,
          },
          {
            id: 'art_vocal',
            category: '음악',
            name: '보컬',
            targetMinutes: 20,
            practiceItems: ['호흡', '발성', '음정', '리듬', '지정곡 연습'],
            days: ['mon', 'thu'],
            weeklyGoal: '정확한 음정으로 1절 부르기',
            monthlyGoal: '목에 힘 빼고 부드럽게 고음 연결하기',
            points: 30,
          },
          {
            id: 'art_dance',
            category: '공연',
            name: '댄스',
            targetMinutes: 20,
            practiceItems: ['준비운동', '스트레칭', '기본기', '안무 암기', '안무 복습'],
            days: ['tue', 'fri'],
            weeklyGoal: '기본 리듬 스텝과 안무 1구간 익히기',
            monthlyGoal: '음악 템포에 맞춰 즐겁게 안무 완주하기',
            points: 30,
          },
          {
            id: 'art_acting',
            category: '공연',
            name: '연기',
            targetMinutes: 20,
            practiceItems: ['대사 암기', '발음', '감정 표현', '표정 연습', '자기소개'],
            days: ['wed', 'sat'],
            weeklyGoal: '또박또박한 발음으로 대사 1장면 표현하기',
            monthlyGoal: '오디션 1분 자기소개 자연스럽게 해내기',
            points: 30,
          },
        ],
        selectedHabits: ['독서', '학교 준비물 챙기기', '책상 정리', '방 정리', '스트레칭'],
        gp: 1250,
        xp: 3850,
        streakDays: 7,
        createdAt: addDays(today, -15),
      },
    ],
    growth_goals: [
      { id: 'gg_1', childId, title: '국어 실력 향상', active: true, createdAt: addDays(today, -15) },
      { id: 'gg_2', childId, title: '영어 실력 향상', active: true, createdAt: addDays(today, -15) },
      { id: 'gg_3', childId, title: '수학 실력 향상', active: true, createdAt: addDays(today, -15) },
      { id: 'gg_4', childId, title: '예체능 실력 향상', active: true, createdAt: addDays(today, -15) },
      { id: 'gg_5', childId, title: '독서 습관 만들기', active: true, createdAt: addDays(today, -15) },
      { id: 'gg_6', childId, title: '공연 준비', active: true, createdAt: addDays(today, -15) },
    ],
    weekly_mission_templates: templates,
    daily_missions: dailyMissions,
    mission_date_overrides: [],
    mission_attachments: [],
    activity_logs: activityLogs,
    timer_sessions: [],
    active_timer: null,
    point_transactions: transactions,
    child_stickers: childStickers,
    wishes,
    reward_requests: [
      {
        id: 'rr_seed_1',
        childId,
        wishId: 'wish_seed_1',
        wishTitle: '좋아하는 간식',
        gpCost: 300,
        status: 'pending',
        requestedAt: addDays(today, -1),
      },
    ],
    parent_approvals: [],
    writing_records: [
      {
        id: 'wr_seed_1',
        childId,
        date: addDays(today, -2),
        genre: '생활일기',
        title: '뮤지컬 발성 연습이 잘 된 날',
        originalContent: '오늘 학교 끝나고 발성 연습을 20분 했다. 처음에는 목소리가 조금 떨렸는데 숨을 깊게 쉬고 다시 불렀더니 소리가 맑게 나왔다. 연습이 재미있었다.',
        revisedContent: '오늘 학교가 끝난 뒤 방에서 20분 동안 뮤지컬 발성 연습을 했다. 처음에는 높은 음에서 목소리가 살짝 떨려 아쉬웠지만, 배에 힘을 주고 숨을 깊게 들이마신 뒤 다시 불러 보았다. 그러자 전보다 훨씬 맑고 또렷한 소리가 나와 뿌듯했다.',
        attachmentIds: [],
        aiFeedback: {
          strengths: '연습하면서 느낀 변화와 뿌듯한 감정이 아주 솔직하게 담겨 있어요!',
          structure: '연습 시작 → 어려웠던 점 → 해결 방법 → 느낀 점 순서로 흐름이 자연스러워요.',
          vocabulary: "'살짝 떨려', '맑고 또렷한 소리' 같은 생생한 표현이 돋보여요.",
          spelling: '맞춤법과 띄어쓰기가 아주 정확해요.',
          clarity: '어떻게 연습해서 소리가 좋아졌는지 읽는 사람이 쉽게 이해할 수 있어요.',
          emotion: '아쉬움에서 뿌듯함으로 바뀌는 마음의 변화가 잘 느껴져요.',
          vividDetail: '배에 힘을 주고 숨을 쉬는 장면이 눈앞에 그려지듯 구체적이에요.',
          expansionQuestions: ['그때 부른 노래는 어떤 곡이었나요?', '다음 연습 때는 어떤 장면을 더 표현해 보고 싶나요?'],
          improvements: '마지막에 내일의 다짐을 한 문장 더해보면 더 멋진 일기가 될 거예요.',
        },
        createdAt: addDays(today, -2),
        updatedAt: addDays(today, -2),
      },
    ],
    quiz_records: [],
    practice_records: [
      {
        id: 'pr_seed_1',
        childId,
        date: addDays(today, -1),
        discipline: '뮤지컬',
        goal: '호흡 안정화 및 지정 넘버 1절 가사 암기',
        checkedItems: ['호흡 연습', '발성 연습', '가사 암기'],
        actualMinutes: 25,
        bestThing: '가사를 보지 않고 끝까지 노래를 불렀어요.',
        hardThing: '높은 음에서 숨이 조금 빨리 차요.',
        nextGoal: '노래 중간에 숨 쉬는 위치를 표시해 두고 연습하기',
        selfRating: 4,
        attachmentIds: [],
        parentChecked: true,
        createdAt: addDays(today, -1),
      },
    ],
    emotion_records: [
      {
        id: 'emo_seed_1',
        childId,
        date: addDays(today, -1),
        emotion: '기분이 좋아요',
        journal: '친구들과 쉬는 시간에 재미있게 놀고 오늘 미션도 모두 끝내서 기분이 상쾌해요!',
        sharedWithParent: true,
        createdAt: addDays(today, -1),
      },
    ],
    thinking_records: [
      {
        id: 'thk_seed_1',
        childId,
        date: addDays(today, -3),
        question: '내가 학교 교장 선생님이라면 가장 먼저 바꾸고 싶은 것은 무엇인가요?',
        answer: '점심시간에 노래나 춤, 악기를 자유롭게 발표할 수 있는 작은 무대를 운동장 옆에 만들고 싶어요. 그러면 친구들의 숨은 재능을 서로 응원해 줄 수 있을 것 같아요!',
        aiFeedback: {
          praise: '친구들의 재능을 서로 응원하는 따뜻한 학교를 상상하다니 정말 멋진 생각이에요!',
          insight: '모두가 주인공이 될 수 있는 무대를 떠올린 점이 뮤지컬 배우를 꿈꾸는 꿈나무다운 아이디어예요.',
          followUpQuestions: ['무대에 서기 부끄러워하는 친구도 참여할 수 있게 하려면 어떤 방법이 있을까요?', '첫 공연의 주제로 어떤 노래나 이야기를 추천하고 싶나요?'],
        },
        createdAt: addDays(today, -3),
      },
    ],
    speaking_records: [],
    ai_feedback: [],
    parent_messages: [
      {
        id: 'pm_seed_1',
        childId,
        date: addDays(today, -1),
        message: '꿈나무야, 일주일 동안 스스로 약속한 미션을 꾸준히 지켜줘서 정말 대견해! 오늘도 즐겁게 도전해 보자.',
        createdAt: addDays(today, -1),
      },
    ],
    app_settings: {
      animationsEnabled: true,
      soundEnabled: true,
      guardianMode: false,
      pointPolicy: { ...DEFAULT_POINT_POLICY },
    },
    weekly_plan_settings: {
      [childId]: {
        childId,
        restDays: [],
        lastWeekSnapshot: templates,
      },
    },
    demo_sessions: {
      active: true,
      startedAt: nowIso,
      sessionId: `demo_${Date.now()}`,
    },
  };
}
