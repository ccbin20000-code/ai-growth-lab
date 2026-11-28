import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Cloud, CloudOff, Sparkles, UserCheck } from 'lucide-react';
import { SsuksukAvatar } from '../components/SsuksukCharacter';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured, signInWithFirebaseGoogle } from '../lib/firebase';

export const LoginPage: React.FC = () => {
  const { enterDemoMode } = useApp();
  const navigate = useNavigate();
  const firebaseReady = isFirebaseConfigured();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFirebaseLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithFirebaseGoogle();
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#8B5CF6]"
        >
          <ArrowLeft className="w-4 h-4" />
          시작 화면으로 돌아가기
        </Link>

        <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <SsuksukAvatar stage={3} size={52} />
            <div>
              <h1 className="text-xl font-bold text-[#1E293B]">보호자 계정 로그인</h1>
              <p className="text-xs text-slate-500 mt-0.5">AI 우리 아이 성장 연구소 · AI GROWTH LAB</p>
            </div>
          </div>

          {/* Honest Firebase Connection Status */}
          {firebaseReady ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <Cloud className="w-4 h-4 text-emerald-600" />
                <span>Firebase 클라우드 가족 계정 연결됨</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                보호자 Google 계정으로 로그인하면 가족별 분리된 Firestore 데이터베이스에 자녀 성장 기록을 안전하게 동기화할 수 있습니다.
              </p>
              <button
                type="button"
                onClick={handleFirebaseLogin}
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#1E293B] text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 min-h-[44px]"
              >
                {loading ? '로그인 처리 중...' : 'Google 보호자 계정으로 로그인'}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <CloudOff className="w-4 h-4 text-amber-600 shrink-0" />
                <span>실제 가족 계정 (Firebase) 미연결 상태</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                현재 배포 환경에 Firebase 설정(VITE_FIREBASE_*)이 연결되지 않았습니다. 연결되지 않은 회원가입 기능을 임의로 가장하지 않으며, 아래의 <strong>공모전 체험 모드</strong> 또는 <strong>브라우저 로컬 초기 설정</strong>으로 모든 기능을 즉시 사용하실 수 있습니다.
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                navigate('/dashboard');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 transition-colors min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              회원가입 없이 공모전 체험하기
            </button>

            <Link
              to="/onboarding"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors min-h-[46px]"
            >
              <UserCheck className="w-4 h-4 text-[#8B5CF6]" />
              우리 아이 프로필 새로 설정하기 (7단계)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
