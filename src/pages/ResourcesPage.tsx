import { useState } from 'react';
import { Plus, FolderOpen, FileText, Video, BookOpen, Link as LinkIcon, Trash2, Search } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useStudentData } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import type { Resource } from '@/lib/types';

import type { LucideIcon } from 'lucide-react';

const resourceIcons: Record<string, LucideIcon> = {
  note: FileText,
  book: BookOpen,
  video: Video,
  pdf: FileText,
  question_bank: FileText,
  previous_question: FileText,
  revision_sheet: FileText,
  link: LinkIcon,
};

const resourceTypes = ['note', 'book', 'video', 'pdf', 'question_bank', 'previous_question', 'revision_sheet', 'link'];

export function ResourcesPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [form, setForm] = useState({
    title: '',
    type: 'pdf',
    url: '',
    subject_id: '',
    chapter_id: '',
    description: '',
    tags: '',
  });

  if (data.loading) return <PageLoader />;

  const filtered = data.resources.filter((r) => {
    const matchesText = !filter || r.title.toLowerCase().includes(filter.toLowerCase()) || r.tags.toLowerCase().includes(filter.toLowerCase());
    const matchesType = typeFilter === 'all' || r.type === typeFilter;
    return matchesText && matchesType;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const subject = data.subjects.find((s) => s.id === form.subject_id);
    const chapter = data.chapters.find((c) => c.id === form.chapter_id);
    await supabase.from('resources').insert({
      user_id: profile.user_id,
      title: form.title,
      type: form.type,
      url: form.url,
      subject_id: form.subject_id || null,
      subject_name: subject?.name || '',
      chapter_id: form.chapter_id || null,
      chapter_name: chapter?.name || '',
      description: form.description,
      tags: form.tags,
    });
    setShowModal(false);
    setForm({ title: '', type: 'pdf', url: '', subject_id: '', chapter_id: '', description: '', tags: '' });
    data.refetch();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('resources').delete().eq('id', id);
    data.refetch();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold heading-display">My Resources</h1>
          <p className="text-ink-400 mt-1">Organize your study materials by subject and chapter.</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus size={16} /> Add Resource</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input className="input w-full pl-10" placeholder="Search resources..." value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All types</option>
          {resourceTypes.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      {/* Resource list */}
      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FolderOpen size={32} />}
            title={data.resources.length === 0 ? "No resources yet" : "No matching resources"}
            description={data.resources.length === 0 ? "Add your first resource to build your library." : "Try adjusting your filters."}
            action={data.resources.length === 0 ? <Button onClick={() => setShowModal(true)}><Plus size={16} /> Add Resource</Button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r) => {
            const Icon = resourceIcons[r.type] || FileText;
            return (
              <Card key={r.id} className="card-hover">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent-500/15 text-accent-400 flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-ink-100 truncate">{r.title}</h3>
                    <p className="text-xs text-ink-400 mt-0.5">{r.subject_name || 'General'}{r.chapter_name ? ` · ${r.chapter_name}` : ''}</p>
                    {r.description && <p className="text-xs text-ink-500 mt-1 line-clamp-2">{r.description}</p>}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="gray">{r.type.replace(/_/g, ' ')}</Badge>
                      {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent-400 hover:text-accent-300">Open</a>}
                      <button onClick={() => handleDelete(r.id)} className="text-xs text-error hover:text-error/80 ml-auto"><Trash2 size={12} /></button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Resource">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Title</label>
            <input className="input w-full" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Lecture PDF — Newton's Laws" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Type</label>
              <select className="input w-full" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {resourceTypes.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">URL (optional)</label>
              <input className="input w-full" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Subject</label>
              <select className="input w-full" value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value, chapter_id: '' })}>
                <option value="">None</option>
                {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Chapter</label>
              <select className="input w-full" value={form.chapter_id} onChange={(e) => setForm({ ...form, chapter_id: e.target.value })} disabled={!form.subject_id}>
                <option value="">None</option>
                {data.chapters.filter((c) => c.subject_id === form.subject_id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Description</label>
            <textarea className="input w-full min-h-[60px] resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." />
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Tags (comma-separated)</label>
            <input className="input w-full" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="important, exam, revision" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="flex-1">Add Resource</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
