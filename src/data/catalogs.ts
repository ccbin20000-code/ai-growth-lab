import type { MissionCategory, PointPolicy, StickerDefinition } from '../types/growth';

export const CATEGORY_META: Record<
  MissionCategory,
  { label: string; color: string; bgSoft: string; textClass: string }
> = {
  korean: { label: '국어', color: '#60A5FA', bgSoft: '#EFF6FF', textClass: 'text-blue-600' },
  english: { label: '영어', color: '#34D399', bgSoft: '#ECFDF5', textClass: 'text-emerald-600' },
  math: { label: '수학', color: '#FB923C', bgSoft: '#FFF7ED', textClass: 'text-orange-600' },
  arts: { label: '예체능', color: '#F472B6', bgSoft: '#FDF2F8', textClass: 'text-pink-600' },
  habit: { label: '생활습관', color: '#22C55E', bgSoft: '#F0FDF4', textClass: 'text-green-600' },
  reading: { label: '독서', color: '#60A5FA', bgSoft: '#EFF6FF', textClass: 'text-blue-600' },
  writing: { label: '글쓰기', color: '#8B5CF6', bgSoft: '#EDE9FE', textClass: 'text-violet-600' },
  speaking: { label: '발표', color: '#F59E0B', bgSoft: '#FFFBEB', textClass: 'text-amber-600' },
  thinking: { label: '생각', color: '#6366F1', bgSoft: '#EEF2FF', textClass: 'text-indigo-600' },
  mind: { label: '마음', color: '#EC4899', bgSoft: '#FDF2F8', textClass: 'text-pink-600' },
  dream: { label: '꿈', color: '#8B5CF6', bgSoft: '#EDE9FE', textClass: 'text-violet-600' },
  other: { label: '기타', color: '#64748B', bgSoft: '#F1F5F9', textClass: 'text-slate-600' },
};

export const GRADES = [
  '미취학 아동',
  '초등학교 1학년',
  '초등학교 2학년',
  '초등학교 3학년',
  '초등학교 4학년',
  '초등학교 5학년',
  '초등학교 6학년',
  '중학교 1학년',
  '중학교 2학년',
  '중학교 3학년',
  '고등학교 1학년',
  '고등학교 2학년',
  '고등학교 3학년',
];

export const DREAM_OPTIONS = [
  '의사',
  '간호사',
  '교사',
  '군인',
  '경찰관',
  '소방관',
  '과학자',
  '프로그래머',
  '기업가',
  '유튜버',
  '작가',
  '뮤지컬 배우',
  '영화배우',
  '가수',
  '댄서',
  '음악가',
  '화가',
  '운동선수',
  '디자이너',
  '아직 정하지 않음',
];

export const GROWTH_GOAL_OPTIONS = [
  '학교 공부 잘하기',
  '국어 실력 향상',
  '영어 실력 향상',
  '수학 실력 향상',
  '독서 습관 만들기',
  '글쓰기 실력 향상',
  '발표 자신감 키우기',
  '창의력 향상',
  '집중력 향상',
  '자기주도 학습',
  '시간관리 능력',
  '생활습관 개선',
  '건강과 체력 향상',
  '예체능 실력 향상',
  '대회 준비',
  '공연 준비',
  '오디션 준비',
  '친구와 잘 지내기',
  '감정 표현',
  '장래 희망 준비',
];

export const SUBJECT_OPTIONS = ['국어', '영어', '수학', '과학', '사회', '역사', '한자', '코딩'];

export const ARTS_CATALOG: Record<'음악' | '공연' | '미술 및 창작' | '체육' | '기타', string[]> = {
  음악: ['보컬', '성악', '피아노', '바이올린', '첼로', '기타', '드럼', '플루트', '작곡'],
  공연: ['뮤지컬', '연기', '댄스', '발레', '현대무용', '방송댄스', '스피치', '오디션 준비'],
  '미술 및 창작': ['미술', '드로잉', '디자인', '웹툰', '사진', '영상 제작', '공예'],
  체육: ['태권도', '축구', '농구', '야구', '수영', '배드민턴', '테니스', '체조', '피겨스케이팅', '줄넘기', '육상'],
  기타: ['코딩', '로봇', '바둑', '체스', '과학 탐구'],
};

