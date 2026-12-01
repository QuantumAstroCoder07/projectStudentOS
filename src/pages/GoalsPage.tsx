import { useState } from 'react';
import { Plus, Target, Trash2, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useStudentData } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { formatDate } from '@/lib/utils';

export function GoalsPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    type: 'syllabus',
    title: '',
    target_value: 100,
    unit: '%',
    deadline: '',
  });

  if (data.loading) return <PageLoader />;

  const activeGoals = data.goals.filter((g) => g.status === 'active');
  const completedGoals = data.goals.filter((g) => g.status === 'completed');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await supabase.from('goals').insert({
      user_id: profile.user_id,
      type: form.type,
      title: form.title,
      target_value: form.target_value,
      current_value: 0,
      unit: form.unit,
      deadline: form.deadline || null,
      status: 'active',
    });
    setShowModal(false);
    setForm({ type: 'syllabus', title: '', target_value: 100, unit: '%', deadline: '' });
    data.refetch();
  };

  const updateProgress = async (id: string, currentValue: number, targetValue: number) => {
    const status = currentValue >= targetValue ? 'completed' : 'active';
    await supabase.from('goals').update({ current_value: currentValue, status }).eq('id', id);
    data.refetch();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('goals').delete().eq('id', id);
    data.refetch();
  };

  const goalTypeLabels: Record<string, string> = {
    exam_score: 'Exam Score',
    syllabus: 'Syllabus Completion',
    study_hours: 'Study Hours',
    chapter: 'Chapter Completion',
    university: 'University Target',
    grade: 'Grade Target',
    custom: 'Custom',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold heading-display">My Goals</h1>
          <p className="text-ink-400 mt-1">Set and track your academic objectives.</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={16} /> Add Goal</Button>
      </div>

      {/* Active goals */}
      <div>
        <h2 className="text-sm font-semibold text-ink-300 uppercase tracking-wide mb-3">Active Goals</h2>
        {activeGoals.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Target size={32} />}
              title="No active goals"
              description="Set your first academic goal to start tracking progress."
              action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> Add Goal</Button>}
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeGoals.map((goal) => {
              const pct = goal.target_value > 0 ? Math.min(100, Math.round((goal.current_value / goal.target_value) * 100)) : 0;
              return (
                <Card key={goal.id} className="card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <Badge variant="blue">{goalTypeLabels[goal.type] || goal.type}</Badge>
                      <p className="text-sm font-medium text-ink-100 mt-2">{goal.title}</p>
                    </div>
                    <button onClick={() => handleDelete(goal.id)} className="btn-ghost p-1.5 text-error">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-ink-400">{goal.current_value} / {goal.target_value} {goal.unit}</span>
                      <span className="text-ink-300 font-medium">{pct}%</span>
                    </div>
                    <Progress value={pct} size="md" />
                  </div>
                  <div className="flex items-center justify-between">
                    {goal.deadline ? (
                      <span className="text-xs text-ink-400">Deadline: {formatDate(goal.deadline)}</span>
                    ) : <span className="text-xs text-ink-500">No deadline</span>}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateProgress(goal.id, Math.max(0, goal.current_value - 10), goal.target_value)}
                        className="btn-ghost text-xs px-2 py-1"
                      >-10</button>
                      <button
                        onClick={() => updateProgress(goal.id, goal.current_value + 10, goal.target_value)}
                        className="btn-ghost text-xs px-2 py-1"
                      >+10</button>
                      <button
                        onClick={() => updateProgress(goal.id, goal.target_value, goal.target_value)}
                        className="btn-ghost text-xs px-2 py-1 text-success"
                      ><Check size={14} /></button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink-300 uppercase tracking-wide mb-3">Completed Goals</h2>
          <div className="space-y-2">
            {completedGoals.map((goal) => (
              <Card key={goal.id} className="py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-success/15 text-success flex items-center justify-center">
                    <Check size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink-300">{goal.title}</p>
                    <p className="text-xs text-ink-500">{goal.current_value} / {goal.target_value} {goal.unit}</p>
                  </div>
                  <button onClick={() => handleDelete(goal.id)} className="btn-ghost p-1.5 text-error">
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Goal">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Goal Type</label>
            <select className="input w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {Object.entries(goalTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Title</label>
            <input className="input w-full" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Complete 70% Physics syllabus" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Target Value</label>
              <input type="number" className="input w-full" required value={form.target_value} onChange={(e) => setForm({ ...form, target_value: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Unit</label>
              <input className="input w-full" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="%, hours, chapters" />
            </div>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Deadline (optional)</label>
            <input type="date" className="input w-full" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="flex-1">Add Goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
