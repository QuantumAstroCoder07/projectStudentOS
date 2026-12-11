import { Link, Navigate } from 'react-router-dom';
import {
  GraduationCap,
  Map,
  BarChart3,
  Bot,
  Clock,
  Target,
  AlertTriangle,
  BookOpen,
  Trophy,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const features = [
  {
    icon: Map,
    title: 'One Roadmap',
    description: 'Know exactly what to study next. Your plan adapts to your progress, weak areas, and upcoming exams.',
  },
  {
    icon: BarChart3,
    title: 'One Dashboard',
    description: 'See your complete academic progress — syllabus, study time, performance — all in one place.',
  },
  {
    icon: Bot,
    title: 'One Mentor',
    description: 'Get personalized academic guidance from an AI that understands your data and explains its reasoning.',
  },
  {
    icon: AlertTriangle,
    title: 'Weakness Detection',
    description: 'The system identifies chapters needing attention based on completion, exam marks, and inactivity.',
  },
  {
    icon: Clock,
    title: 'Study Timer',
    description: 'Track every study session with a background timer that keeps running even when you switch pages.',
  },
  {
    icon: Target,
    title: 'Goals & Streaks',
    description: 'Set academic goals, build study streaks, and unlock achievements as you progress.',
  },
];

const stats = [
  { value: '7', label: 'Subjects tracked' },
  { value: '10', label: 'Steps per chapter' },
  { value: '100%', label: 'Data-driven' },
  { value: '1', label: 'System for everything' },
];

export function LandingPage() {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (session) return <Navigate to="/app" replace />;

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100">
      {/* Nav */}
      <nav className="sticky top-0 z-30 glass border-b border-ink-700/40 px-4 lg:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-accent-500 flex items-center justify-center">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="font-bold text-lg">Student OS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
          <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-4 lg:px-8 pt-20 pb-24 max-w-5xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-500/10 text-accent-400 text-xs font-medium mb-6 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulse-soft" />
          Your academic operating system
        </div>
        <h1 className="text-4xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6 animate-slide-up">
          Your entire academic life.
          <br />
          <span className="gradient-text">One intelligent system.</span>
        </h1>
        <p className="text-lg text-ink-400 max-w-2xl mx-auto mb-8 animate-slide-up">
          Plan your studies. Track your progress. Understand your weaknesses. Improve your performance.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up">
          <Link to="/signup" className="btn-primary text-base px-6 py-3 group">
            Build My Student OS
            <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-6 py-3">Try as Guest</Link>
          <a href="#features" className="btn-secondary text-base px-6 py-3">Explore Features</a>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold gradient-text">{s.value}</p>
              <p className="text-sm text-ink-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mock dashboard preview */}
      <section className="px-4 lg:px-8 pb-24 max-w-5xl mx-auto">
        <div className="card p-6 lg:p-8 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card p-4">
              <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Exam Countdown</p>
              <p className="text-3xl font-bold text-ink-100">184</p>
              <p className="text-sm text-ink-400">days until SSC 2027</p>
              <div className="mt-3 h-2 bg-ink-800 rounded-full overflow-hidden">
                <div className="h-full w-[42%] bg-accent-500 rounded-full" />
              </div>
              <p className="text-xs text-ink-400 mt-2">42.7% syllabus complete</p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Today's Progress</p>
              <p className="text-3xl font-bold text-ink-100">72%</p>
              <p className="text-sm text-ink-400">4 / 6 tasks completed</p>
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <Check size={12} className="text-success" />
                  <span className="text-ink-300">Physics — Newtonian Mechanics</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full border border-ink-500" />
                  <span className="text-ink-400">Math — Algebra</span>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Study Streak</p>
              <p className="text-3xl font-bold text-ink-100">12 <span className="text-lg text-ink-400">days</span></p>
              <p className="text-sm text-ink-400">Keep it going!</p>
              <div className="mt-3 flex gap-1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-6 rounded ${i < 12 ? 'bg-accent-500/60' : 'bg-ink-800'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 lg:px-8 pb-24 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-2">Everything connected.</h2>
        <p className="text-ink-400 text-center mb-12 max-w-xl mx-auto">
          Not five different apps. One system where exam results feed performance analysis, which detects weak chapters, which updates your roadmap.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card card-hover p-6">
                <div className="w-10 h-10 rounded-xl bg-accent-500/15 text-accent-400 flex items-center justify-center mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-ink-100 mb-2">{f.title}</h3>
                <p className="text-sm text-ink-400 leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* The loop */}
      <section className="px-4 lg:px-8 pb-24 max-w-3xl mx-auto">
        <div className="card p-8">
          <h2 className="text-2xl font-bold text-center mb-8">The improvement loop</h2>
          <div className="space-y-3">
            {['Take Exam', 'Analyze Performance', 'Detect Weak Chapters', 'Update Priority Scores', 'Adjust Roadmap', 'Update Daily Plan', 'Student Improves'].map((step, i) => (
              <div key={step} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-500/15 text-accent-400 flex items-center justify-center text-sm font-bold shrink-0">
                  {i + 1}
                </div>
                <span className="text-ink-200 text-sm">{step}</span>
                {i < 6 && <div className="flex-1 h-px bg-ink-700/40" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 lg:px-8 pb-24 max-w-2xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-4">Stop juggling apps.</h2>
        <p className="text-ink-400 mb-8">Build your Student OS today and take control of your academic journey.</p>
        <Link to="/signup" className="btn-primary text-base px-8 py-3 inline-flex">
          Get Started Free
          <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="border-t border-ink-700/40 px-4 lg:px-8 py-8 text-center text-ink-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <BookOpen size={16} />
          <span>Student OS</span>
        </div>
        <p>Your entire academic life. One intelligent system.</p>
      </footer>
    </div>
  );
}