export const ARTS_CHECKLISTS: Record<string, string[]> = {
  뮤지컬: ['호흡 연습', '발성 연습', '뮤지컬 넘버 연습', '가사 암기', '감정 표현', '무대 표현', '대사 연습', '공연 준비', '오디션 준비'],
  보컬: ['호흡', '발성', '음정', '리듬', '지정곡 연습', '녹음 및 자기평가'],
  댄스: ['준비운동', '스트레칭', '기본기', '안무 암기', '안무 복습', '리듬과 표현력', '연습 영상 복기'],
  연기: ['대사 암기', '발음', '감정 표현', '표정 연습', '자유연기', '지정연기', '자기소개', '오디션 준비'],
  악기: ['악보 읽기', '기본기 연습', '지정곡 연습', '어려운 부분 반복', '연주시간 기록', '자기평가'],
  피아노: ['악보 읽기', '손가락 기본기', '지정곡 연습', '어려운 마디 반복', '박자 맞추기', '자기평가'],
  미술: ['기초 드로잉', '색채 연습', '작품 구상', '자유 창작', '작품 감상', '포트폴리오'],
  체육: ['준비운동', '기본기 연습', '종목별 기술 연습', '체력 활동', '훈련시간 기록', '훈련일지'],
};

export const HABIT_OPTIONS = [
  '아침에 스스로 일어나기',
  '이불 정리',
  '학교 준비물 챙기기',
  '숙제 완료',
  '독서',
  '책상 정리',
  '방 정리',
  '양치질',
  '부모님 도와드리기',
  '운동',
  '스트레칭',
  '스마트폰 사용시간 지키기',
  '감사한 마음 표현하기',
  '시간 약속 지키기',
  '일기 쓰기',
  '정해진 시간에 취침하기',
];

export const DEFAULT_POINT_POLICY: PointPolicy = {
  korean: 20,
  english: 20,
  math: 30,
  reading: 20,
  diary: 30,
  writingRevision: 20,
  thinking: 20,
  speaking: 30,
  mind: 10,
  arts: 30,
  habit: 10,
  special: 30,
  dailyAllBonus: 50,
  weeklyAllBonus: 100,
  monthlyGoalBonus: 500,
};

export const PRAISE_MESSAGES = [
  '참 잘했어요!',
  '오늘도 한 뼘 성장했어요!',
  '너의 노력이 빛나고 있어!',
  '꿈에 한 걸음 더 가까워졌어요!',
  '스스로 해냈구나!',
  '꾸준히 노력하는 모습이 멋져요!',
  '오늘의 도전을 성공했어요!',
  '오늘의 작은 노력이 미래의 꿈을 만들어요!',
  '어제보다 더 성장했어요!',
  '네가 자랑스러워!',
];

export function pickRandomPraise(): string {
  return PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
}

