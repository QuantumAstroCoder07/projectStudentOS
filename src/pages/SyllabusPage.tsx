import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { useStudentData, getSubjectCompletion, getOverallCompletion } from '@/hooks/useStudentData';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { PageLoader } from '@/components/ui/Feedback';

export function SyllabusPage() {
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  const overall = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display">My Syllabus</h1>
        <p className="text-ink-400 mt-1">Track your completion across all subjects and chapters.</p>
      </div>

      {/* Overall progress */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-accent-500/10 rounded-full -translate-y-16 translate-x-16 blur-3xl" />
        <div className="relative">
          <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Total Syllabus</p>
          <p className="text-5xl font-bold mb-3">{overall}%</p>
          <Progress value={overall} size="lg" />
          <p className="text-sm text-ink-400 mt-2">
            {data.subjects.length} subjects · {data.chapters.length} chapters
          </p>
        </div>
      </Card>

      {/* Subject cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.subjects.map((subject) => {
          const completion = getSubjectCompletion(subject.id, data.chapters, data.studentChapters);
          const subjectChapters = data.chapters.filter((c) => c.subject_id === subject.id);
          const studentSubject = data.studentSubjects.find((s) => s.subject_id === subject.id);
          return (
            <Link key={subject.id} to={`/app/subjects/${subject.code}`}>
              <Card hover className="h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                    >
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink-100">{subject.name}</h3>
                      <p className="text-xs text-ink-400">{subjectChapters.length} chapters</p>
                    </div>
                  </div>
                  {studentSubject?.is_strong && (
                    <span className="badge bg-success/15 text-success text-xs">Strong</span>
                  )}
                  {studentSubject?.is_weak && (
                    <span className="badge bg-warning/15 text-warning text-xs">Weak</span>
                  )}
                </div>
                <div className="mb-2">
                  <Progress value={completion} size="md" showLabel />
                </div>
                <div className="flex items-center justify-between text-xs text-ink-400">
                  <span>{subject.has_paper2 ? 'Paper 1 & 2' : 'Single Paper'}</span>
                  <ChevronRight size={14} />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
