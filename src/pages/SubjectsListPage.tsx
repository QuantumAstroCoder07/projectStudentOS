import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { useStudentData, getSubjectCompletion } from '@/hooks/useStudentData';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Feedback';

export function SubjectsListPage() {
  const data = useStudentData();

  if (data.loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold heading-display">Subjects</h1>
        <p className="text-ink-400 mt-1">Browse your subjects and track chapter-level progress.</p>
      </div>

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
                  <div className="flex flex-col gap-1 items-end">
                    {studentSubject?.is_strong && <Badge variant="green">Strong</Badge>}
                    {studentSubject?.is_weak && <Badge variant="yellow">Weak</Badge>}
                  </div>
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
