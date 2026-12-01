import { useState } from 'react';
import { Calendar, Clock, Check, FileText, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { useStudentData } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatMinutes } from '@/lib/utils';

export function DailyLogPage() {
  const data = useStudentData();
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  if (data.loading) return <PageLoader />;

  const year = selectedMonth.getFullYear();
  const month = selectedMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  // Build a map of date -> study data
  const dateMap = new Map<string, { minutes: number; sessions: number }>();
  data.studySessions.filter((s) => !s.is_active).forEach((s) => {
    const dateStr = s.started_at.split('T')[0];
    const existing = dateMap.get(dateStr) || { minutes: 0, sessions: 0 };
    existing.minutes += s.duration_minutes;
    existing.sessions += 1;
    dateMap.set(dateStr, existing);
  });
  data.dailyLogs.forEach((l) => {
    const existing = dateMap.get(l.log_date) || { minutes: 0, sessions: 0 };
    existing.minutes = Math.max(existing.minutes, l.total_minutes);
    dateMap.set(l.log_date, existing);
  });

  const monthName = selectedMonth.toLocaleString('en', { month: 'long', year: 'numeric' });
  const today = new Date().toISOString().split('T')[0];
  const bgClasses = ['bg-ink-800/30', 'bg-accent-500/20', 'bg-accent-500/40', 'bg-accent-500/60', 'bg-accent-500/80', 'bg-accent-500'];

  // Today's details
  const todayData = dateMap.get(today);
  const todaySessions = data.studySessions.filter((s) => !s.is_active && s.started_at.startsWith(today));

  // Subject breakdown for today
  const subjectBreakdown: { name: string; minutes: number; color: string }[] = [];
  todaySessions.forEach((s) => {
    const subj = data.subjects.find((sub) => sub.id === s.subject_id);
    const existing = subjectBreakdown.find((sb) => sb.name === (s.subject_name || 'General'));
    if (existing) {
      existing.minutes += s.duration_minutes;
    } else {
      subjectBreakdown.push({ name: s.subject_name || 'General', minutes: s.duration_minutes, color: subj?.color || '#3b82f6' });
    }
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display">Daily Log</h1>
        <p className="text-ink-400 mt-1">Calendar view of your study history.</p>
      </div>

      {/* Calendar */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-ink-100">{monthName}</h2>
          <div className="flex gap-1">
            <button onClick={() => setSelectedMonth(new Date(year, month - 1, 1))} className="btn-ghost p-1.5">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => setSelectedMonth(new Date(year, month + 1, 1))} className="btn-ghost p-1.5">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-500 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startDayOfWeek }).map((_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = new Date(year, month, day).toISOString().split('T')[0];
            const dayData = dateMap.get(dateStr);
            const isToday = dateStr === today;
            const hasStudy = dayData && dayData.minutes > 0;
            const intensity = hasStudy ? Math.min(4, Math.floor(dayData.minutes / 30) + 1) : 0;
            return (
              <div
                key={day}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs ${bgClasses[intensity]} ${isToday ? 'ring-1 ring-accent-500' : ''} ${hasStudy ? 'cursor-pointer' : ''}`}
              >
                <span className={hasStudy ? 'text-white font-medium' : 'text-ink-400'}>{day}</span>
                {hasStudy && <span className="text-[10px] text-white/80">{formatMinutes(dayData!.minutes)}</span>}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-3 mt-4 text-xs text-ink-400">
          <span>Less</span>
          {bgClasses.map((bg, i) => <div key={i} className={`w-3 h-3 rounded ${bg}`} />)}
          <span>More</span>
        </div>
      </Card>

      {/* Today's details */}
      <Card>
        <CardHeader title="Today's Details" icon={<Clock size={16} />} />
        {!todayData || todayData.minutes === 0 ? (
          <EmptyState icon={<Calendar size={32} />} title="No study logged today" description="Start a study session to see it here." />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-ink-800/30">
                <p className="text-xs text-ink-400">Study Time</p>
                <p className="text-xl font-bold">{formatMinutes(todayData.minutes)}</p>
              </div>
              <div className="p-3 rounded-xl bg-ink-800/30">
                <p className="text-xs text-ink-400">Sessions</p>
                <p className="text-xl font-bold">{todayData.sessions}</p>
              </div>
              <div className="p-3 rounded-xl bg-ink-800/30">
                <p className="text-xs text-ink-400">Subjects</p>
                <p className="text-xl font-bold">{subjectBreakdown.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-ink-800/30">
                <p className="text-xs text-ink-400">Avg Session</p>
                <p className="text-xl font-bold">{formatMinutes(Math.round(todayData.minutes / todayData.sessions))}</p>
              </div>
            </div>

            {/* Auto-comment */}
            {(() => {
              const todayLog = data.dailyLogs.find((l) => l.log_date === today);
              if (todayLog?.auto_comment) {
                return (
                  <div className="p-3 rounded-xl bg-accent-500/10 border border-accent-500/20 flex items-start gap-2.5">
                    <MessageCircle size={16} className="shrink-0 mt-0.5 text-accent-400" />
                    <div>
                      <p className="text-xs font-semibold text-accent-400 mb-0.5">Mentor's Note</p>
                      <p className="text-sm text-ink-300">{todayLog.auto_comment}</p>
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* Subject breakdown */}
            {subjectBreakdown.length > 0 && (
              <div>
                <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Subject Breakdown</p>
                <div className="space-y-2">
                  {subjectBreakdown.sort((a, b) => b.minutes - a.minutes).map((sb, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: sb.color }} />
                      <span className="text-sm text-ink-200 flex-1">{sb.name}</span>
                      <span className="text-sm font-medium text-ink-300">{formatMinutes(sb.minutes)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session list */}
            {todaySessions.length > 0 && (
              <div>
                <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Sessions</p>
                <div className="space-y-2">
                  {todaySessions.map((s) => (
                    <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg bg-ink-800/30">
                      <Clock size={14} className="text-ink-500" />
                      <div className="flex-1">
                        <p className="text-sm text-ink-200">{s.subject_name || 'General Study'}</p>
                        <p className="text-xs text-ink-500">{s.chapter_name || '—'} · {new Date(s.started_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <span className="text-sm font-medium text-accent-400">{formatMinutes(s.duration_minutes)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Log History */}
      <Card>
        <CardHeader title="Log History" icon={<FileText size={16} />} />
        {data.dailyLogs.length === 0 ? (
          <p className="text-ink-400 text-sm text-center py-6">No log entries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-500 border-b border-ink-700/40">
                  <th className="pb-2 pr-4 font-medium">Date</th>
                  <th className="pb-2 pr-4 font-medium">Study Time</th>
                  <th className="pb-2 pr-4 font-medium">Tasks</th>
                  <th className="pb-2 pr-4 font-medium">Questions</th>
                  <th className="pb-2 font-medium">Mentor's Note</th>
                </tr>
              </thead>
              <tbody>
                {data.dailyLogs.slice(0, 20).map((log) => (
                  <tr key={log.id} className="border-b border-ink-700/20 hover:bg-ink-800/30 transition-colors">
                    <td className="py-2.5 pr-4 text-ink-200 whitespace-nowrap">{log.log_date}</td>
                    <td className="py-2.5 pr-4 text-ink-300 whitespace-nowrap">{formatMinutes(log.total_minutes)}</td>
                    <td className="py-2.5 pr-4 text-ink-400">{log.tasks_completed}</td>
                    <td className="py-2.5 pr-4 text-ink-400">{log.questions_solved}</td>
                    <td className="py-2.5 text-ink-400 text-xs">{log.auto_comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
