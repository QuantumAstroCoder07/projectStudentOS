import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Map,
  BookOpen,
  Library,
  Clock,
  FileText,
  TrendingUp,
  AlertTriangle,
  Target,
  BarChart3,
  FolderOpen,
  Users,
  Trophy,
  Award,
  Bot,
  Calendar,
  Settings,
  GraduationCap,
  Moon,
  Sun,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage, type TKey } from '@/contexts/LanguageContext';
import { Shield, Languages } from 'lucide-react';

const navItems = [
  { to: '/app', labelKey: 'dashboard' as TKey, icon: LayoutDashboard, end: true },
  { to: '/app/profile', labelKey: 'myProfile' as TKey, icon: User },
  { to: '/app/roadmap', labelKey: 'myRoadmap' as TKey, icon: Map },
  { to: '/app/syllabus', labelKey: 'mySyllabus' as TKey, icon: BookOpen },
  { to: '/app/subjects', labelKey: 'subjects' as TKey, icon: Library },
  { to: '/app/daily-log', labelKey: 'dailyLog' as TKey, icon: Calendar },
  { to: '/app/timer', labelKey: 'studyTimer' as TKey, icon: Clock },
  { to: '/app/exams', labelKey: 'exams' as TKey, icon: FileText },
  { to: '/app/performance', labelKey: 'performance' as TKey, icon: TrendingUp },
  { to: '/app/attention', labelKey: 'emergencyAttention' as TKey, icon: AlertTriangle },
  { to: '/app/goals', labelKey: 'goals' as TKey, icon: Target },
  { to: '/app/analytics', labelKey: 'analytics' as TKey, icon: BarChart3 },
  { to: '/app/resources', labelKey: 'resources' as TKey, icon: FolderOpen },
  { to: '/app/community', labelKey: 'community' as TKey, icon: Users },
  { to: '/app/achievements', labelKey: 'achievements' as TKey, icon: Award },
  { to: '/app/mentor', labelKey: 'aiMentor' as TKey, icon: Bot },
  { to: '/app/settings', labelKey: 'settings' as TKey, icon: Settings },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();
  const { lang, setLang, t } = useLanguage();

  return (
    <nav className="flex flex-col gap-0.5 px-3 py-4 overflow-y-auto h-full">
      <div className="px-3 mb-4 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-accent-500 flex items-center justify-center shrink-0">
          <GraduationCap size={20} className="text-white" />
        </div>
        <div>
          <p className="font-bold text-ink-100 text-sm leading-tight">Student OS</p>
          <p className="text-ink-500 text-xs">Academic System</p>
        </div>
      </div>
      <div className="space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-accent-500/15 text-accent-400'
                    : 'text-ink-400 hover:text-ink-100 hover:bg-ink-800/50'
                )
              }
            >
              <Icon size={18} className="shrink-0" />
              <span>{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </div>
      <div className="mt-auto pt-4 px-3 space-y-3">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-400 hover:text-ink-100 hover:bg-ink-800/50 transition-all duration-200"
        >
          {theme === 'dark' ? <Sun size={18} className="shrink-0" /> : <Moon size={18} className="shrink-0" />}
          <span>{theme === 'dark' ? t('lightMode') : t('darkMode')}</span>
        </button>
        <button
          onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-400 hover:text-ink-100 hover:bg-ink-800/50 transition-all duration-200"
        >
          <Languages size={18} className="shrink-0" />
          <span>{lang === 'en' ? 'বাংলায় যান' : 'Switch to English'}</span>
        </button>
        <p className="text-ink-600 text-xs">v1.0 · Student OS</p>
        {isAdmin && (
          <div className="flex items-center gap-1.5 text-xs text-accent-400">
            <Shield size={12} /> Admin
          </div>
        )}
      </div>
    </nav>
  );
}
