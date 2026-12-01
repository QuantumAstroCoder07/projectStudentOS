import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Award } from 'lucide-react';
import { useStudentData, getSubjectExamAverage, getExamAverage } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatDate, percentage } from '@/lib/utils';

export function PerformancePage() {
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const scoredExams = data.exams.filter((e) => e.obtained_marks !== null);
  const overallAvg = getExamAverage(data.exams);

  // Sort exams by date for trend
  const sortedExams = [...scoredExams].sort((a, b) => {
    const da = a.exam_date ? new Date(a.exam_date).getTime() : 0;
    const db = b.exam_date ? new Date(b.exam_date).getTime() : 0;
    return da - db;
  });

  // Determine trend
  let trend: 'improving' | 'stable' | 'declining' | 'insufficient' = 'insufficient';
  if (sortedExams.length >= 2) {
    const recent = sortedExams.slice(-3);
    const firstAvg = recent.slice(0, Math.ceil(recent.length / 2)).reduce((s, e) => s + percentage(e.obtained_marks!, e.total_marks), 0) / Math.ceil(recent.length / 2);
    const lastAvg = recent.slice(Math.floor(recent.length / 2)).reduce((s, e) => s + percentage(e.obtained_marks!, e.total_marks), 0) / Math.floor(recent.length / 2);
    if (lastAvg - firstAvg > 5) trend = 'improving';
    else if (firstAvg - lastAvg > 5) trend = 'declining';
    else trend = 'stable';
  }

  // Subject performance
  const subjectPerf = data.subjects.map((s) => {
    const exams = scoredExams.filter((e) => e.subject_id === s.id);
    if (exams.length === 0) return null;
    const avg = getSubjectExamAverage(s.id, data.exams) ?? 0;
    const best = Math.max(...exams.map((e) => percentage(e.obtained_marks!, e.total_marks)));
    const lowest = Math.min(...exams.map((e) => percentage(e.obtained_marks!, e.total_marks)));
    return { subject: s, avg, best, lowest, count: exams.length };
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display">My Performance</h1>
        <p className="text-ink-400 mt-1">Analyze your exam results and identify trends.</p>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Exam Average" />
          <p className="text-4xl font-bold">{overallAvg !== null ? `${overallAvg}%` : '—'}</p>
          <p className="text-sm text-ink-400 mt-1">{scoredExams.length} exams</p>
        </Card>
        <Card>
          <CardHeader title="Performance Trend" />
          {trend === 'insufficient' ? (
            <p className="text-ink-400">Need more data</p>
          ) : (
            <div className="flex items-center gap-2">
              {trend === 'improving' && <TrendingUp className="text-success" />}
              {trend === 'declining' && <TrendingDown className="text-error" />}
              {trend === 'stable' && <Minus className="text-warning" />}
              <span className={`text-2xl font-bold capitalize ${trend === 'improving' ? 'text-success' : trend === 'declining' ? 'text-error' : 'text-warning'}`}>
                {trend}
              </span>
            </div>
          )}
        </Card>
        <Card>
          <CardHeader title="Consistency" />
          {scoredExams.length > 0 ? (
            <>
              <p className="text-4xl font-bold">{Math.round(scoredExams.length / Math.max(1, data.exams.length) * 100)}%</p>
              <p className="text-sm text-ink-400 mt-1">{scoredExams.length} of {data.exams.length} scored</p>
            </>
          ) : <p className="text-ink-400">No data</p>}
        </Card>
      </div>

      {/* Trend chart */}
      <Card>
        <CardHeader title="Performance Trend" subtitle="Your exam scores over time" />
        {sortedExams.length < 2 ? (
          <EmptyState title="Not enough data" description="Add at least 2 exam results to see your trend." />
        ) : (
          <div className="pt-8 pb-4">
            <div className="relative h-48">
              <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                <line x1="0" y1="0" x2="400" y2="0" stroke="currentColor" strokeWidth="0.5" className="text-ink-800" />
                <line x1="0" y1="50" x2="400" y2="50" stroke="currentColor" strokeWidth="0.5" className="text-ink-800" />
                <line x1="0" y1="100" x2="400" y2="100" stroke="currentColor" strokeWidth="0.5" className="text-ink-800" />
                <line x1="0" y1="150" x2="400" y2="150" stroke="currentColor" strokeWidth="0.5" className="text-ink-800" />
                <line x1="0" y1="200" x2="400" y2="200" stroke="currentColor" strokeWidth="0.5" className="text-ink-800" />
                {(() => {
                  const max = 100;
                  const points = sortedExams.map((e, i) => {
                    const x = (i / (sortedExams.length - 1)) * 400;
                    const y = 200 - (percentage(e.obtained_marks!, e.total_marks) / max) * 200;
                    return { x, y, pct: percentage(e.obtained_marks!, e.total_marks), name: e.name };
                  });
                  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  return (
                    <>
                      <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" />
                      {points.map((p, i) => (
                        <g key={i}>
                          <circle cx={p.x} cy={p.y} r="4" fill="#3b82f6" />
                          <text x={p.x} y={p.y - 10} textAnchor="middle" className="text-xs fill-ink-400">{p.pct}%</text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
            <div className="flex justify-between mt-2 text-xs text-ink-500">
              {sortedExams.map((e) => <span key={e.id}>{formatDate(e.exam_date)}</span>)}
            </div>
          </div>
        )}
      </Card>

      {/* Subject performance */}
      <Card>
        <CardHeader title="Subject Performance" icon={<Award size={16} />} />
        {subjectPerf.length === 0 ? (
          <EmptyState title="No subject data" description="Add exams with subjects to see performance breakdown." />
        ) : (
          <div className="space-y-4">
            {subjectPerf.map((sp) => (
              <div key={sp.subject.id}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: sp.subject.color }}
                    />
                    <span className="text-sm font-medium text-ink-100">{sp.subject.name}</span>
                    <Badge variant="gray">{sp.count} exams</Badge>
                  </div>
                  <span className="text-sm font-bold">{sp.avg}%</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-ink-400">
                  <div>Best: <span className="text-success font-medium">{sp.best}%</span></div>
                  <div>Lowest: <span className="text-error font-medium">{sp.lowest}%</span></div>
                  <div>Avg: <span className="text-ink-200 font-medium">{sp.avg}%</span></div>
                </div>
                <Progress value={sp.avg} size="sm" className="mt-2" />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent exams */}
      <Card>
        <CardHeader title="Recent Exams" action={<Link to="/app/exams" className="text-xs text-accent-400">View all</Link>} />
        {scoredExams.length === 0 ? (
          <p className="text-ink-400 text-sm text-center py-4">No scored exams yet</p>
        ) : (
          <div className="space-y-2">
            {scoredExams.slice(0, 5).map((exam) => {
              const pct = percentage(exam.obtained_marks!, exam.total_marks);
              return (
                <div key={exam.id} className="flex items-center justify-between p-3 rounded-lg bg-ink-800/30">
                  <div>
                    <p className="text-sm font-medium text-ink-100">{exam.name}</p>
                    <p className="text-xs text-ink-400">{exam.subject_name} · {formatDate(exam.exam_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{exam.obtained_marks}/{exam.total_marks}</p>
                    <p className={`text-xs ${pct >= 80 ? 'text-success' : pct >= 60 ? 'text-warning' : 'text-error'}`}>{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
