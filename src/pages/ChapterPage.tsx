import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, AlertTriangle, Lightbulb, Info, ListChecks } from 'lucide-react';
import { useStudentData, getChapterCompletion } from '@/hooks/useStudentData';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { initStages, getStageCompletion, getNextAction, STEP_GUIDELINES, getProgressColor, getProgressTextColor } from '@/lib/stages';
import type { StageData, StageStatus } from '@/lib/types';

export function ChapterPage() {
  const { subjectCode, chapterId } = useParams();
  const { profile } = useAuth();
  const data = useStudentData();
  const [expandedStage, setExpandedStage] = useState<number | null>(null);
  const [stages, setStages] = useState<StageData[]>([]);
  const [studentChapterId, setStudentChapterId] = useState<string | null>(null);

  useEffect(() => {
    const sc = data.studentChapters.find((s) => s.chapter_id === chapterId);
    if (sc?.stages && sc.stages.length > 0) {
      setStages(sc.stages);
    } else {
      setStages(initStages());
    }
    setStudentChapterId(sc?.id ?? null);
  }, [subjectCode, chapterId, data.studentChapters]);

  if (data.loading) return <PageLoader />;

  const subject = data.subjects.find((s) => s.code === subjectCode);
  const chapter = data.chapters.find((c) => c.id === chapterId);
  if (!subject || !chapter) {
    return <EmptyState icon={<AlertTriangle size={32} />} title="Chapter not found" />;
  }

  const completion = getChapterCompletion(chapter.id, data.chapters, data.studentChapters);
  const stageCompletion = getStageCompletion(stages);
  const nextAction = getNextAction(stages);
  const doneCount = stages.filter((s) => s.status === 'done').length;

  const updateStageStatus = async (index: number, status: StageStatus) => {
    if (!profile) return;
    const updatedStages = stages.map((s, i) => (i === index ? { ...s, status } : s));
    setStages(updatedStages);
    const newPct = getStageCompletion(updatedStages);

    if (studentChapterId) {
      await supabase.from('student_chapters').update({
        stages: updatedStages,
        completion_pct: newPct,
        last_studied_at: new Date().toISOString(),
      }).eq('id', studentChapterId);
    } else {
      const { data: inserted } = await supabase.from('student_chapters').insert({
        user_id: profile.user_id,
        chapter_id: chapter.id,
        stages: updatedStages,
        completion_pct: newPct,
        last_studied_at: new Date().toISOString(),
      }).select('id').single();
      if (inserted) setStudentChapterId(inserted.id);
    }
    data.refetch();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-ink-400">
        <Link to="/app/subjects" className="hover:text-ink-200">Subjects</Link>
        <ChevronRight size={14} />
        <Link to={`/app/subjects/${subject.code}`} className="hover:text-ink-200">{subject.name}</Link>
        <ChevronRight size={14} />
        <span className="text-ink-200">{chapter.name}</span>
      </div>

      {/* Header */}
      <Card className="relative overflow-hidden">
        <div
          className="absolute top-0 right-0 w-48 h-48 rounded-full -translate-y-16 translate-x-16 blur-3xl"
          style={{ backgroundColor: `${subject.color}15` }}
        />
        <div className="relative">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="gray">Chapter {chapter.sort_order}</Badge>
            {chapter.paper === 2 && <Badge variant="purple">Paper 2</Badge>}
            {completion < 50 && <Badge variant="yellow">Needs attention</Badge>}
          </div>
          <h1 className="text-2xl font-bold heading-display mb-1">{chapter.name}</h1>
          <p className="text-ink-400 text-sm">{chapter.description}</p>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-ink-300">Chapter Progress</span>
              <span className={`text-lg font-bold ${getProgressTextColor(stageCompletion)}`}>{stageCompletion}%</span>
            </div>
            <div className="h-3 bg-ink-800 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${getProgressColor(stageCompletion)}`} style={{ width: `${stageCompletion}%` }} />
            </div>
            <p className="text-xs text-ink-400 mt-2">{doneCount} / {stages.length} steps completed</p>
          </div>
        </div>
      </Card>

      {/* Learning Steps */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <ListChecks size={16} className="text-accent-400" />
          <h2 className="text-sm font-semibold text-ink-300 uppercase tracking-wide">Learning Steps</h2>
          <span className="text-xs text-ink-500">({stages.length} steps)</span>
        </div>
        {nextAction && (
          <div className="mb-3 p-3 rounded-xl bg-accent-500/10 border border-accent-500/20">
            <p className="text-xs font-semibold text-accent-400 mb-1">Next Action: {nextAction}</p>
            {STEP_GUIDELINES[nextAction] && (
              <p className="text-xs text-ink-300 flex items-start gap-1.5">
                <Info size={12} className="shrink-0 mt-0.5 text-ink-500" />
                {STEP_GUIDELINES[nextAction]}
              </p>
            )}
          </div>
        )}
        <div className="space-y-1.5">
          {stages.map((stage, idx) => {
            const isExpanded = expandedStage === idx;
            const statusColors: Record<StageStatus, string> = {
              done: 'bg-success/15 text-success border-success/30',
              partial: 'bg-warning/15 text-warning border-warning/30',
              pending: 'bg-ink-800/50 text-ink-400 border-ink-700/40',
            };
            return (
              <Card key={idx} className="p-0 overflow-hidden">
                <div
                  className="flex items-center gap-3 p-3 cursor-pointer hover:bg-ink-800/30 transition-colors"
                  onClick={() => setExpandedStage(isExpanded ? null : idx)}
                >
                  <span className="text-xs text-ink-500 font-mono w-6 shrink-0">{String(idx + 1).padStart(2, '0')}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${stage.status === 'done' ? 'text-ink-500 line-through' : 'text-ink-100'}`}>
                      {stage.stage}
                    </p>
                  </div>
                  <div className={`px-2 py-0.5 rounded-md text-xs font-medium border ${statusColors[stage.status]}`}>
                    {stage.status}
                  </div>
                  <ChevronRight size={14} className={`text-ink-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </div>
                {isExpanded && (
                  <div className="px-3 pb-3 ml-9 space-y-2 animate-slide-up">
                    {STEP_GUIDELINES[stage.stage] && (
                      <div className="p-2.5 rounded-lg bg-accent-500/5 border border-accent-500/15">
                        <p className="text-xs font-semibold text-accent-400 flex items-center gap-1.5 mb-1">
                          <Lightbulb size={12} /> Why this step matters
                        </p>
                        <p className="text-xs text-ink-300">{STEP_GUIDELINES[stage.stage]}</p>
                      </div>
                    )}
                    <div className="flex gap-1.5">
                      {(['done', 'partial', 'pending'] as StageStatus[]).map((s) => (
                        <button
                          key={s}
                          onClick={(e) => { e.stopPropagation(); updateStageStatus(idx, s); }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            stage.status === s
                              ? s === 'done' ? 'bg-success text-white' : s === 'partial' ? 'bg-warning text-white' : 'bg-ink-700 text-ink-200'
                              : 'bg-ink-800/50 text-ink-400 hover:bg-ink-700/50'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
