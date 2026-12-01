import { Link } from 'react-router-dom';
import {
  Clock, Target, TrendingUp, AlertTriangle, Check, Play, Flame, Calendar,
  ArrowRight, BookOpen, RefreshCw, Sparkles, ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStudentData, getSubjectCompletion, getOverallCompletion, getTodayStudyMinutes, getStreak, getExamAverage, getAcademicHealthScore } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { ProgressRing, WeeklyBars } from '@/components/ui/Living';
import { Badge } from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Feedback';
import { formatMinutes, getGreeting } from '@/lib/utils';
import {
  getChapterPriorities, getRevisionCandidates, getExamPreparation, getWeeklyActivity,
} from '@/lib/insights';

export function DashboardPage() {
  const { profile } = useAuth();
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const overallCompletion = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);
  const todayMinutes = getTodayStudyMinutes(data.studySessions);
  const streak = getStreak(data.dailyLogs, data.studySessions);
  const examAverage = getExamAverage(data.exams);
  const activeGoals = data.goals.filter((g) => g.status === 'active');
  const completedGoals = data.goals.filter((g) => g.status === 'completed');
  const healthScore = getAcademicHealthScore(overallCompletion, streak, examAverage, completedGoals.length, data.goals.length);
  const dailyTarget = profile?.daily_study_target_minutes ?? 180;
  const week = getWeeklyActivity(data.studySessions);

  const priorities = getChapterPriorities(
    data.chapters, data.subjects, data.studentChapters, data.studentSubjects, data.exams
  );
  const focus = priorities.length > 0 ? priorities[0] : null;
  const revision = getRevisionCandidates(data.chapters, data.subjects, data.studentChapters);
  const examPrep = getExamPreparation(data.exams, data.chapters, data.subjects, data.studentChapters);
  const todayTargets = priorities.slice(0, 5);

  const hasAnyData = data.studentChapters.length > 0 || data.studySessions.length > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold heading-display">
            {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Student'}.
          </h1>
          <p className="text-ink-400 mt-1">
            {focus
              ? 'Here is where you stand — and what to do next.'
              : 'Set up your subjects to unlock your academic overview.'}
          </p>
        </div>
        <Link to="/app/timer" className="btn-primary">
          <Play size={16} /> Start studying
        </Link>
      </div>

      {/* Next action hero — the answer to "what should I do next?" */}
      {focus ? (
        <Card className="relative overflow-hidden border-accent-500/25 bg-gradient-to-br from-accent-500/[0.08] via-transparent to-transparent">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-accent-500/15 text-accent-400 flex items-center justify-center shrink-0">
              <Sparkles size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-400 mb-1">Recommended next</p>
              <h2 className="text-lg font-semibold text-ink-100 truncate">{focus.chapter.name}</h2>
              <p className="text-sm text-ink-400 mt-0.5 truncate">
                {focus.subject?.name}
                {focus.nextStep ? ` — ${focus.nextStep}` : ''}
                {focus.reasons.length > 0 ? ` · ${focus.reasons.join(' · ')}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <ProgressRing value={focus.completion} size={64} stroke={6} />
              <Link
                to={`/app/subjects/${focus.subject?.code}/${focus.chapter.id}`}
                className="btn-primary"
              >
                Continue <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </Card>
      ) : hasAnyData ? (
        <Card className="border-success/25">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-success/15 text-success flex items-center justify-center shrink-0">
              <Check size={20} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-ink-100">Everything complete</h2>
              <p className="text-sm text-ink-400">You have finished every chapter in your syllabus. Outstanding.</p>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Key stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-hover-lift">
          <CardHeader title="Syllabus" icon={<BookOpen size={16} />} />
          <div className="flex items-center gap-4">
            <ProgressRing value={overallCompletion} size={76} stroke={7} />
            <div>
              <p className="text-sm text-ink-300">{data.subjects.length} subjects</p>
              <p className="text-xs text-ink-500 mt-0.5">{data.chapters.length} chapters total</p>
            </div>
          </div>
        </Card>

        <Card className="card-hover-lift">
          <CardHeader title="Today" icon={<Clock size={16} />} />
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-4xl font-bold text-ink-100 tabular">{formatMinutes(todayMinutes)}</p>
              <p className="text-sm text-ink-400 mt-1">
                of {formatMinutes(dailyTarget)} target
              </p>
            </div>
            <div className="pb-1">
              <Progress
                value={dailyTarget > 0 ? (todayMinutes / dailyTarget) * 100 : 0}
                size="sm"
                className="w-16"
              />
            </div>
            <Link to="/app/timer" className="text-ink-500 hover:text-accent-400 transition-colors shrink-0 self-center" title="Start timer">
              <Play size={16} />
            </Link>
          </div>
        </Card>

        <Card className="card-hover-lift">
          <CardHeader title="Streak" icon={<Flame size={16} />} />
          <div className="flex items-center gap-3">
            <p className="text-4xl font-bold text-ink-100 tabular">{streak}</p>
            <div>
              <p className="text-sm text-ink-300">{streak === 1 ? 'day' : 'days'} in a row</p>
              <p className="text-xs text-ink-500 mt-0.5">
                {todayMinutes > 0 ? "Today's logged — nice" : 'Study today to extend it'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="card-hover-lift">
          <CardHeader title="Health score" icon={<TrendingUp size={16} />} />
          <div className="flex items-center gap-3">
            <p className="text-4xl font-bold text-ink-100 tabular">{healthScore}</p>
            <div>
              <Badge variant={healthScore >= 70 ? 'green' : healthScore >= 40 ? 'yellow' : 'red'}>
                {healthScore >= 70 ? 'Strong' : healthScore >= 40 ? 'Moderate' : 'Needs focus'}
              </Badge>
              <p className="text-xs text-ink-500 mt-1">Progress, streak & scores</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's priorities */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Today's priorities"
            subtitle="Ranked by deadlines, weakness and staleness"
            icon={<Target size={16} />}
            action={priorities.length > 5 ? <Link to="/app/attention" className="text-xs text-accent-400">View all</Link> : undefined}
          />
          {todayTargets.length === 0 ? (
            <div className="text-center py-8">
              <Check size={32} className="mx-auto text-success mb-2" />
              <p className="text-ink-300 font-medium">Nothing pending</p>
              <p className="text-ink-400 text-sm mt-1">
                {hasAnyData ? 'All chapters complete — outstanding work.' : 'Add subjects from your syllabus to get started.'}
              </p>
              {!hasAnyData && (
                <Link to="/app/subjects" className="btn-primary text-sm mt-4 inline-flex">
                  Browse subjects <ArrowRight size={14} />
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              {todayTargets.map((p, i) => (
                <Link
                  key={p.chapter.id}
                  to={`/app/subjects/${p.subject?.code}/${p.chapter.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-850/70 transition-colors group"
                >
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? 'bg-accent-500/20 text-accent-400' : 'bg-ink-800 text-ink-400'}`}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-ink-100">{p.chapter.name}</p>
                    <p className="text-xs text-ink-400 truncate">
                      {p.subject?.name}
                      {p.nextStep ? ` — ${p.nextStep}` : ''}
                      {p.reasons.length > 0 ? ` · ${p.reasons.join(' · ')}` : ''}
                    </p>
                  </div>
                  <div className="hidden sm:block w-24 shrink-0">
                    <Progress value={p.completion} size="sm" barClassName="" />
                  </div>
                  <ChevronRight size={16} className="text-ink-600 group-hover:text-ink-400 transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* This week + goals */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="This week"
              subtitle={`${week.reduce((s, d) => s + d.minutes, 0)} min studied`}
              icon={<Calendar size={16} />}
              action={<Link to="/app/analytics" className="text-xs text-accent-400">Analytics</Link>}
            />
            <WeeklyBars data={week} targetMinutes={dailyTarget} />
          </Card>

          <Card>
            <CardHeader
              title="Goals"
              icon={<Target size={16} />}
              action={<Link to="/app/goals" className="text-xs text-accent-400">Manage</Link>}
            />
            {activeGoals.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-ink-400 text-sm">No active goals yet.</p>
                <Link to="/app/goals" className="text-xs text-accent-400 mt-1 inline-block">Set your first goal</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {activeGoals.slice(0, 3).map((g) => {
                  const pct = g.target_value > 0 ? Math.min(100, Math.round((g.current_value / g.target_value) * 100)) : 0;
                  return (
                    <div key={g.id}>
                      <p className="text-sm text-ink-200 mb-1 truncate">{g.title}</p>
                      <Progress value={pct} size="sm" showLabel />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming exams */}
        <Card className={examPrep.length > 0 ? 'lg:col-span-2' : ''}>
          <CardHeader
            title="Upcoming exams"
            icon={<Calendar size={16} />}
            action={<Link to="/app/exams" className="text-xs text-accent-400">Manage exams</Link>}
          />
          {examPrep.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-ink-400 text-sm">No scheduled exams.</p>
              <Link to="/app/exams" className="text-xs text-accent-400 mt-1 inline-block">Add exam dates</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {examPrep.map(({ exam, daysLeft, completion }) => (
                <div key={exam.id} className="flex items-center gap-4 p-3 rounded-xl bg-ink-850/50">
                  <div className={`w-14 text-center shrink-0 rounded-xl py-2 ${daysLeft <= 7 ? 'bg-error/10' : daysLeft <= 21 ? 'bg-warning/10' : 'bg-ink-800'}`}>
                    <p className={`text-xl font-bold tabular ${daysLeft <= 7 ? 'text-error' : daysLeft <= 21 ? 'text-warning' : 'text-ink-200'}`}>
                      {daysLeft}
                    </p>
                    <p className="text-[10px] text-ink-500">days</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-100 truncate">{exam.name}</p>
                    <p className="text-xs text-ink-400">{exam.subject_name || 'All subjects'} · {exam.exam_type}</p>
                  </div>
                  <div className="w-28 shrink-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-ink-400">Prep</span>
                      <span className="tabular text-ink-300">{completion}%</span>
                    </div>
                    <Progress value={completion} size="sm" barClassName="" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Revision + weak areas */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Due for revision" icon={<RefreshCw size={16} />} />
            {revision.length === 0 ? (
              <p className="text-ink-400 text-sm py-2">Nothing due — keep chapters fresh with regular review.</p>
            ) : (
              <div className="space-y-2">
                {revision.map((r) => (
                  <Link
                    key={r.chapter.id}
                    to={`/app/subjects/${r.subject?.code}/${r.chapter.id}`}
                    className="block p-2.5 rounded-xl hover:bg-ink-850/70 transition-colors"
                  >
                    <p className="text-sm font-medium text-ink-100 truncate">{r.chapter.name}</p>
                    <p className="text-xs text-ink-400">{r.subject?.name} · idle {r.daysIdle}d · {r.completion}%</p>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Needs attention"
              icon={<AlertTriangle size={16} />}
              action={<Link to="/app/attention" className="text-xs text-accent-400">View all</Link>}
            />
            {priorities.length === 0 ? (
              <p className="text-ink-400 text-sm py-2">No weak chapters detected. Keep it up.</p>
            ) : (
              <div className="space-y-2">
                {priorities.filter((p) => p.completion < 50).slice(0, 3).map((p) => (
                  <Link
                    key={p.chapter.id}
                    to={`/app/subjects/${p.subject?.code}/${p.chapter.id}`}
                    className="block p-2.5 rounded-xl hover:bg-ink-850/70 transition-colors"
                  >
                    <p className="text-sm font-medium text-ink-100 truncate">{p.chapter.name}</p>
                    <p className="text-xs text-ink-400">{p.subject?.name} · {p.completion}% complete</p>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
