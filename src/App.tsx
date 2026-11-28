import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { CalendarPage } from './pages/CalendarPage';
import { DashboardPage } from './pages/DashboardPage';
import { LevelsPage, PointsPage, StickersPage } from './pages/GamificationPages';
import { AboutPage, PrivacyPage, SettingsPage } from './pages/InfoAndSettingsPages';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { MissionSettingsPage } from './pages/MissionSettingsPage';
import { MissionsPage } from './pages/MissionsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import {
  ParentApprovalsPage,
  ParentCoachingPage,
  ParentDashboardPage,
  ParentRewardsPage,
} from './pages/ParentPages';
import { ReportsPage } from './pages/ReportsPage';
import { TimerPage } from './pages/TimerPage';
import { WeeklyPlanPage } from './pages/WeeklyPlanPage';
import { WishesPage } from './pages/WishesPage';
import { PracticeLabPage } from './pages/labs/PracticeLabPage';
import {
  DreamLabPage,
  HabitsPage,
  MindLabPage,
  SpeakingLabPage,
} from './pages/labs/SpeakingMindDreamHabitsPage';
import { EnglishLabPage, KoreanLabPage, MathLabPage } from './pages/labs/SubjectLabsPage';
import { ThinkingLabPage, WritingLabPage } from './pages/labs/WritingThinkingLabsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const DemoEntryRedirect: React.FC = () => {
  const { enterDemoMode } = useApp();
  useEffect(() => {
    enterDemoMode();
  }, [enterDemoMode]);
  return <Navigate to="/dashboard" replace />;
};

const ShellLayout: React.FC = () => {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <Routes>
          {/* Standalone Entry & Onboarding Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/demo" element={<DemoEntryRedirect />} />
          <Route path="/onboarding" element={<OnboardingPage />} />

          {/* Main App Shell Routes */}
          <Route element={<ShellLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/missions" element={<MissionsPage />} />
            <Route path="/mission-settings" element={<MissionSettingsPage />} />
            <Route path="/weekly-plan" element={<WeeklyPlanPage />} />

            {/* 9 AI Growth Labs + Habits */}
            <Route path="/study/korean" element={<KoreanLabPage />} />
            <Route path="/study/english" element={<EnglishLabPage />} />
            <Route path="/study/math" element={<MathLabPage />} />
            <Route path="/practice" element={<PracticeLabPage />} />
            <Route path="/thinking" element={<ThinkingLabPage />} />
            <Route path="/writing" element={<WritingLabPage />} />
            <Route path="/speaking" element={<SpeakingLabPage />} />
            <Route path="/mind" element={<MindLabPage />} />
            <Route path="/dream" element={<DreamLabPage />} />
            <Route path="/habits" element={<HabitsPage />} />

            {/* Timer & Gamification */}
            <Route path="/timer" element={<TimerPage />} />
            <Route path="/points" element={<PointsPage />} />
            <Route path="/stickers" element={<StickersPage />} />
            <Route path="/wishes" element={<WishesPage />} />
            <Route path="/levels" element={<LevelsPage />} />

            {/* Calendar & Reports */}
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/reports" element={<ReportsPage />} />

            {/* Parent Admin Console */}
            <Route path="/parent" element={<ParentDashboardPage />} />
            <Route path="/parent/approvals" element={<ParentApprovalsPage />} />
            <Route path="/parent/rewards" element={<ParentRewardsPage />} />
            <Route path="/parent/coaching" element={<ParentCoachingPage />} />

            {/* Settings, Competition About & Privacy */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
