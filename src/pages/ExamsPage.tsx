import { useState } from 'react';
import { Plus, FileText, TrendingUp, Award } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useStudentData, getExamAverage, getSubjectExamAverage } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatDate, percentage } from '@/lib/utils';
import type { Exam } from '@/lib/types';

export function ExamsPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [form, setForm] = useState({
    name: '',
    subject_id: '',
    exam_date: '',
    total_marks: 100,
    obtained_marks: '',
    duration_minutes: 180,
    exam_type: 'Class Test',
  });

  if (data.loading) return <PageLoader />;

  const overallAvg = getExamAverage(data.exams);
  const scoredExams = data.exams.filter((e) => e.obtained_marks !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const subject = data.subjects.find((s) => s.id === form.subject_id);
    const payload = {
      user_id: profile.user_id,
      name: form.name,
      subject_id: form.subject_id || null,
      subject_name: subject?.name || '',
      exam_date: form.exam_date || null,
      total_marks: form.total_marks,
      obtained_marks: form.obtained_marks === '' ? null : parseInt(form.obtained_marks),
      duration_minutes: form.duration_minutes,
      exam_type: form.exam_type,
    };
    if (editingExam) {
      await supabase.from('exams').update(payload).eq('id', editingExam.id);
    } else {
      await supabase.from('exams').insert(payload);
    }
    setShowModal(false);
    setEditingExam(null);
    setForm({ name: '', subject_id: '', exam_date: '', total_marks: 100, obtained_marks: '', duration_minutes: 180, exam_type: 'Class Test' });
    data.refetch();
  };

  const openEdit = (exam: Exam) => {
    setEditingExam(exam);
    setForm({
      name: exam.name,
      subject_id: exam.subject_id || '',
      exam_date: exam.exam_date || '',
      total_marks: exam.total_marks,
      obtained_marks: exam.obtained_marks?.toString() || '',
      duration_minutes: exam.duration_minutes,
      exam_type: exam.exam_type,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('exams').delete().eq('id', id);
    data.refetch();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold heading-display">My Exams</h1>
          <p className="text-ink-400 mt-1">Track your exam results and performance trends.</p>
        </div>
        <Button onClick={() => { setEditingExam(null); setForm({ name: '', subject_id: '', exam_date: '', total_marks: 100, obtained_marks: '', duration_minutes: 180, exam_type: 'Class Test' }); setShowModal(true); }}>
          <Plus size={16} /> Add Exam
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader title="Overall Average" icon={<TrendingUp size={16} />} />
          <p className="text-4xl font-bold">{overallAvg !== null ? `${overallAvg}%` : '—'}</p>
          <p className="text-sm text-ink-400 mt-1">{scoredExams.length} exams scored</p>
        </Card>
        <Card>
          <CardHeader title="Best Subject" icon={<Award size={16} />} />
          {(() => {
            const best = data.subjects.reduce<{ name: string; avg: number } | null>((acc, s) => {
              const avg = getSubjectExamAverage(s.id, data.exams);
              if (avg === null) return acc;
              if (acc === null || avg > acc.avg) return { name: s.name, avg };
              return acc;
            }, null);
            return best ? (
              <>
                <p className="text-2xl font-bold">{best.name}</p>
                <p className="text-sm text-ink-400 mt-1">Average: {best.avg}%</p>
              </>
            ) : <p className="text-ink-400">No data yet</p>;
          })()}
        </Card>
        <Card>
          <CardHeader title="Weakest Subject" icon={<TrendingUp size={16} />} />
          {(() => {
            const worst = data.subjects.reduce<{ name: string; avg: number } | null>((acc, s) => {
              const avg = getSubjectExamAverage(s.id, data.exams);
              if (avg === null) return acc;
              if (acc === null || avg < acc.avg) return { name: s.name, avg };
              return acc;
            }, null);
            return worst ? (
              <>
                <p className="text-2xl font-bold">{worst.name}</p>
                <p className="text-sm text-ink-400 mt-1">Average: {worst.avg}%</p>
              </>
            ) : <p className="text-ink-400">No data yet</p>;
          })()}
        </Card>
      </div>

      {/* Exam list */}
      <Card>
        <CardHeader title="All Exams" icon={<FileText size={16} />} />
        {data.exams.length === 0 ? (
          <EmptyState
            icon={<FileText size={32} />}
            title="No exams added"
            description="Add your first exam to track your performance."
            action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Add Exam</Button>}
          />
        ) : (
          <div className="space-y-2">
            {data.exams.map((exam) => {
              const pct = exam.obtained_marks !== null ? percentage(exam.obtained_marks, exam.total_marks) : null;
              return (
                <div key={exam.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-ink-800/30 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-ink-100 truncate">{exam.name}</p>
                      <Badge variant="gray">{exam.exam_type}</Badge>
                    </div>
                    <p className="text-xs text-ink-400 mt-0.5">
                      {exam.subject_name || 'General'} · {formatDate(exam.exam_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    {pct !== null ? (
                      <>
                        <p className="text-sm font-bold text-ink-100">{exam.obtained_marks} / {exam.total_marks}</p>
                        <p className={`text-xs font-medium ${pct >= 80 ? 'text-success' : pct >= 60 ? 'text-warning' : 'text-error'}`}>{pct}%</p>
                      </>
                    ) : (
                      <p className="text-sm text-ink-400">Pending</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(exam)} className="btn-ghost p-1.5 text-xs">Edit</button>
                    <button onClick={() => handleDelete(exam.id)} className="btn-ghost p-1.5 text-xs text-error">Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingExam ? 'Edit Exam' : 'Add Exam'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Exam Name</label>
            <input className="input w-full" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="First Term Exam" />
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Subject</label>
            <select className="input w-full" value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })}>
              <option value="">Select subject</option>
              {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Date</label>
              <input type="date" className="input w-full" value={form.exam_date} onChange={(e) => setForm({ ...form, exam_date: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Exam Type</label>
              <select className="input w-full" value={form.exam_type} onChange={(e) => setForm({ ...form, exam_type: e.target.value })}>
                {['Class Test', 'Model Test', 'Board Exam', 'Mock Test', 'Quiz'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Total Marks</label>
              <input type="number" className="input w-full" required value={form.total_marks} onChange={(e) => setForm({ ...form, total_marks: parseInt(e.target.value) || 100 })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Obtained Marks</label>
              <input type="number" className="input w-full" value={form.obtained_marks} onChange={(e) => setForm({ ...form, obtained_marks: e.target.value })} placeholder="Leave empty if pending" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="flex-1">{editingExam ? 'Update' : 'Add'} Exam</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