export const STICKER_CATALOG: StickerDefinition[] = [
  { id: 'st_good_job', name: '참 잘했어요', description: '첫 미션을 스스로 완료했어요.', conditionText: '미션 1회 이상 완료', accentColor: '#8B5CF6', symbol: '★' },
  { id: 'st_shining_effort', name: '빛나는 노력상', description: '하루 필수 미션을 모두 해냈어요.', conditionText: '일일 필수 미션 전체 완료', accentColor: '#FBBF24', symbol: '☀' },
  { id: 'st_cool_challenge', name: '멋진 도전상', description: '새로운 목표나 특별 미션에 도전했어요.', conditionText: '선택/특별 미션 완료', accentColor: '#F472B6', symbol: '⚡' },
  { id: 'st_korean_dr', name: '국어 박사', description: '국어 미션이나 국어 연구소를 꾸준히 실천했어요.', conditionText: '국어 활동 3회 이상', accentColor: '#60A5FA', symbol: '가' },
  { id: 'st_english_champ', name: '영어 챔피언', description: '영어 단어와 문장 연습을 즐겁게 실천했어요.', conditionText: '영어 활동 3회 이상', accentColor: '#34D399', symbol: 'A' },
  { id: 'st_math_challenger', name: '수학 도전자', description: '끝까지 생각하며 수학 문제를 풀어냈어요.', conditionText: '수학 활동 3회 이상', accentColor: '#FB923C', symbol: '+' },
  { id: 'st_reading_king', name: '독서왕', description: '책과 함께 생각하는 시간을 쌓았어요.', conditionText: '독서 활동 3회 이상', accentColor: '#3B82F6', symbol: '책' },
  { id: 'st_writing_dr', name: '글쓰기 박사', description: '자신의 생각을 멋진 글로 표현했어요.', conditionText: '글쓰기 연구소 기록 1회 이상', accentColor: '#8B5CF6', symbol: '글' },
  { id: 'st_speaking_king', name: '발표왕', description: '또박또박 자신의 생각을 발표했어요.', conditionText: '발표 연구소 연습 1회 이상', accentColor: '#F59E0B', symbol: '말' },
  { id: 'st_practice_king', name: '연습왕', description: '예체능 연습을 성실하게 해냈어요.', conditionText: '예체능 연습 3회 이상', accentColor: '#F472B6', symbol: '♪' },
  { id: 'st_musical_star', name: '뮤지컬 꿈나무', description: '꿈을 향해 노래·춤·연기 연습을 이어가요.', conditionText: '꿈/예체능 활동 5회 이상', accentColor: '#EC4899', symbol: '♫' },
  { id: 'st_consistency', name: '꾸준함의 달인', description: '포기하지 않고 여러 날 미션을 실천했어요.', conditionText: '누적 완료 미션 15회 이상', accentColor: '#22C55E', symbol: '∞' },
  { id: 'st_habit_award', name: '생활습관 우수상', description: '바른 생활습관을 스스로 지켰어요.', conditionText: '생활습관 미션 5회 이상', accentColor: '#10B981', symbol: '✓' },
  { id: 'st_courage_retry', name: '다시 도전한 용기상', description: '오답노트나 글 수정으로 다시 도전했어요.', conditionText: '오답 재도전 또는 글 수정 완료', accentColor: '#6366F1', symbol: '↺' },
  { id: 'st_growth_champ', name: '성장 챔피언', description: '성장 레벨 4 이상에 도달했어요.', conditionText: '누적 3,000 XP 달성', accentColor: '#8B5CF6', symbol: '♛' },
  { id: 'st_streak_3', name: '3일 연속 도전', description: '3일 연속으로 성장 발자국을 남겼어요.', conditionText: '3일 연속 활동', accentColor: '#F59E0B', symbol: '3D' },
  { id: 'st_streak_7', name: '7일 연속 도전', description: '일주일 내내 꾸준히 성장했어요.', conditionText: '7일 연속 활동', accentColor: '#EA580C', symbol: '7D' },
  { id: 'st_streak_30', name: '30일 성장 도전', description: '한 달 동안 빛나는 꾸준함을 보여주었어요.', conditionText: '30일 연속 활동', accentColor: '#7C3AED', symbol: '30D' },
  { id: 'st_first_wish', name: '첫 소원 달성', description: '열심히 모은 GP로 첫 소원을 이루었어요.', conditionText: '보상 교환 승인 1회 이상', accentColor: '#FBBF24', symbol: '♥' },
  { id: 'st_parent_special', name: '부모님의 특별 칭찬', description: '부모님이 마음을 담아 특별 칭찬을 보내주셨어요.', conditionText: '부모님 특별 칭찬 수신', accentColor: '#EC4899', symbol: '✿' },
];

