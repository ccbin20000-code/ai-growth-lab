import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Gift,
  Heart,
  Home,
  Info,
  Languages,
  LayoutGrid,
  Lightbulb,
  Menu,
  Mic,
  Music,
  PenLine,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sprout,
  TreeDeciduous,
  UserCog,
  X,
  Calculator,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLevelInfo } from '../lib/gamification';
import { CelebrationModal } from './CelebrationModal';
import { SsuksukAvatar } from './SsuksukCharacter';
import { SsuksukChatWidget } from './SsuksukChatWidget';

interface NavGroup {
  title: string;
  items: Array<{ to: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }>;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, activeChild, pendingApprovalCount, setGuardianMode } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const levelInfo = getLevelInfo(activeChild.xp);

  const navGroups: NavGroup[] = [
    {
      title: '성장 핵심',
      items: [
        { to: '/dashboard', label: '메인 대시보드', icon: Home },
        { to: '/missions', label: '오늘의 성장 미션', icon: CheckCircle2 },
        { to: '/mission-settings', label: '미션 설정 연구소', icon: Sliders },
        { to: '/weekly-plan', label: '주간 미션 계획표', icon: LayoutGrid },
        { to: '/timer', label: '학습 · 연습 타이머', icon: Clock },
      ],
    },
    {
      title: 'AI 성장 연구소',
      items: [
        { to: '/study/korean', label: 'AI 국어 연구소', icon: BookOpen },
        { to: '/study/english', label: 'AI 영어 연구소', icon: Languages },
        { to: '/study/math', label: 'AI 수학 연구소', icon: Calculator },
        { to: '/practice', label: 'AI 예체능 연구소', icon: Music },
        { to: '/writing', label: 'AI 글쓰기 연구소', icon: PenLine },
        { to: '/thinking', label: 'AI 생각 연구소', icon: Lightbulb },
        { to: '/speaking', label: 'AI 발표 연구소', icon: Mic },
        { to: '/mind', label: 'AI 마음 연구소', icon: Heart },
        { to: '/dream', label: 'AI 꿈 연구소', icon: Compass },
        { to: '/habits', label: '생활습관 관리', icon: Sprout },
      ],
    },
    {
      title: '포인트 · 보상 · 기록',
      items: [
        { to: '/wishes', label: '나의 소원 상점', icon: Gift },
        { to: '/stickers', label: '칭찬 스티커 20종', icon: Award },
        { to: '/levels', label: '성장 레벨 · 나무', icon: TreeDeciduous },
        { to: '/points', label: '포인트 내역', icon: Coins },
        { to: '/calendar', label: '성장 달력', icon: Calendar },
        { to: '/reports', label: '성장 리포트', icon: BarChart3 },
      ],
    },
    {
      title: '학부모 · 설정',
      items: [
        { to: '/parent', label: '학부모 관리', icon: UserCog, badge: pendingApprovalCount },
        { to: '/parent/approvals', label: '승인 관리', icon: ShieldCheck },
        { to: '/parent/rewards', label: '보상 관리', icon: Gift },
        { to: '/parent/coaching', label: 'AI 학부모 코칭', icon: Sparkles },
        { to: '/settings', label: '환경설정', icon: Settings },
        { to: '/about', label: '작품 소개', icon: Info },
        { to: '/privacy', label: '개인정보 보호 안내', icon: Shield },
      ],
    },
  ];

  const mobileTabs = [
    { to: '/dashboard', label: '홈', icon: Home },
    { to: '/missions', label: '미션', icon: CheckCircle2 },
    { to: '/timer', label: '타이머', icon: Clock },
    { to: '/wishes', label: '소원', icon: Gift },
    { to: '/reports', label: '성장기록', icon: BarChart3 },
  ];

  const handleParentToggle = () => {
    const next = !state.app_settings.guardianMode;
    setGuardianMode(next);
    if (next) {
      navigate('/parent');
    } else if (location.pathname.startsWith('/parent')) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30 no-print">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <SsuksukAvatar stage={levelInfo.treeStage} size={38} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#1E293B] truncate">AI 우리 아이 성장 연구소</p>
              <p className="text-[11px] text-slate-500 font-display tracking-wide">AI GROWTH LAB</p>
            </div>
          </Link>
        </div>

        {/* Active Child Summary */}
        <div className="px-4 py-3 border-b border-slate-100 bg-[#F8FAFC]/80">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-[#1E293B]">{activeChild.nickname}</span>
            <span className="font-num font-semibold text-[#8B5CF6]">{activeChild.gp.toLocaleString()} GP</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
            {activeChild.grade} · LV.{levelInfo.level} {levelInfo.title}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400">{group.title}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/parent'}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                            isActive
                              ? 'bg-[#EDE9FE] text-[#6D28D9]'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-[#1E293B]'
                          }`
                        }
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="font-num text-xs font-bold text-[#8B5CF6]">{item.badge}</span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 text-center">
          BIN.AI.STUDIO · 2026 세종사이버대 AI 공모전
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Top Bar (<= 52px on mobile to honor 15% sticky budget with bottom nav) */}
        <header className="sticky top-0 z-30 h-13 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="전체 메뉴 열기"
              className="lg:hidden min-w-[40px] min-h-[40px] -ml-1.5 rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/dashboard" className="lg:hidden text-sm font-bold text-[#1E293B] truncate">
              AI 성장 연구소
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 min-w-0">
              {state.mode === 'demo' && (
                <span className="font-semibold text-[#6D28D9] whitespace-nowrap">공모전 체험 모드</span>
              )}
              {state.mode === 'demo' && <span aria-hidden="true">·</span>}
              <span className="truncate">
                {activeChild.nickname} ({activeChild.grade}) · 꿈: {activeChild.dream}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/mission-settings"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              <Sliders className="w-3.5 h-3.5 text-[#8B5CF6]" />
              미션 설정 연구소
            </Link>
            <button
              type="button"
              onClick={handleParentToggle}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                state.app_settings.guardianMode
                  ? 'bg-[#1E293B] text-white'
                  : 'bg-[#EDE9FE] text-[#6D28D9] hover:bg-violet-200/80'
              }`}
            >
              <UserCog className="w-3.5 h-3.5" />
              <span>{state.app_settings.guardianMode ? '아이 화면으로' : '학부모 관리'}</span>
              {pendingApprovalCount > 0 && (
                <span className="font-num ml-0.5 font-bold">({pendingApprovalCount})</span>
              )}
            </button>
          </div>
        </header>

        {/* Demo Mode Slim Notice Bar (scrolls with content, non-sticky so it doesn't eat sticky budget) */}
        {state.mode === 'demo' && (
          <div className="bg-[#EDE9FE]/70 border-b border-violet-200/70 px-4 lg:px-8 py-2 text-xs text-[#5B21B6] flex flex-wrap items-center justify-between gap-2 no-print">
            <span>
              <strong>공모전 체험 모드</strong> · 체험용 초기 데이터(꿈나무 · 초5 · 뮤지컬 배우)로 브라우저에 저장되며 다른 기기와 자동 동기화되지 않습니다.
            </span>
            <Link to="/settings" className="font-semibold underline underline-offset-2 hover:text-[#4C1D95] whitespace-nowrap">
              체험 데이터 관리
            </Link>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Full Menu Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SsuksukAvatar stage={levelInfo.treeStage} size={32} />
                <span className="text-sm font-bold text-[#1E293B]">전체 메뉴</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="메뉴 닫기"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {navGroups.map((group) => (
                <div key={group.title}>
                  <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400">{group.title}</p>
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.to === '/parent'}
                            onClick={() => setDrawerOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium ${
                                isActive ? 'bg-[#EDE9FE] text-[#6D28D9]' : 'text-slate-700 hover:bg-slate-100'
                              }`
                            }
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 shrink-0" />
                              <span>{item.label}</span>
                            </span>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="font-num text-xs font-bold text-[#8B5CF6]">{item.badge}</span>
                            )}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation (5 items: 홈 | 미션 | 타이머 | 소원 | 성장기록) */}
      <nav
        aria-label="모바일 하단 메뉴"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe no-print"
      >
        <div className="grid grid-cols-5 h-15">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[#8B5CF6]' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Global Celebration & Floating Ssuksuk Chat */}
      <CelebrationModal />
      <SsuksukChatWidget />
    </div>
  );
};
