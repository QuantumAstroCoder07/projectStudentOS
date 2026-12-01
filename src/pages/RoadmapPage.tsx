import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Map, Calendar, Target, BookOpen, Clock, AlertTriangle, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStudentData, getOverallCompletion, getSubjectCompletion, getChapterCompletion, getStreak } from '@/hooks/useStudentData';
import { daysUntil } from '@/lib/utils';
import { Card, CardHeader } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Feedback';
import { getWeightedStageCompletion, getTargetFromProfile, ALL_TARGETS, TARGET_WEIGHTS } from '@/lib/stages';
import type { TargetKey } from '@/lib/stages';

export function RoadmapPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [showTargets, setShowTargets] = useState(false);

  if (data.loading) return <PageLoader />;

  const overall = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);
  const streak = getStreak(data.dailyLogs, data.studySessions);
  const examCountdown = daysUntil(profile?.target_exam_date ?? null);

  // Build roadmap phases
  const phases = [
    {
      title: 'This Week',
      icon: Calendar,
      color: 'blue',
      tasks: getWeekTasks(),
    },
    {
      title: 'This Month',
      icon: Target,
      color: 'green',
      tasks: getMonthTasks(),
    },
    {
      title: examCountdown !== null && examCountdown < 90 ? 'Final Prep' : 'Midterm',
      icon: BookOpen,
      color: 'yellow',
      tasks: getMidtermTasks(),
    },
    {
      title: 'Final Exam',
      icon: Clock,
      color: 'red',
      tasks: getFinalTasks(),
    },
  ];

  function getWeekTasks(): string[] {
    const weakChapters = data.studentChapters
      .map((sc) => {
        const ch = data.chapters.find((c) => c.id === sc.chapter_id);
        const subj = data.subjects.find((s) => s.id === ch?.subject_id);
        return { ch, subj, completion: getChapterCompletion(sc.chapter_id, data.chapters, data.studentChapters) };
      })
      .filter((x) => x.ch && x.completion < 50)
      .sort((a, b) => a.completion - b.completion)
      .slice(0, 3);

    if (weakChapters.length === 0) return ['Review completed chapters', 'Start next chapter in your weakest subject', 'Maintain your study streak'];
    return weakChapters.map((w) => `Study ${w.subj!.name} — ${w.ch!.name} (${w.completion}% complete)`);
  }

  function getMonthTasks(): string[] {
    const subjects = data.subjects.map((s) => ({
      s,
      completion: getSubjectCompletion(s.id, data.chapters, data.studentChapters),
    })).sort((a, b) => a.completion - b.completion);

    return [
      `Complete 30% of ${subjects[0]?.s.name || 'your weakest subject'}`,
      'Take a mock exam in your strongest subject',
      'Build revision notes for 2 completed chapters',
    ];
  }

  function getMidtermTasks(): string[] {
    return [
      `Reach 50% overall syllabus completion (currently ${overall}%)`,
      'Complete all high-weight chapters',
      'Score 80%+ on a full mock exam',
    ];
  }

  function getFinalTasks(): string[] {
    return [
      'Complete 100% syllabus',
      'Revise all chapters using revision notes',
      'Take 3+ full mock exams',
      'Score target grade on final exam',
    ];
  }

  const colorMap: Record<string, string> = {
    blue: 'bg-accent-500/15 text-accent-400',
    green: 'bg-success/15 text-success',
    yellow: 'bg-warning/15 text-warning',
    red: 'bg-error/15 text-error',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display flex items-center gap-2">
          <Map className="text-accent-400" /> My Roadmap
        </h1>
        <p className="text-ink-400 mt-1">Your personalized study plan from this week to your final exam.</p>
      </div>

      {/* Progress overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Current Progress" />
          <p className="text-3xl font-bold">{overall}%</p>
          <Progress value={overall} size="md" className="mt-2" />
        </Card>
        <Card>
          <CardHeader title="Days Until Exam" />
          <p className="text-3xl font-bold">{examCountdown ?? '—'}</p>
          <p className="text-sm text-ink-400 mt-1">{profile?.target_exam || 'No target set'}</p>
        </Card>
        <Card>
          <CardHeader title="Study Streak" />
          <p className="text-3xl font-bold">{streak} <span className="text-base text-ink-500">days</span></p>
          <p className="text-sm text-ink-400 mt-1">Keep the momentum!</p>
        </Card>
      </div>

      {/* Multi-target weighted progress */}
      <Card>
        <button
          onClick={() => setShowTargets((s) => !s)}
          className="flex items-center justify-between w-full"
        >
          <CardHeader title="Target-Weighted Progress" subtitle="Progress calculated against different exam targets" />
          {showTargets ? <ChevronUp size={18} className="text-ink-400" /> : <ChevronDown size={18} className="text-ink-400" />}
        </button>
        {showTargets && (
          <div className="space-y-3 mt-2 animate-slide-up">
            {(() => {
              const userTargets = getTargetFromProfile(profile?.target_universities ?? '');
              const targetsToShow: TargetKey[] = [...new Set([...userTargets, ...ALL_TARGETS])];
              return targetsToShow.map((target) => {
                const weights = TARGET_WEIGHTS[target];
                const chapterCompletions = data.chapters.map((ch) => {
                  const sc = data.studentChapters.find((s) => s.chapter_id === ch.id);
                  return getWeightedStageCompletion(sc?.stages ?? null, weights);
                });
                const avg = chapterCompletions.length > 0
                  ? Math.round(chapterCompletions.reduce((a, b) => a + b, 0) / chapterCompletions.length)
                  : 0;
                const isUserTarget = userTargets.includes(target);
                return (
                  <div key={target}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-ink-300 flex items-center gap-1.5">
                        {isUserTarget && <span className="w-1.5 h-1.5 rounded-full bg-accent-400" />}
                        {target}
                      </span>
                      <span className="text-ink-400 tabular-nums">{avg}%</span>
                    </div>
                    <Progress value={avg} size="sm" barClassName="" />
                  </div>
                );
              });
            })()}
            <p className="text-xs text-ink-500 mt-1">Targets marked with a dot match your profile.</p>
          </div>
        )}
      </Card>

      {/* Roadmap timeline */}
      <div className="space-y-4">
        {phases.map((phase, idx) => {
          const Icon = phase.icon;
          return (
            <div key={idx}>
              {/* Connector line */}
              {idx > 0 && <div className="ml-6 w-px h-6 bg-ink-700/40" />}
              <Card>
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[phase.color]}`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-ink-100 mb-3">{phase.title}</h2>
                    <div className="space-y-2">
                      {phase.tasks.map((task, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-ink-800/30 transition-colors">
                          <div className="w-5 h-5 rounded-md border-2 border-ink-600 shrink-0" />
                          <span className="text-sm text-ink-300">{task}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Weak chapters shortcut */}
      <Card className="bg-gradient-to-br from-warning/5 to-transparent border-warning/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-warning" size={20} />
            <div>
              <h3 className="font-semibold text-ink-100">Need a more focused plan?</h3>
              <p className="text-sm text-ink-400 mt-0.5">Check your weak chapters and let the AI mentor build a specific plan.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/app/attention" className="btn-secondary text-sm">View Weak Chapters</Link>
            <Link to="/app/mentor" className="btn-primary text-sm">Ask AI <ArrowRight size={14} /></Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
