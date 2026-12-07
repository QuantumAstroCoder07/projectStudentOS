import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage, SignupPage, ResetPasswordPage } from '@/pages/AuthPages';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SyllabusPage } from '@/pages/SyllabusPage';
import { SubjectsListPage } from '@/pages/SubjectsListPage';
import { SubjectPage } from '@/pages/SubjectPage';
import { ChapterPage } from '@/pages/ChapterPage';
import { TimerPage } from '@/pages/TimerPage';
import { ExamsPage } from '@/pages/ExamsPage';
import { PerformancePage } from '@/pages/PerformancePage';
import { GoalsPage } from '@/pages/GoalsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { AttentionPage } from '@/pages/AttentionPage';
import { MentorPage } from '@/pages/MentorPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { DailyLogPage } from '@/pages/DailyLogPage';
import { CommunityPage } from '@/pages/CommunityPage';
import { PageLoader } from '@/components/ui/Feedback';
import type { ReactNode } from 'react';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, loading, profile } = useAuth();
  if (loading) return <PageLoader />;
  if (!session) return <Navigate to="/login" replace />;
  // If profile is incomplete (no full_name), redirect to onboarding
  if (profile && !profile.full_name) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function OnboardingRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (session) return <Navigate to="/app" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
      <Route path="/onboarding" element={<OnboardingRoute><OnboardingPage /></OnboardingRoute>} />
      <Route path="/app" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/roadmap" element={<ProtectedRoute><AppLayout><RoadmapPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/syllabus" element={<ProtectedRoute><AppLayout><SyllabusPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/subjects" element={<ProtectedRoute><AppLayout><SubjectsListPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/subjects/:subjectCode" element={<ProtectedRoute><AppLayout><SubjectPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/subjects/:subjectCode/:chapterId" element={<ProtectedRoute><AppLayout><ChapterPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/daily-log" element={<ProtectedRoute><AppLayout><DailyLogPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/timer" element={<ProtectedRoute><AppLayout><TimerPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/exams" element={<ProtectedRoute><AppLayout><ExamsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/performance" element={<ProtectedRoute><AppLayout><PerformancePage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/attention" element={<ProtectedRoute><AppLayout><AttentionPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/goals" element={<ProtectedRoute><AppLayout><GoalsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/analytics" element={<ProtectedRoute><AppLayout><AnalyticsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/resources" element={<ProtectedRoute><AppLayout><ResourcesPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/community" element={<ProtectedRoute><AppLayout><CommunityPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/achievements" element={<ProtectedRoute><AppLayout><AchievementsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/mentor" element={<ProtectedRoute><AppLayout><MentorPage /></AppLayout></ProtectedRoute>} />
      <Route path="/app/settings" element={<ProtectedRoute><AppLayout><SettingsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
