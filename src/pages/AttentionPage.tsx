import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Clock, TrendingDown, BookOpen } from 'lucide-react';
import { useStudentData, getChapterCompletion, getSubjectExamAverage } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatTimeAgo } from '@/lib/utils';

type WeakChapter = {
  chapterId: string;
  chapterName: string;
  subjectName: string;
  subjectCode: string;
  subjectColor: string;
  completion: number;
  examAvg: number | null;
  daysInactive: number | null;
  priorityScore: number;
  reasons: string[];
};

export function AttentionPage() {
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const weakChapters: WeakChapter[] = data.studentChapters
    .map((sc) => {
      const chapter = data.chapters.find((c) => c.id === sc.chapter_id);
      if (!chapter) return null;
      const subject = data.subjects.find((s) => s.id === chapter.subject_id);
      if (!subject) return null;
      const completion = getChapterCompletion(chapter.id, data.chapters, data.studentChapters);
      const examAvg = getSubjectExamAverage(subject.id, data.exams);

      // Days inactive
      let daysInactive: number | null = null;
      if (sc.last_studied_at) {
        daysInactive = Math.floor((Date.now() - new Date(sc.last_studied_at).getTime()) / (1000 * 60 * 60 * 24));
      } else {
        daysInactive = 999; // never studied
      }

      // Priority score (0-100)
      let score = 0;
      const reasons: string[] = [];
      if (completion < 50) { score += 40; reasons.push(`Low completion (${completion}%)`); }
      if (completion < 25) { score += 15; }
      if (examAvg !== null && examAvg < 60) { score += 25; reasons.push(`Low exam average (${examAvg}%)`); }
      if (daysInactive > 7) { score += 20; reasons.push(`Inactive for ${daysInactive === 999 ? 'never' : `${daysInactive} days`}`); }
      if (daysInactive > 14) { score += 10; }
      if (chapter.weight >= 3) { score += 10; reasons.push('High-weight chapter'); }
      score = Math.min(score, 100);

      return {
        chapterId: chapter.id,
        chapterName: chapter.name,
        subjectName: subject.name,
        subjectCode: subject.code,
        subjectColor: subject.color,
        completion,
        examAvg,
        daysInactive,
        priorityScore: score,
        reasons,
      } as WeakChapter;
    })
    .filter((x): x is WeakChapter => x !== null && x.priorityScore > 20)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display flex items-center gap-2">
          <AlertTriangle className="text-warning" /> Emergency Attention
        </h1>
        <p className="text-ink-400 mt-1">Chapters that need your focus, ranked by priority score.</p>
      </div>

      {weakChapters.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen size={32} />}
            title="No weak chapters detected"
            description="Great work. Keep your progress consistent."
          />
        </Card>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader title="Chapters Needing Attention" />
              <p className="text-3xl font-bold text-warning">{weakChapters.length}</p>
            </Card>
            <Card>
              <CardHeader title="Highest Priority" />
              <p className="text-3xl font-bold text-error">{weakChapters[0]?.priorityScore || 0}<span className="text-base text-ink-500">/100</span></p>
            </Card>
            <Card>
              <CardHeader title="Avg Completion" />
              <p className="text-3xl font-bold">{Math.round(weakChapters.reduce((s, c) => s + c.completion, 0) / weakChapters.length)}%</p>
            </Card>
          </div>

          {/* Weak chapters list */}
          <div className="space-y-3">
            {weakChapters.map((ch, idx) => (
              <Link key={ch.chapterId} to={`/app/subjects/${ch.subjectCode}/${ch.chapterId}`}>
                <Card hover>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-error/15 text-error flex items-center justify-center text-sm font-bold shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-ink-100">{ch.chapterName}</h3>
                        <span className="text-xs text-ink-400">{ch.subjectName}</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {ch.reasons.map((r, i) => (
                          <Badge key={i} variant="yellow">{r}</Badge>
                        ))}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-ink-400">Completion</span>
                          <Progress value={ch.completion} size="sm" className="mt-1" />
                        </div>
                        {ch.examAvg !== null && (
                          <div>
                            <span className="text-ink-400">Exam Average</span>
                            <p className={`font-medium mt-1 ${ch.examAvg < 60 ? 'text-error' : 'text-ink-200'}`}>{ch.examAvg}%</p>
                          </div>
                        )}
                        {ch.daysInactive !== null && ch.daysInactive > 0 && (
                          <div>
                            <span className="text-ink-400">Last Studied</span>
                            <p className="font-medium text-ink-200 mt-1 flex items-center gap-1">
                              <Clock size={12} /> {ch.daysInactive === 999 ? 'Never' : `${ch.daysInactive}d ago`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-ink-400 mb-1">Priority</p>
                      <p className="text-2xl font-bold text-error">{ch.priorityScore}</p>
                      <ArrowRight size={16} className="text-ink-500 mt-2" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