export const DEFAULT_WISH_PRESETS = [
  { title: '좋아하는 간식', icon: '🍪', requiredGp: 300, reason: '열심히 공부한 날 달콤한 간식을 먹고 싶어요.', targetPeriod: '1주일' },
  { title: '원하는 메뉴 선택', icon: '🍕', requiredGp: 500, reason: '가족 저녁 메뉴를 내가 골라보고 싶어요.', targetPeriod: '2주일' },
  { title: '가족 보드게임', icon: '🎲', requiredGp: 700, reason: '주말에 가족 모두가 함께 보드게임을 하고 싶어요.', targetPeriod: '2주일' },
  { title: '갖고 싶은 책', icon: '📚', requiredGp: 1000, reason: '읽고 싶었던 이야기책을 직접 고르고 싶어요.', targetPeriod: '3주일' },
  { title: '가족 외출', icon: '🎡', requiredGp: 1500, reason: '주말에 가족과 나들이를 가고 싶어요.', targetPeriod: '1개월' },
  { title: '영화관 가기', icon: '🎬', requiredGp: 2000, reason: '기대하던 애니메이션 영화를 큰 화면으로 보고 싶어요.', targetPeriod: '1개월' },
  { title: '원하는 소품', icon: '🎀', requiredGp: 3000, reason: '연습실과 책상에 놓을 멋진 소품을 갖고 싶어요.', targetPeriod: '2개월' },
  { title: '뮤지컬 관람', icon: '🎭', requiredGp: 5000, reason: '무대 위 배우들의 노래와 연기를 직접 보며 꿈을 키우고 싶어요!', targetPeriod: '3개월' },
  { title: '놀이공원 방문', icon: '🎢', requiredGp: 7000, reason: '가족과 함께 신나는 하루를 보내고 싶어요.', targetPeriod: '4개월' },
  { title: '특별한 소원', icon: '🌟', requiredGp: 10000, reason: '부모님과 함께 정하는 나만의 아주 특별한 소원이에요.', targetPeriod: '6개월' },
];

export const THINKING_PROMPTS = [
  '내가 학교 교장 선생님이라면 가장 먼저 바꾸고 싶은 것은 무엇인가요?',
  '스마트폰이 없는 하루를 보낸다면 어떤 재미있는 놀이를 만들 수 있을까요?',
  '친구가 발표를 앞두고 너무 떨고 있다면 어떤 말로 응원해 줄까요?',
  '세상에 없는 나만의 발명품을 하나 만든다면 어떤 물건을 만들고 싶나요?',
  '10년 후의 나는 어떤 모습으로 하루를 보내고 있을까요?',
  '오늘 하루 중 가장 미소 지었던 순간은 언제였나요?',
  '내가 동화 속 주인공이라면 어떤 모험을 떠나고 싶나요?',
];

export const WRITING_GENRES = [
  '생활일기',
  '독서감상문',
  '영화감상문',
  '공연감상문',
  '기행문',
  '편지',
  '주장하는 글',
  '상상 글쓰기',
  '자유 글쓰기',
];

export const SPEAKING_TOPICS = [
  { id: 'intro30', label: '30초 자기소개', targetSec: 30 },
  { id: 'intro60', label: '1분 자기소개', targetSec: 60 },
  { id: 'free', label: '자유 발표', targetSec: 60 },
  { id: 'school', label: '학교 발표', targetSec: 90 },
  { id: 'debate', label: '토론 주장 말하기', targetSec: 90 },
  { id: 'election', label: '학생회 선거 연설', targetSec: 90 },
  { id: 'audition', label: '오디션 자기소개', targetSec: 45 },
  { id: 'interview', label: '면접 답변 연습', targetSec: 60 },
];

export const EMOTION_OPTIONS = [
  { id: 'very_happy', label: '매우 행복해요', icon: '😄', tone: 'bg-amber-50 border-amber-200 text-amber-800' },
  { id: 'good', label: '기분이 좋아요', icon: '😊', tone: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
  { id: 'normal', label: '평범해요', icon: '🙂', tone: 'bg-slate-50 border-slate-200 text-slate-700' },
  { id: 'sad', label: '조금 슬퍼요', icon: '😢', tone: 'bg-blue-50 border-blue-200 text-blue-800' },
  { id: 'angry', label: '화가 나요', icon: '😠', tone: 'bg-rose-50 border-rose-200 text-rose-800' },
  { id: 'worried', label: '걱정돼요', icon: '😟', tone: 'bg-violet-50 border-violet-200 text-violet-800' },
  { id: 'tired', label: '피곤해요', icon: '😴', tone: 'bg-indigo-50 border-indigo-200 text-indigo-800' },
  { id: 'nervous', label: '긴장돼요', icon: '😬', tone: 'bg-orange-50 border-orange-200 text-orange-800' },
];
