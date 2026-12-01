import { useState } from 'react';
import { User, Mail, Calendar, MapPin, School, Target, Award, BookOpen, Clock, TrendingUp, Edit2, Save, X, AtSign, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStudentData, getOverallCompletion, getStreak, getExamAverage, getAcademicHealthScore } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { PageLoader } from '@/components/ui/Feedback';
import { getInitials, formatDate, formatMinutes } from '@/lib/utils';

export function ProfilePage() {
  const { profile, updateProfile } = useAuth();
  const data = useStudentData();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    username: profile?.username || '',
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    institution: profile?.institution || '',
    class_grade: profile?.class_grade || '',
    batch: profile?.batch || '',
    academic_goal: profile?.academic_goal || '',
    target_exam: profile?.target_exam || '',
    target_grade: profile?.target_grade || '',
    target_universities: profile?.target_universities || '',
    country: profile?.country || '',
  });

  if (data.loading || !profile) return <PageLoader />;

  const overall = getOverallCompletion(data.subjects, data.chapters, data.studentChapters);
  const streak = getStreak(data.dailyLogs, data.studySessions);
  const examAvg = getExamAverage(data.exams);
  const completedGoals = data.goals.filter((g) => g.status === 'completed');
  const healthScore = getAcademicHealthScore(overall, streak, examAvg, completedGoals.length, data.goals.length);
  const totalStudyMin = data.studySessions.filter((s) => !s.is_active).reduce((sum, s) => sum + s.duration_minutes, 0);

  const handleSave = async () => {
    await updateProfile(form);
    setEditing(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Profile header */}
      <Card className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-500/10 rounded-full -translate-y-32 translate-x-32 blur-3xl" />
        <div className="relative flex flex-col md:flex-row items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-2xl font-bold shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="w-full h-full rounded-2xl object-cover" />
            ) : (
              getInitials(profile.full_name || 'U')
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold heading-display">{profile.full_name || 'Student'}</h1>
            {profile.username && (
              <p className="text-sm text-accent-400 mt-1 flex items-center gap-1">
                <AtSign size={14} />{profile.username}
              </p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              {profile.is_admin && <Badge variant="blue"><Shield size={12} /> Admin</Badge>}
              <Badge variant="gray">{profile.class_grade}</Badge>
              <Badge variant="gray">{profile.institution || 'No institution'}</Badge>
              <Badge variant="blue">{profile.target_exam || 'No target'}</Badge>
            </div>
            {profile.bio && <p className="text-ink-400 text-sm mt-3">{profile.bio}</p>}
          </div>
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Edit2 size={16} /> Edit Profile
          </Button>
        </div>
        <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-ink-700/40">
          <div>
            <p className="text-xs text-ink-400 uppercase tracking-wide">Academic Score</p>
            <p className="text-2xl font-bold mt-1">{healthScore}<span className="text-sm text-ink-500">/100</span></p>
          </div>
          <div>
            <p className="text-xs text-ink-400 uppercase tracking-wide">Syllabus</p>
            <p className="text-2xl font-bold mt-1">{overall}%</p>
          </div>
          <div>
            <p className="text-xs text-ink-400 uppercase tracking-wide">Streak</p>
            <p className="text-2xl font-bold mt-1">{streak} <span className="text-sm text-ink-500">days</span></p>
          </div>
          <div>
            <p className="text-xs text-ink-400 uppercase tracking-wide">Total Study</p>
            <p className="text-2xl font-bold mt-1">{formatMinutes(totalStudyMin)}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Info */}
        <Card>
          <CardHeader title="Personal Information" icon={<User size={16} />} />
          <div className="space-y-3">
            <InfoRow icon={<AtSign size={14} />} label="Username" value={profile.username || '—'} />
            <InfoRow icon={<User size={14} />} label="Full Name" value={profile.full_name || '—'} />
            <InfoRow icon={<Calendar size={14} />} label="Date of Birth" value={formatDate(profile.date_of_birth)} />
            <InfoRow icon={<MapPin size={14} />} label="Country" value={profile.country || '—'} />
            <InfoRow icon={<School size={14} />} label="Institution" value={profile.institution || '—'} />
          </div>
        </Card>

        {/* Academic Info */}
        <Card>
          <CardHeader title="Academic Information" icon={<BookOpen size={16} />} />
          <div className="space-y-3">
            <InfoRow icon={<School size={14} />} label="Class / Grade" value={profile.class_grade || '—'} />
            <InfoRow icon={<Calendar size={14} />} label="Batch" value={profile.batch || '—'} />
            <InfoRow icon={<Target size={14} />} label="Academic Goal" value={profile.academic_goal || '—'} />
            <InfoRow icon={<BookOpen size={14} />} label="Target Exam" value={profile.target_exam || '—'} />
            <InfoRow icon={<Calendar size={14} />} label="Exam Date" value={formatDate(profile.target_exam_date)} />
            <InfoRow icon={<Award size={14} />} label="Target Grade" value={profile.target_grade || '—'} />
            <InfoRow icon={<Target size={14} />} label="Target Universities" value={profile.target_universities || '—'} />
          </div>
        </Card>

        {/* Study Statistics */}
        <Card>
          <CardHeader title="Study Statistics" icon={<TrendingUp size={16} />} />
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-ink-400">Syllabus Completion</span>
                <span className="text-ink-200 font-medium">{overall}%</span>
              </div>
              <Progress value={overall} size="md" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-ink-400">Total Study Time</p>
                <p className="text-lg font-bold">{formatMinutes(totalStudyMin)}</p>
              </div>
              <div>
                <p className="text-xs text-ink-400">Current Streak</p>
                <p className="text-lg font-bold">{streak} days</p>
              </div>
              <div>
                <p className="text-xs text-ink-400">Exams Taken</p>
                <p className="text-lg font-bold">{data.exams.length}</p>
              </div>
              <div>
                <p className="text-xs text-ink-400">Exam Average</p>
                <p className="text-lg font-bold">{examAvg !== null ? `${examAvg}%` : '—'}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Achievements preview */}
        <Card>
          <CardHeader title="Achievements" icon={<Award size={16} />} />
          {data.userAchievements.length === 0 ? (
            <p className="text-ink-400 text-sm text-center py-4">No achievements unlocked yet. Keep studying!</p>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {data.userAchievements.slice(0, 6).map((ua) => {
                const ach = data.achievements.find((a) => a.id === ua.achievement_id);
                if (!ach) return null;
                return (
                  <div key={ua.id} className="text-center p-3 rounded-xl bg-ink-800/30">
                    <div className="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center mx-auto mb-2">
                      <Award size={20} />
                    </div>
                    <p className="text-xs font-medium text-ink-200">{ach.name}</p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Edit modal */}
      <Modal open={editing} onClose={() => setEditing(false)} title="Edit Profile" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Username</label>
              <input className="input w-full" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, '') })} placeholder="your_username" minLength={3} maxLength={20} />
              <p className="text-xs text-ink-500 mt-1">Your social identity. Others find you by this.</p>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Full Name</label>
              <input className="input w-full" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Country</label>
              <input className="input w-full" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Institution</label>
              <input className="input w-full" value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Class / Grade</label>
              <select
                className="input w-full"
                value={form.class_grade}
                onChange={(e) => setForm({ ...form, class_grade: e.target.value })}
              >
                {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Batch</label>
              <input className="input w-full" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Target Exam</label>
              <input className="input w-full" value={form.target_exam} onChange={(e) => setForm({ ...form, target_exam: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Target Grade</label>
              <input className="input w-full" value={form.target_grade} onChange={(e) => setForm({ ...form, target_grade: e.target.value })} />
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Target Universities</label>
              <input className="input w-full" value={form.target_universities} onChange={(e) => setForm({ ...form, target_universities: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-ink-300 mb-1.5 block">Academic Goal</label>
              <input className="input w-full" value={form.academic_goal} onChange={(e) => setForm({ ...form, academic_goal: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm text-ink-300 mb-1.5 block">Bio</label>
              <textarea className="input w-full min-h-[80px] resize-none" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="A short bio about yourself..." />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setEditing(false)}><X size={16} /> Cancel</Button>
            <Button className="flex-1" onClick={handleSave}><Save size={16} /> Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <div className="text-ink-500">{icon}</div>
      <div className="flex-1">
        <p className="text-xs text-ink-400">{label}</p>
        <p className="text-sm text-ink-100">{value}</p>
      </div>
    </div>
  );
}
