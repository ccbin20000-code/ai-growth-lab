import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Gift,
  Music,
  Sliders,
  Sparkles,
  Sprout,
} from 'lucide-react';
import { GrowthTreeVisual, SsuksukAvatar } from '../components/SsuksukCharacter';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { enterDemoMode } = useApp();
  const navigate = useNavigate();

  const handleStartDemo = () => {
    enterDemoMode();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="text-base sm:text-lg font-bold tracking-tight text-[#1E293B] whitespace-nowrap shrink-0">
            AI 우리 아이 성장 연구소
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0">
              주요 기능
            </a>
            <a href="#rewards" className="hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0">
              성장 포인트
            </a>
            <Link to="/about" className="hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0">
              서비스 소개
            </Link>
            <Link to="/privacy" className="hover:text-[#8B5CF6] transition-colors whitespace-nowrap shrink-0">
              개인정보 안내
            </Link>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleStartDemo}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#8B5CF6] rounded-xl hover:bg-violet-600 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              공모전 체험하기
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-4">
                <span className="font-display font-bold text-[#8B5CF6]">AI GROWTH LAB</span>
                <span aria-hidden="true">·</span>
                <span>BIN.AI.STUDIO</span>
                <span aria-hidden="true">·</span>
                <span>2026 세종사이버대학교 AI학과 공모전 출품작</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1E293B] leading-[1.22] max-w-2xl">
                공부도, 꿈도, 습관도 매일 한 뼘씩 성장합니다.
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                하루의 노력이 별이 되고, 모인 별이 꿈이 됩니다.
                <br className="hidden sm:inline" /> 국어·영어·수학 교과 학습부터 예체능 연습과 생활습관까지,
                부모님과 아이가 함께 요일별 미션을 만들고 AI 도우미 쑥쑥이와 자기주도 성장을 이어가세요.
              </p>

              {/* 4 Required Action Buttons (공모전 체험하기 most prominent) */}
              <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleStartDemo}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#8B5CF6] text-white text-base font-bold shadow-lg shadow-violet-500/25 hover:bg-violet-600 transition-colors min-h-[52px] whitespace-nowrap"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>회원가입 없이 공모전 체험하기</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to="/onboarding"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-[#1E293B] border border-slate-200 text-sm font-semibold hover:bg-slate-50 transition-colors min-h-[52px] whitespace-nowrap"
                >
                  처음 시작하기
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-2xl bg-white text-slate-700 border border-slate-200 text-sm font-semibold hover:bg-slate-50 transition-colors min-h-[52px] whitespace-nowrap"
                >
                  로그인
                </Link>

                <Link
                  to="/about"
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-2xl text-slate-600 hover:text-[#8B5CF6] hover:bg-[#EDE9FE]/50 text-sm font-semibold transition-colors min-h-[52px] whitespace-nowrap"
                >
                  서비스 소개
                </Link>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                체험 모드에서는 가상 프로필(꿈나무 · 초등학교 5학년 · 뮤지컬 배우 지망)로 모든 기능을 즉시 체험할 수 있습니다.
              </p>
            </div>

            {/* Right Visual Showcase */}
            <div className="lg:col-span-5">
              <div className="h-full rounded-3xl bg-white border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
                <div className="flex items-center gap-3.5">
                  <SsuksukAvatar stage={4} size={64} className="shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#8B5CF6]">AI 성장 도우미 쑥쑥이</p>
                    <h2 className="text-lg font-bold text-[#1E293B]">안녕! 오늘도 한 뼘 자라볼까?</h2>
                    <p className="text-xs text-slate-500 mt-0.5">씨앗 → 새싹 → 어린 나무 → 성장 나무 → 꿈의 나무</p>
                  </div>
                </div>

                <div className="my-2">
                  <GrowthTreeVisual
                    stage={4}
                    stageName="성장 나무"
                    level={4}
                    xp={3850}
                    progressPercent={42}
                    compact
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
                  <div>
                    <p className="text-xs text-slate-500">보유 포인트</p>
                    <p className="text-base font-bold font-num text-[#8B5CF6] mt-0.5">1,250 GP</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">연속 도전</p>
                    <p className="text-base font-bold font-num text-[#22C55E] mt-0.5">7일</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">목표 소원</p>
                    <p className="text-sm font-bold text-[#1E293B] mt-0.5">뮤지컬 관람</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section id="features" className="bg-white border-y border-slate-200/80 py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#8B5CF6]">통합 성장 관리 시스템</p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1E293B]">
                교과 학습, 예체능 연습, 생활습관을 한곳에서
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                AI가 아이의 공부를 대신하지 않습니다. 스스로 계획하고 실천하며 생각하는 힘을 기르도록 돕습니다.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-5">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#60A5FA] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E293B]">교과 학습 연구소</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  국어 독해·어휘, 꿈 연계 영어 단어·발음 듣기, 단계별 힌트 수학 연산과 오답노트까지 지원합니다.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-5">
                <div className="w-11 h-11 rounded-xl bg-pink-50 text-[#F472B6] flex items-center justify-center">
                  <Music className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E293B]">예체능 활동 관리</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  뮤지컬·보컬·댄스·연기·악기·미술·체육 등 선택한 분야의 연습 체크리스트와 타이머를 통합 관리합니다.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-5">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#22C55E] flex items-center justify-center">
                  <Sprout className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E293B]">생활습관 · 마음 · 꿈</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  학교 준비, 정리정돈, 독서, 글쓰기, 발표, 감정 기록과 장래 희망 교과 연계 활동을 매일 실천합니다.
                </p>
              </div>

              <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-5">
                <div className="w-11 h-11 rounded-xl bg-[#EDE9FE] text-[#8B5CF6] flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#1E293B]">요일별 독립 미션 설정</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  월요일부터 일요일까지 서로 다른 미션을 자유롭게 구성하고, 사진 없이도 간편하게 완료 체크합니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Growth Points & Wish Shop Intro */}
        <section id="rewards" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#FBBF24] flex items-center justify-center">
                <Coins className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#1E293B]">GP & XP 이중 성장 포인트</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                미션을 완료하면 보상 교환용 GP와 누적 성장 경험치 XP가 함께 쌓입니다. 소원을 이루기 위해 GP를 사용해도 XP와 성장 나무 레벨은 그대로 유지됩니다.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#8B5CF6] flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#1E293B]">부모님과 약속한 나의 소원 상점</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                좋아하는 간식부터 가족 보드게임, 뮤지컬 관람까지 부모님과 약속한 실제 보상을 등록하고, 승인 절차를 거쳐 안전하게 소원을 이룹니다.
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#22C55E] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#1E293B]">20종 칭찬 스티커 & AI 학부모 코칭</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                실제 활동기록을 바탕으로 칭찬 스티커와 주간·월간 성장 리포트를 생성하고, Gemini AI가 학부모님을 위한 맞춤 칭찬과 대화 질문을 제안합니다.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-3xl bg-[#1E293B] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-violet-300">바로 실행되는 웹 애플리케이션</p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold">
                지금 바로 꿈나무의 하루 미션을 완료해 보세요
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">
                미션 체크, 선택적 사진 첨부, 학습 타이머, 소원 상점, 학부모 승인, Gemini AI 연구소까지 모두 작동합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleStartDemo}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#8B5CF6] hover:bg-violet-500 text-white font-bold text-sm transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              공모전 체험 시작하기
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>AI 우리 아이 성장 연구소 (AI GROWTH LAB) · Developed by BIN.AI.STUDIO</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-[#8B5CF6]">작품 소개</Link>
            <Link to="/privacy" className="hover:text-[#8B5CF6]">개인정보 보호 안내</Link>
            <Link to="/demo" className="hover:text-[#8B5CF6]">공모전 체험</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
