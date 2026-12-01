import { useState } from 'react';
import { BarChart3, Clock, Calendar, TrendingUp, Flame } from 'lucide-react';
import { useStudentData, getStreak } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatMinutes } from '@/lib/utils';

type Range = '7' | '30' | '90' | 'month';

export function AnalyticsPage() {
  const data = useStudentData();
  const [range, setRange] = useState<Range>('7');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  if (data.loading) return <PageLoader />;

  const completedSessions = data.studySessions.filter((s) => !s.is_active);
  const streak = getStreak(data.dailyLogs, data.studySessions);

  const isMonthMode = range === 'month';

  // Filter sessions by range or custom month
  let rangeSessions: typeof completedSessions;
  let days: number;
  let periodLabel: string;

  if (isMonthMode) {
    const monthStart = new Date(selectedYear, selectedMonth, 1);
    const monthEnd = new Date(selectedYear, selectedMonth + 1, 0, 23, 59, 59);
    rangeSessions = completedSessions.filter((s) => {
      const d = new Date(s.started_at);
      return d >= monthStart && d <= monthEnd;
    });
    days = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    periodLabel = monthStart.toLocaleString('en', { month: 'long', year: 'numeric' });
  } else {
    days = parseInt(range);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    rangeSessions = completedSessions.filter((s) => new Date(s.started_at) >= cutoff);
    periodLabel = `Last ${range} days`;
  }

  // Daily study time for the range
  const dailyData: { date: string; minutes: number }[] = [];
  if (isMonthMode) {
    for (let i = 1; i <= days; i++) {
      const dateStr = new Date(selectedYear, selectedMonth, i).toISOString().split('T')[0];
      const minutes = rangeSessions
        .filter((s) => s.started_at.startsWith(dateStr))
        .reduce((sum, s) => sum + s.duration_minutes, 0);
      dailyData.push({ date: dateStr, minutes });
    }
  } else {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const minutes = rangeSessions
        .filter((s) => s.started_at.startsWith(dateStr))
        .reduce((sum, s) => sum + s.duration_minutes, 0);
      dailyData.push({ date: dateStr, minutes });
    }
  }

  const totalMinutes = rangeSessions.reduce((sum, s) => sum + s.duration_minutes, 0);
  const avgPerDay = days > 0 ? Math.round(totalMinutes / days) : 0;
  const maxDay = Math.max(...dailyData.map((d) => d.minutes), 1);

  // For month mode: total submission count, study time average, total study time
  const totalSubmissions = isMonthMode
    ? rangeSessions.length
    : rangeSessions.length;

  // Subject distribution
  const subjectDist = data.subjects.map((s) => {
    const minutes = rangeSessions
      .filter((s2) => s2.subject_id === s.id)
      .reduce((sum, s2) => sum + s2.duration_minutes, 0);
    return { subject: s, minutes };
  }).filter((x) => x.minutes > 0).sort((a, b) => b.minutes - a.minutes);

  // Most productive day
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayTotals = [0, 0, 0, 0, 0, 0, 0];
  rangeSessions.forEach((s) => {
    const day = new Date(s.started_at).getDay();
    dayTotals[day] += s.duration_minutes;
  });
  const bestDayIdx = dayTotals.indexOf(Math.max(...dayTotals));
  const bestDay = dayTotals[bestDayIdx] > 0 ? dayNames[bestDayIdx] : '—';

  // Consistency calendar (last 30 days)
  const activeDates = new Set<string>();
  completedSessions.forEach((s) => {
    if (s.duration_minutes > 0) activeDates.add(s.started_at.split('T')[0]);
  });
  data.dailyLogs.forEach((l) => { if (l.total_minutes > 0) activeDates.add(l.log_date); });

  // Average session length
  const avgSession = rangeSessions.length > 0
    ? Math.round(rangeSessions.reduce((s, sess) => s + sess.duration_minutes, 0) / rangeSessions.length)
    : 0;

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold heading-display">Analytics</h1>
          <p className="text-ink-400 mt-1">Understand your study patterns and consistency.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex gap-1 bg-ink-850 rounded-xl p-1">
            {(['7', '30', '90', 'month'] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${range === r ? 'bg-accent-500 text-white' : 'text-ink-400 hover:text-ink-200'}`}
              >
                {r === 'month' ? 'Custom Month' : `${r} days`}
              </button>
            ))}
          </div>
          {isMonthMode && (
            <div className="flex gap-1 bg-ink-850 rounded-xl p-1">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="bg-transparent text-sm text-ink-200 px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer"
              >
                {monthNames.map((m, i) => (
                  <option key={m} value={i} className="bg-ink-850">{m}</option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="bg-transparent text-sm text-ink-200 px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y} className="bg-ink-850">{y}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader title={isMonthMode ? "Total Study Time" : "Total Study Time"} icon={<Clock size={16} />} />
          <p className="text-3xl font-bold">{formatMinutes(totalMinutes)}</p>
        </Card>
        <Card>
          <CardHeader title={isMonthMode ? "Daily Average" : "Daily Average"} icon={<TrendingUp size={16} />} />
          <p className="text-3xl font-bold">{formatMinutes(avgPerDay)}</p>
        </Card>
        {isMonthMode ? (
          <Card>
            <CardHeader title="Total Submissions" icon={<BarChart3 size={16} />} />
            <p className="text-3xl font-bold">{totalSubmissions}</p>
          </Card>
        ) : (
          <Card>
            <CardHeader title="Current Streak" icon={<Flame size={16} />} />
            <p className="text-3xl font-bold">{streak} <span className="text-base text-ink-500">days</span></p>
          </Card>
        )}
        <Card>
          <CardHeader title="Most Productive" icon={<Calendar size={16} />} />
          <p className="text-3xl font-bold">{bestDay}</p>
        </Card>
      </div>

      {/* Daily study chart */}
      <Card>
        <CardHeader title="Daily Study Time" subtitle={periodLabel} icon={<BarChart3 size={16} />} />
        {totalMinutes === 0 ? (
          <EmptyState title="No study sessions yet" description={isMonthMode ? "No sessions logged in this month." : "Start your first study session to build your analytics."} />
        ) : (
          <div className="pt-4">
            <div className="flex items-end gap-1 h-48">
              {dailyData.map((d) => {
                const height = (d.minutes / maxDay) * 100;
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center justify-end group relative" style={{ minWidth: isMonthMode ? '4px' : undefined }}>
                    <div
                      className="w-full rounded-t-md bg-accent-500/60 hover:bg-accent-500 transition-colors cursor-pointer"
                      style={{ height: `${Math.max(height, d.minutes > 0 ? 4 : 0)}%` }}
                    />
                    <div className="absolute bottom-full mb-2 hidden group-hover:block bg-ink-800 text-ink-100 text-xs px-2 py-1 rounded-lg whitespace-nowrap z-10">
                      {formatMinutes(d.minutes)}
                    </div>
                  </div>
                );
              })}
            </div>
            {range === '7' && (
              <div className="flex justify-between mt-2 text-xs text-ink-500">
                {dailyData.map((d) => <span key={d.date}>{new Date(d.date).toLocaleDateString('en', { weekday: 'short' })}</span>)}
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subject distribution */}
        <Card>
          <CardHeader title="Subject Distribution" />
          {subjectDist.length === 0 ? (
            <p className="text-ink-400 text-sm text-center py-8">No data for this range</p>
          ) : (
            <div className="space-y-3">
              {subjectDist.map(({ subject, minutes }) => {
                const pct = totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0;
                return (
                  <div key={subject.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-ink-200">{subject.name}</span>
                      <span className="text-ink-400">{formatMinutes(minutes)} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-ink-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: subject.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Study consistency calendar */}
        <Card>
          <CardHeader title="Study Consistency" subtitle="Last 30 days" icon={<Flame size={16} />} />
          <div className="grid grid-cols-10 gap-1.5">
            {Array.from({ length: 30 }).map((_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - (29 - i));
              const dateStr = d.toISOString().split('T')[0];
              const active = activeDates.has(dateStr);
              return (
                <div
                  key={i}
                  className={`aspect-square rounded-sm ${active ? 'bg-accent-500/60' : 'bg-ink-800/50'}`}
                  title={`${dateStr}: ${active ? 'Studied' : 'No study'}`}
                />
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-ink-400">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-ink-800/50" /> No study</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-accent-500/60" /> Studied</span>
          </div>
        </Card>
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Avg Session Length" />
          <p className="text-2xl font-bold">{formatMinutes(avgSession)}</p>
        </Card>
        <Card>
          <CardHeader title="Total Sessions" />
          <p className="text-2xl font-bold">{rangeSessions.length}</p>
        </Card>
        <Card>
          <CardHeader title="Most Studied Subject" />
          <p className="text-2xl font-bold">{subjectDist[0]?.subject.name || '—'}</p>
        </Card>
      </div>
    </div>
  );
}
