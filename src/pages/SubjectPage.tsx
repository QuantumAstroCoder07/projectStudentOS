import { useParams, Link } from 'react-router-dom';
import { ChevronRight, AlertTriangle, BookOpen, Info } from 'lucide-react';
import { useStudentData, getSubjectCompletion, getChapterCompletion } from '@/hooks/useStudentData';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatTimeAgo } from '@/lib/utils';
import { getStageCompletion, getNextAction, STEP_GUIDELINES, getProgressColor, getProgressTextColor } from '@/lib/stages';
import type { Chapter } from '@/lib/types';

export function SubjectPage() {
  const { subjectCode } = useParams();
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const subject = data.subjects.find((s) => s.code === subjectCode);
  if (!subject) {
    return <EmptyState icon={<AlertTriangle size={32} />} title="Subject not found" description="This subject doesn't exist." />;
  }

  const completion = getSubjectCompletion(subject.id, data.chapters, data.studentChapters);
  const subjectChapters = data.chapters
    .filter((c) => c.subject_id === subject.id)
    .sort((a, b) => a.sort_order - b.sort_order);

  const paper1Chapters = subjectChapters.filter((c) => c.paper === 1);
  const paper2Chapters = subjectChapters.filter((c) => c.paper === 2);

  const subjectExams = data.exams.filter((e) => e.subject_id === subject.id);
  const examAvg = subjectExams.length > 0 && subjectExams.every((e) => e.obtained_marks !== null)
    ? Math.round(subjectExams.reduce((s, e) => s + (e.obtained_marks! / e.total_marks) * 100, 0) / subjectExams.length)
    : null;

  const renderChapter = (chapter: Chapter) => {
    const sc = data.studentChapters.find((s) => s.chapter_id === chapter.id);
    const chCompletion = getChapterCompletion(chapter.id, data.chapters, data.studentChapters);
    const nextAction = sc?.stages && sc.stages.length > 0 ? getNextAction(sc.stages) : null;

    return (
      <Link key={chapter.id} to={`/app/subjects/${subject.code}/${chapter.id}`}>
        <Card hover className="mb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
              >
                {chapter.sort_order}
              </div>
              <div>
                <h3 className="font-semibold text-ink-100 text-sm">{chapter.name}</h3>
                <p className="text-xs text-ink-400">{chapter.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {chCompletion < 50 && <AlertTriangle size={14} className="text-warning" />}
              <span className={`text-sm font-medium tabular-nums ${getProgressTextColor(chCompletion)}`}>{chCompletion}%</span>
              <ChevronRight size={16} className="text-ink-500" />
            </div>
          </div>
          {/* Color-coded progress bar */}
          <div className="h-2 bg-ink-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${getProgressColor(chCompletion)}`}
              style={{ width: `${chCompletion}%` }}
            />
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-ink-500">
            {nextAction && (
              <span className="flex items-center gap-1 text-accent-400">
                Next: {nextAction}
              </span>
            )}
            {sc?.last_studied_at && <span>Last studied {formatTimeAgo(sc.last_studied_at)}</span>}
          </div>
          {nextAction && STEP_GUIDELINES[nextAction] && (
            <div className="mt-2 p-2 rounded-lg bg-ink-850/50 flex items-start gap-1.5">
              <Info size={12} className="shrink-0 mt-0.5 text-ink-500" />
              <p className="text-xs text-ink-400">{STEP_GUIDELINES[nextAction]}</p>
            </div>
          )}
        </Card>
      </Link>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-2 text-sm text-ink-400">
        <Link to="/app/subjects" className="hover:text-ink-200">Subjects</Link>
        <ChevronRight size={14} />
        <span className="text-ink-200">{subject.name}</span>
      </div>

      <Card className="relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-48 h-48 rounded-full -translate-y-16 translate-x-16 blur-3xl"
          style={{ backgroundColor: `${subject.color}15` }}
        />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
            >
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold heading-display">{subject.name}</h1>
              <p className="text-ink-400 text-sm mt-0.5">
                {subjectChapters.length} chapters · {subject.has_paper2 ? 'Paper 1 & 2' : 'Single paper'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">{completion}%</p>
            <p className="text-sm text-ink-400">Complete</p>
          </div>
        </div>
        <div className="mt-4">
          <Progress value={completion} size="lg" />
        </div>
        {examAvg !== null && (
          <div className="flex items-center gap-4 mt-4">
            <Badge variant="blue">Exam avg: {examAvg}%</Badge>
            <Badge variant="gray">{subjectExams.length} exams</Badge>
          </div>
        )}
      </Card>

      {subject.has_paper2 && paper2Chapters.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink-300 uppercase tracking-wide mb-3">Paper 1</h2>
          {paper1Chapters.map(renderChapter)}
        </div>
      )}
      {subject.has_paper2 && paper2Chapters.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink-300 uppercase tracking-wide mb-3">Paper 2</h2>
          {paper2Chapters.map(renderChapter)}
        </div>
      )}
      {(!subject.has_paper2 || paper2Chapters.length === 0) && (
        <div>{subjectChapters.map(renderChapter)}</div>
      )}
    </div>
  );
}
