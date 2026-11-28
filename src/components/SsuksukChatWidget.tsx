import React, { useMemo, useState } from 'react';
import { Loader2, MessageCircle, Send, X, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { callGeminiApi, getAiErrorLabel } from '../lib/geminiClient';
import { getLevelInfo } from '../lib/gamification';
import { SsuksukAvatar } from './SsuksukCharacter';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
  sourceLabel?: string;
}

const CHILD_QUICK_PROMPTS = [
  '오늘 무엇을 공부하면 좋을까?',
  '영어 단어를 쉽게 외우고 싶어.',
  '수학 문제의 힌트를 알려줘.',
  '일기를 어떻게 시작할까?',
  '뮤지컬 연습계획을 만들어줘.',
  '오늘 미션을 완료하지 못했어.',
  '내 소원까지 포인트가 얼마나 남았어?',
];

const PARENT_QUICK_PROMPTS = [
  '이번 주 우리 아이의 활동을 분석해 줘.',
  '다음 주 미션을 추천해 줘.',
  '우리 아이에게 효과적인 칭찬 방법은?',
  '영어 공부를 재미있게 지도하는 방법은?',
  '학습량을 어떻게 조절하면 좋을까?',
];

export const SsuksukChatWidget: React.FC = () => {
  const { activeChild, state, todayKst, getMissionsForDate, aiHealth } = useApp();
  const [open, setOpen] = useState(false);
  const [chatMode, setChatMode] = useState<'child' | 'parent'>(state.app_settings.guardianMode ? 'parent' : 'child');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `안녕, ${activeChild.nickname}! 나는 AI 성장 도우미 쑥쑥이야. 오늘 공부나 연습, 글쓰기, 소원 포인트에 대해 궁금한 점이 있으면 편하게 물어봐!`,
    },
  ]);

  const levelInfo = useMemo(() => getLevelInfo(activeChild.xp), [activeChild.xp]);

  const contextPayload = useMemo(() => {
    const todayData = getMissionsForDate(todayKst);
    const totalToday = todayData.templates.length;
    const doneToday = todayData.templates.filter((t) => {
      const r = todayData.records[t.id];
      return r && (r.status === 'completed' || r.status === 'approved');
    }).length;

    const childWishes = state.wishes
      .filter((w) => w.childId === activeChild.id)
      .sort((a, b) => a.requiredGp - b.requiredGp);
    const nextWish = childWishes.find((w) => w.requiredGp > activeChild.gp) ?? childWishes[0];
    const recentLogs = state.activity_logs
      .filter((l) => l.childId === activeChild.id)
      .slice(0, 12)
      .map((l) => ({ date: l.date, category: l.category, title: l.title, minutes: l.minutes }));

    return {
      nickname: activeChild.nickname,
      grade: activeChild.grade,
      dream: activeChild.dream,
      gp: activeChild.gp,
      xp: activeChild.xp,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
      streakDays: activeChild.streakDays,
      todayDateKst: todayKst,
      todayMissionsTotal: totalToday,
      todayMissionsDone: doneToday,
      todayCompletionRate: totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0,
      nextWish: nextWish
        ? {
            title: nextWish.title,
            requiredGp: nextWish.requiredGp,
            remainingGp: Math.max(0, nextWish.requiredGp - activeChild.gp),
          }
        : null,
      recentActivities: recentLogs,
    };
  }, [activeChild, levelInfo, state.wishes, state.activity_logs, todayKst, getMissionsForDate]);

  const buildLocalDataReply = (topic: 'missions' | 'wish' | 'summary'): string => {
    if (topic === 'missions') {
      return `${activeChild.nickname}의 오늘(${todayKst}) 미션 현황이에요.\n• 완료한 미션: ${contextPayload.todayMissionsDone} / ${contextPayload.todayMissionsTotal}개 (${contextPayload.todayCompletionRate}%)\n• 현재 연속 도전: ${contextPayload.streakDays}일\n'오늘의 성장 미션' 메뉴에서 사진 없이 바로 완료 체크할 수 있어요!`;
    }
    if (topic === 'wish') {
      const nw = contextPayload.nextWish;
      if (!nw) {
        return `현재 보유 포인트는 ${activeChild.gp.toLocaleString()} GP예요. '나의 소원 상점'에서 부모님과 함께 첫 소원을 등록해 보세요!`;
      }
      return nw.remainingGp === 0
        ? `현재 ${activeChild.gp.toLocaleString()} GP를 모았어요! 목표 소원 '${nw.title}'(${nw.requiredGp.toLocaleString()} GP)을 바로 교환 신청할 수 있어요.`
        : `현재 ${activeChild.gp.toLocaleString()} GP를 모았고, 목표 소원 '${nw.title}'(${nw.requiredGp.toLocaleString()} GP)까지 ${nw.remainingGp.toLocaleString()} GP 남았어요!`;
    }
    return `${activeChild.nickname} (${activeChild.grade}) 성장 요약\n• 성장 레벨: LEVEL ${levelInfo.level} (${levelInfo.title})\n• 보유 포인트: ${activeChild.gp.toLocaleString()} GP · 누적 경험치: ${activeChild.xp.toLocaleString()} XP\n• 최근 저장 활동: ${contextPayload.recentActivities.length}건\n기본 국어·영어·수학 학습 문제와 타이머, 성장 리포트는 언제든 이용하실 수 있어요.`;
  };

  const handleBasicInfoReply = (label: string, topic: 'missions' | 'wish' | 'summary') => {
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: 'user', text: label },
      {
        id: `b_${Date.now() + 1}`,
        role: 'assistant',
        text: buildLocalDataReply(topic),
        sourceLabel: '기본 데이터 안내 (프로그램 계산 · AI 생성 아님)',
      },
    ]);
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMsg = { id: `u_${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    const res = await callGeminiApi('chat', {
      mode: chatMode,
      message: text,
      context: contextPayload,
      history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
    });

    if (res.ok && res.text) {
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: 'assistant', text: res.text!, sourceLabel: 'AI 응답' },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: res.error || '현재 AI 학습 서비스가 연결되어 있지 않습니다. 기본 학습 기능은 정상적으로 이용하실 수 있습니다.',
          sourceLabel: getAiErrorLabel(res.code),
          isError: true,
        },
      ]);
    }
    setLoading(false);
  };

  const quickPrompts = chatMode === 'parent' ? PARENT_QUICK_PROMPTS : CHILD_QUICK_PROMPTS;

  return (
    <div className="no-print">
      {/* Floating launcher button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="AI 성장 도우미 쑥쑥이 열기"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[#8B5CF6] text-white shadow-lg shadow-violet-500/30 hover:bg-violet-600 transition-colors min-h-[48px]"
        >
          <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center overflow-hidden">
            <SsuksukAvatar stage={levelInfo.treeStage} size={34} />
          </span>
          <span className="text-sm font-semibold whitespace-nowrap">쑥쑥이 AI 도우미</span>
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-20 md:bottom-6 right-3 md:right-6 z-50 w-[calc(100vw-1.5rem)] max-w-md h-[min(74vh,580px)] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 bg-[#F8FAFC]">
            <div className="flex items-center gap-2.5 min-w-0">
              <SsuksukAvatar stage={levelInfo.treeStage} size={40} className="shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1E293B] truncate">성장 도우미 쑥쑥이</p>
                <p className="text-xs text-slate-500 truncate">
                  {aiHealth.aiAvailable
                    ? `AI 연결됨 · ${activeChild.nickname}`
                    : aiHealth.statusCode === 'TERMS_RESTRICTED'
                    ? '기본 안내 모드 (아동 보호 약관 적용)'
                    : '기본 안내 모드 (AI 미연결)'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="채팅 닫기"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-200/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mode switch */}
          <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="inline-flex p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setChatMode('child')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  chatMode === 'child' ? 'bg-white text-[#8B5CF6] shadow-sm' : 'text-slate-600'
                }`}
              >
                아이 모드
              </button>
              <button
                type="button"
                onClick={() => setChatMode('parent')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  chatMode === 'parent' ? 'bg-white text-[#8B5CF6] shadow-sm' : 'text-slate-600'
                }`}
              >
                학부모 모드
              </button>
            </div>
            <span className="text-[11px] text-slate-500 font-num">
              {activeChild.gp.toLocaleString()} GP · LV.{levelInfo.level}
            </span>
          </div>

          {!aiHealth.aiAvailable && (
            <div className="mx-4 mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{aiHealth.message}</span>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#8B5CF6] text-white'
                      : m.isError
                      ? 'bg-amber-50 border border-amber-200 text-amber-900'
                      : 'bg-slate-100 text-[#1E293B]'
                  }`}
                >
                  {m.sourceLabel && (
                    <p className="text-[10px] font-bold opacity-75 mb-1">{m.sourceLabel}</p>
                  )}
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 text-slate-600 rounded-2xl px-3.5 py-2.5 text-sm inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#8B5CF6]" />
                  <span>쑥쑥이가 확인하고 있어요...</span>
                </div>
              </div>
            )}
          </div>

          {/* Basic local data shortcuts (explicitly non-AI) + Quick prompts */}
          <div className="px-4 py-2 border-t border-slate-100 overflow-x-auto flex gap-1.5">
            <button
              type="button"
              onClick={() => handleBasicInfoReply('오늘 미션 현황 알려줘', 'missions')}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              오늘 미션 현황
            </button>
            <button
              type="button"
              onClick={() => handleBasicInfoReply('소원 포인트 얼마나 남았어?', 'wish')}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              남은 소원 포인트
            </button>
            <button
              type="button"
              onClick={() => handleBasicInfoReply('내 성장 요약 보여줘', 'summary')}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap shrink-0"
            >
              내 성장 요약
            </button>
            {aiHealth.aiAvailable &&
              quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                  className="px-3 py-1.5 text-xs font-medium rounded-xl bg-[#EDE9FE] text-[#6D28D9] hover:bg-violet-200 transition-colors whitespace-nowrap shrink-0"
                >
                  {q}
                </button>
              ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={chatMode === 'parent' ? '자녀 학습·칭찬 방법을 물어보세요...' : '쑥쑥이에게 궁금한 점을 물어봐!'}
              maxLength={400}
              className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/30 focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="메시지 보내기"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center hover:bg-violet-600 disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
