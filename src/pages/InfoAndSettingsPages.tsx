import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cloud, CloudOff, Database, Download, RotateCcw, Shield, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';

/* -------------------------------------------------------------------------- */
/* 1. Settings Page (/settings)                                               */
/* -------------------------------------------------------------------------- */
export const SettingsPage: React.FC = () => {
  const { state, aiHealth, updateSettings, resetDemoData, clearAllLocalData } = useApp();
  const [notice, setNotice] = useState<string | null>(null);
  const firebaseReady = isFirebaseConfigured();

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-growth-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">환경설정 및 데이터 관리</h1>
        <p className="text-sm text-slate-500 mt-0.5">애니메이션, 효과음, 데이터 저장 방식 및 체험 데이터 초기화를 관리합니다.</p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* UX Preferences */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="text-base font-bold text-[#1E293B]">화면 및 효과 설정</h2>
        <div className="space-y-3 text-sm">
          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
            <div>
              <p className="font-semibold text-[#1E293B]">축하 애니메이션 표시</p>
              <p className="text-xs text-slate-500">미션 완료, 스티커 획득, 레벨업 시 별·꽃가루 효과를 표시합니다.</p>
            </div>
            <input
              type="checkbox"
              checked={state.app_settings.animationsEnabled}
              onChange={(e) => updateSettings({ animationsEnabled: e.target.checked })}
              className="w-5 h-5 accent-[#8B5CF6]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
            <div>
              <p className="font-semibold text-[#1E293B]">부드러운 효과음 및 타이머 알림음</p>
              <p className="text-xs text-slate-500">미션 완료 및 타이머 종료 시 맑은 알림음을 재생합니다.</p>
            </div>
            <input
              type="checkbox"
              checked={state.app_settings.soundEnabled}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              className="w-5 h-5 accent-[#8B5CF6]"
            />
          </label>
        </div>
      </section>

      {/* Connection & Storage Transparency */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">연결 및 데이터 저장 방식 안내</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
              <Database className="w-4 h-4 text-[#8B5CF6]" />
              <span>로컬 브라우저 저장</span>
            </div>
            <p className="text-slate-600 leading-relaxed">
              활동 기록은 LocalStorage, 첨부 사진은 IndexedDB에 저장되어 새로고침 후에도 유지됩니다. 다른 기기와 자동 동기화되지 않습니다.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
              <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
              <span>AI 학습 서비스 상태</span>
            </div>
            <p className={aiHealth.aiAvailable ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {aiHealth.aiAvailable
                ? '연결됨 (정상 동작)'
                : aiHealth.statusCode === 'TERMS_RESTRICTED'
                ? '이용약관에 따른 사용 제한 (아동 보호)'
                : '미연결 (기본 학습 기능 정상 동작)'}
            </p>
            <p className="text-slate-500 leading-relaxed">{aiHealth.message}</p>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#1E293B]">
              {firebaseReady ? <Cloud className="w-4 h-4 text-emerald-600" /> : <CloudOff className="w-4 h-4 text-amber-600" />}
              <span>가족 클라우드 동기화</span>
            </div>
            <p className={firebaseReady ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {firebaseReady ? '연결 준비됨' : '미연결 (선택적 외부 연동)'}
            </p>
            <p className="text-slate-500">클라우드 연결 없이도 체험 모드와 브라우저 저장 기능은 정상 작동합니다.</p>
          </div>
        </div>
      </section>

      {/* Data Controls */}
      <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E293B]">데이터 백업 및 초기화</h2>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[42px]"
          >
            <Download className="w-4 h-4" /> 활동 데이터 JSON 내보내기
          </button>

          <button
            type="button"
            onClick={async () => {
              await resetDemoData();
              setNotice('체험용 데이터가 초기 상태(꿈나무 · 1,250 GP · 3,850 XP)로 깔끔하게 복원되었습니다.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold hover:bg-violet-200/80 min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" /> 체험 데이터 초기화
          </button>

          <button
            type="button"
            onClick={async () => {
              await clearAllLocalData();
              setNotice('브라우저에 저장된 모든 로컬 데이터와 첨부 사진을 삭제하고 초기화했습니다.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 min-h-[42px]"
          >
            <Trash2 className="w-4 h-4" /> 모든 로컬 데이터 삭제
          </button>
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Service Introduction Page (/about)                                      */
/* -------------------------------------------------------------------------- */
export const AboutPage: React.FC = () => {
  const differentiators = [
    '첫째, 국어·영어·수학 교과 학습뿐 아니라 예체능(뮤지컬·보컬·댄스·연기·악기·미술·체육)과 생활습관을 한 화면에서 통합 관리합니다.',
    '둘째, 아이의 학년, 관심사, 장래 희망에 맞는 맞춤형 성장 목표와 요일별 학습 계획을 설계할 수 있습니다.',
    '셋째, 별도의 미션 설정 연구소에서 월요일부터 일요일까지 서로 다른 요일별 미션을 독립적으로 구성할 수 있습니다.',
    '넷째, 사진 첨부를 강제하지 않고 버튼 한 번으로 간편하게 완료 체크할 수 있으며 사진은 순수 선택 사항입니다.',
    '다섯째, GP·XP 이중 포인트와 20종 칭찬 스티커, 5단계 성장 나무를 통해 경쟁 대신 어제의 나와 비교하는 자기주도 실천을 유도합니다.',
    '여섯째, 부모님과 약속한 실제 소원을 승인 절차로 이루는 건강한 가족 보상 시스템을 제공합니다.',
    '일곱째, 꿈 연구소에서 아이의 장래 희망을 국어·영어·수학 기본 교과와 자연스럽게 연결합니다.',
    '여덟째, 학부모는 실제 활동기록에 근거한 주간·월간 성장 리포트와 실데이터 기반 성장 요약을 확인할 수 있습니다.',
    '아홉째, 아동 보호와 외부 AI 이용약관을 준수하며, 외부 AI 연결이 제한되거나 불가능한 환경에서도 기본 학습 문제·연산·단어 퀴즈·미션 관리가 중단 없이 동작합니다.',
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <p className="text-xs font-bold text-[#8B5CF6]">AI GROWTH LAB · BIN.AI.STUDIO</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E293B]">AI 우리 아이 성장 연구소 (AI GROWTH LAB)</h1>
        <p className="text-base font-semibold text-[#5B21B6]">
          "공부도, 꿈도, 습관도 매일 한 뼘씩 성장합니다. 하루의 노력이 별이 되고, 모인 별이 꿈이 됩니다."
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link to="/demo" className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold">
            무료 체험하기
          </Link>
          <Link to="/mission-settings" className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
            미션 설정 연구소 보기
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">서비스 목적 및 해결 과제</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            부모님은 자녀가 매일 학교 공부와 예체능 연습, 생활습관을 얼마나 꾸준히 실천했는지 한눈에 파악하기 어렵습니다. 기존 학습 앱은 교과 문제풀이에만 치우쳐 예체능과 생활습관을 함께 관리하지 못하며, 과도한 인증 절차로 아이와 부모 모두 지치기 쉽습니다.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">아동 안전 중심 기술 및 대체 AI 안내</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            초등학생 대상 공개 웹서비스에서는 일반 개발자용 Gemini API(만 18세 미만 대상 서비스 제한) 호출을 비활성화하고 기본 학습 콘텐츠와 규칙 기반 도구를 제공합니다. 향후 정식 생성형 AI 확장 시 Google Cloud Vertex AI 기업·교육 계약 또는 자체 호스팅 오픈 가중치 모델(Gemma·EXAONE 등) 도입을 권장합니다.
          </p>
        </section>
      </div>

      <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
        <h2 className="text-lg font-bold text-[#1E293B]">핵심 9가지 특징</h2>
        <ol className="space-y-2 text-sm text-slate-700 leading-relaxed">
          {differentiators.map((d, i) => (
            <li key={i} className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
              {d}
            </li>
          ))}
        </ol>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">기대 효과</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            잔소리 대신 약속과 칭찬으로 소통하는 가족 문화 형성, 공부와 꿈을 연결하는 자기주도 학습 습관 정착, 예체능·교과 균형 성장을 기대할 수 있습니다.
          </p>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">향후 발전 방향</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            클라우드 가족 동기화 확장, 아동 교육 약관에 적합한 엔터프라이즈·자체 호스팅 AI 엔진 연동, 중·고등학생 진로 포트폴리오 지원을 단계적으로 발전시킬 계획입니다.
          </p>
        </section>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Privacy & Child Safety Guide (/privacy)                                 */
/* -------------------------------------------------------------------------- */
export const PrivacyPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-2">
        <div className="flex items-center gap-2 text-[#8B5CF6]">
          <Shield className="w-5 h-5" />
          <span className="text-xs font-bold">아동 개인정보 보호 및 AI 안전 원칙</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1E293B]">개인정보 보호 안내</h1>
        <p className="text-sm text-slate-600">
          AI 우리 아이 성장 연구소는 아동의 안전과 개인정보 최소 수집을 최우선 설계 원칙으로 삼습니다.
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
        <div>
          <h2 className="font-bold text-[#1E293B]">1. 보호자 계정 중심 및 최소 정보 원칙</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            실명 대신 별명 사용을 권장하며, 학교명·집 주소·연락처 등 불필요한 아동 개인정보를 수집하지 않습니다. 체험 모드의 초기 데이터는 가상의 캐릭터('꿈나무')를 사용하며 실제 아동 정보를 포함하지 않습니다.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-[#1E293B]">2. 선택적 사진 첨부 및 위치정보(EXIF) 자동 제거</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            사진 첨부는 절대 필수가 아닙니다. 사용자가 선택적으로 첨부한 사진은 HTML5 Canvas 재인코딩으로 GPS 위치정보 등 EXIF 메타데이터를 자동 제거한 뒤 브라우저 IndexedDB에만 저장되며, 외부 AI 서버에 자동 전송되지 않습니다.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-[#1E293B]">3. 비공개 감정 기록 및 비진단 원칙</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            마음 연구소의 감정 기록은 기본적으로 비공개이며 아이가 직접 공유를 선택한 경우에만 학부모 화면에 표시됩니다. 본 서비스는 의료적·심리적 진단을 제공하지 않으며, 위기 표현 감지 시 신뢰할 수 있는 보호자·선생님·청소년전화 1388의 도움을 안내합니다.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-[#1E293B]">4. 외부 AI 이용약관 및 연령 제한 준수</h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            일반 개발자용 Gemini API 이용약관은 만 18세 미만 대상 서비스에서의 사용을 제한하고 있습니다. 이에 따라 본 서비스는 초등학생 대상 공개 환경에서 외부 개발자용 AI 호출을 기본적으로 비활성화하고, 프로그램 제공 기본 학습 콘텐츠 및 규칙 기반 분석을 명확히 구분해 제공합니다. 향후 생성형 AI 연동 시에는 아동 교육 서비스 약관에 부합하는 엔터프라이즈 계약(Google Cloud Vertex AI 등) 또는 자체 호스팅 오픈 모델을 적용해야 합니다.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/settings" className="text-xs font-bold text-[#8B5CF6] underline">
            환경설정에서 로컬 데이터 백업 또는 즉시 삭제하기 →
          </Link>
        </div>
      </div>
    </div>
  );
};
