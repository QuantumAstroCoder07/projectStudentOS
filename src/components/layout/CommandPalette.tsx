import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Clock,
  FileText,
  BookOpen,
  AlertTriangle,
  Bot,
  Target,
  LayoutDashboard,
  TrendingUp,
  BarChart3,
  FolderOpen,
  Award,
  Settings,
  Map,
  Calendar,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type Command = {
  label: string;
  description: string;
  icon: LucideIcon;
  action: () => void;
  keywords: string[];
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  const commands: Command[] = [
    { label: 'Go to Dashboard', description: 'View your academic overview', icon: LayoutDashboard, action: () => go('/app'), keywords: ['home', 'dashboard'] },
    { label: 'Start Study Timer', description: 'Begin a study session', icon: Clock, action: () => go('/app/timer'), keywords: ['timer', 'study', 'session'] },
    { label: 'Add Exam', description: 'Create a new exam entry', icon: FileText, action: () => go('/app/exams'), keywords: ['exam', 'test', 'add'] },
    { label: 'Open Syllabus', description: 'View your syllabus progress', icon: BookOpen, action: () => go('/app/syllabus'), keywords: ['syllabus', 'progress'] },
    { label: 'View Weak Chapters', description: 'See what needs attention', icon: AlertTriangle, action: () => go('/app/attention'), keywords: ['weak', 'attention', 'emergency'] },
    { label: 'Ask AI Mentor', description: 'Get personalized guidance', icon: Bot, action: () => go('/app/mentor'), keywords: ['ai', 'mentor', 'chat', 'help'] },
    { label: 'Add Goal', description: 'Set a new academic goal', icon: Target, action: () => go('/app/goals'), keywords: ['goal', 'add', 'target'] },
    { label: 'View Performance', description: 'Check your exam trends', icon: TrendingUp, action: () => go('/app/performance'), keywords: ['performance', 'trend', 'exam'] },
    { label: 'View Analytics', description: 'Study time analytics', icon: BarChart3, action: () => go('/app/analytics'), keywords: ['analytics', 'stats', 'chart'] },
    { label: 'Open Resources', description: 'Browse your resource library', icon: FolderOpen, action: () => go('/app/resources'), keywords: ['resource', 'library', 'file'] },
    { label: 'View Achievements', description: 'See your unlocked badges', icon: Award, action: () => go('/app/achievements'), keywords: ['achievement', 'badge', 'award'] },
    { label: 'View Roadmap', description: 'Your study plan timeline', icon: Map, action: () => go('/app/roadmap'), keywords: ['roadmap', 'plan', 'timeline'] },
    { label: 'Open Daily Log', description: 'Calendar view of study history', icon: Calendar, action: () => go('/app/daily-log'), keywords: ['daily', 'log', 'calendar', 'history'] },
    { label: 'Open Settings', description: 'Manage your preferences', icon: Settings, action: () => go('/app/settings'), keywords: ['settings', 'theme', 'preferences'] },
  ];

  const filtered = commands.filter((c) => {
    const q = query.toLowerCase();
    return c.label.toLowerCase().includes(q) || c.keywords.some((k) => k.includes(q));
  });

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl card p-0 overflow-hidden animate-scale-in">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-ink-700/40">
          <Search size={18} className="text-ink-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search Student OS..."
            className="flex-1 bg-transparent text-ink-100 placeholder-ink-500 focus:outline-none text-sm"
          />
          <kbd className="text-xs text-ink-500 bg-ink-700/50 px-1.5 py-0.5 rounded">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <p className="text-ink-400 text-sm text-center py-8">No results found</p>
          ) : (
            filtered.map((cmd, i) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.label}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === selectedIndex ? 'bg-accent-500/10' : 'hover:bg-ink-800/50'
                  }`}
                >
                  <Icon size={18} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink-100">{cmd.label}</p>
                    <p className="text-xs text-ink-500">{cmd.description}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
