import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowRight, ArrowLeft, Check, Target, Map, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

const stepLabels = ['Profile', 'Academic', 'Exam Target', 'Study', 'Roadmap'];

export function OnboardingPage() {
  const { profile, updateProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [data, setData] = useState({
    username: profile?.username || '',
    full_name: profile?.full_name || '',
    date_of_birth: profile?.date_of_birth || '',
    country: profile?.country || 'Bangladesh',
    institution: profile?.institution || '',
    class_grade: profile?.class_grade || 'Class 9',
    batch: profile?.batch || '2027',
    academic_goal: profile?.academic_goal || 'A+ / Top University',
    target_exam: profile?.target_exam || 'SSC 2027',
    target_exam_date: profile?.target_exam_date || '2027-03-01',
    target_grade: profile?.target_grade || 'A+',
    target_universities: profile?.target_universities || 'BUET, DU, Medical',
    preferred_study_time: profile?.preferred_study_time || 'Evening',
    daily_study_target_minutes: profile?.daily_study_target_minutes || 180,
    strong_subjects: profile?.strong_subjects || 'Mathematics',
    weak_subjects: profile?.weak_subjects || 'Chemistry',
  });

  const update = (key: string, value: string | number) => setData((d) => ({ ...d, [key]: value }));

  const isSscClass = data.class_grade === 'Class 9' || data.class_grade === 'Class 10';

  const next = () => setStep((s) => Math.min(s + 1, 4));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const finish = async () => {
    setSaving(true);
    setError(null);
    const { error: profileError } = await updateProfile(data);
    if (profileError) {
      // Show the error but let the user in anyway — a failed save must never
      // trap them on this page (the app reads the saved profile after refresh).
      setError(profileError);
    }
    // Enroll student in subjects for their selected curriculum (class)
    const curriculumName = data.class_grade === 'Class 9' || data.class_grade === 'Class 10' ? 'SSC Science' : data.class_grade;
    const { data: curriculum } = await supabase
      .from('curriculums')
      .select('id')
      .eq('name', curriculumName)
      .maybeSingle();

    let subjects: { id: string; name: string }[] = [];
    if (curriculum) {
      const { data: curriculumSubjects } = await supabase
        .from('subjects')
        .select('id, name')
        .eq('curriculum_id', curriculum.id);
      subjects = curriculumSubjects ?? [];
    }

    if (subjects.length > 0 && profile) {
      const rows = subjects.map((s) => ({
        user_id: profile.user_id,
        subject_id: s.id,
        is_strong: data.strong_subjects.includes(s.name),
        is_weak: data.weak_subjects.includes(s.name),
      }));
      await supabase.from('student_subjects').upsert(rows, { onConflict: 'user_id,subject_id', ignoreDuplicates: true });

      // Create student_chapters for chapters in the enrolled subjects
      const subjectIds = subjects.map((s) => s.id);
      const { data: chapters } = await supabase.from('chapters').select('id').in('subject_id', subjectIds);
      if (chapters) {
        const chapterRows = chapters.map((c) => ({
          user_id: profile.user_id,
          chapter_id: c.id,
          completion_pct: 0,
        }));
        await supabase.from('student_chapters').upsert(chapterRows, { onConflict: 'user_id,chapter_id', ignoreDuplicates: true });
      }

      // Create student_task_progress for tasks in those chapters
      const chapterIds = chapters?.map((c) => c.id) ?? [];
      if (chapterIds.length > 0) {
        const { data: tasks } = await supabase.from('chapter_tasks').select('id').in('chapter_id', chapterIds);
        if (tasks) {
          const taskRows = tasks.map((t) => ({
            user_id: profile.user_id,
            task_id: t.id,
            status: 'not_started',
          }));
          await supabase.from('student_task_progress').upsert(taskRows, { onConflict: 'user_id,task_id', ignoreDuplicates: true });
        }
      }

      // Create welcome notification
      await supabase.from('notifications').insert({
        user_id: profile.user_id,
        type: 'academic',
        title: 'Welcome to Student OS',
        message: 'Your academic system is ready. Start by checking your dashboard and today\'s plan.',
      });
    }
    await refreshProfile();
    setSaving(false);
    navigate('/app', { replace: true });
  };

  const enterAnyway = async () => {
    await refreshProfile();
    navigate('/app', { replace: true });
  };

  return (
    <div className="min-h-screen bg-ink-950 flex flex-col">
      {/* Header */}
      <div className="px-4 lg:px-8 py-4 flex items-center justify-between border-b border-ink-700/40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-accent-500 flex items-center justify-center">
            <GraduationCap size={20} className="text-white" />
          </div>
          <span className="font-bold">Student OS</span>
        </div>
        <div className="flex items-center gap-2">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                  i < step ? 'bg-success/20 text-success' : i === step ? 'bg-accent-500 text-white' : 'bg-ink-800 text-ink-500'
                }`}
              >
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`text-xs hidden lg:block ${i === step ? 'text-ink-100' : 'text-ink-500'}`}>{label}</span>
              {i < stepLabels.length - 1 && <div className="w-4 h-px bg-ink-700 hidden lg:block" />}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl card p-8 animate-scale-in">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold mb-1">Let's set up your profile</h2>
                <p className="text-ink-400 text-sm">Tell us about yourself to personalize your experience.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-ink-300 mb-1.5 block">Username</label>
                  <input
                    type="text"
                    className="input w-full"
                    value={data.username}
                    onChange={(e) => update('username', e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
                    placeholder="your_username"
                    minLength={3}
                    maxLength={20}
                  />
                  <p className="text-xs text-ink-500 mt-1">Your social identity on Student OS</p>
                </div>
                <Field label="Full Name" value={data.full_name} onChange={(v) => update('full_name', v)} placeholder="Araf Rahman" />
                <Field label="Date of Birth" type="date" value={data.date_of_birth} onChange={(v) => update('date_of_birth', v)} />
                <Field label="Country" value={data.country} onChange={(v) => update('country', v)} />
                <Field label="Institution" value={data.institution} onChange={(v) => update('institution', v)} placeholder="Dhaka College" />
                <Field label="Class / Grade" value={data.class_grade} onChange={(v) => update('class_grade', v)} />
                <Field label="Batch" value={data.batch} onChange={(v) => update('batch', v)} placeholder="2027" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold mb-1">Your academic system</h2>
                <p className="text-ink-400 text-sm">Select your curriculum and stream.</p>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-ink-300 mb-2 block">Your Class</label>
                  <div className="grid grid-cols-5 gap-2">
                    {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => update('class_grade', c)}
                        className={`py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          data.class_grade === c
                            ? 'border-accent-500 bg-accent-500/10 text-accent-400'
                            : 'border-ink-700 text-ink-400 hover:border-ink-600'
                        }`}
                      >
                        {c.replace('Class ', '')}
                      </button>
                    ))}
                  </div>
                </div>
                <SelectField label="Board" value="Dhaka Board" options={['Dhaka Board', 'Rajshahi Board', 'Chittagong Board', 'Cumilla Board', 'Jashore Board', 'Barishal Board', 'Sylhet Board', 'Rangpur Board', 'Dinajpur Board', 'Mymensingh Board']} onChange={() => {}} />
                {isSscClass && <SelectField label="Group / Stream" value="Science" options={['Science', 'Humanities', 'Commerce']} onChange={() => {}} />}
              </div>
              <div className="card p-4 bg-accent-500/5 border-accent-500/20">
                <p className="text-sm text-ink-300">
                  Based on Class {data.class_grade.replace('Class ', '')}, you'll be enrolled in:{' '}
                  <span className="text-accent-400 font-medium">
                    {isSscClass
                      ? 'Physics, Chemistry, Mathematics, Biology, English, Bangla, ICT'
                      : 'Bangla, English, Mathematics, Science, ICT, Bangladesh & Global Studies, Religion & Moral Education'}
                  </span>
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold mb-1">Your exam target</h2>
                <p className="text-ink-400 text-sm">What are you aiming for?</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Target Exam" value={data.target_exam} onChange={(v) => update('target_exam', v)} />
                <Field label="Exam Date" type="date" value={data.target_exam_date} onChange={(v) => update('target_exam_date', v)} />
                <Field label="Target Grade" value={data.target_grade} onChange={(v) => update('target_grade', v)} />
                <Field label="Target Universities" value={data.target_universities} onChange={(v) => update('target_universities', v)} />
              </div>
              <div>
                <label className="text-sm text-ink-300 mb-1.5 block flex items-center gap-2">
                  <Target size={14} /> Main Academic Goal
                </label>
                <input
                  className="input w-full"
                  value={data.academic_goal}
                  onChange={(e) => update('academic_goal', e.target.value)}
                  placeholder="A+ / Top University"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold mb-1">Your study profile</h2>
                <p className="text-ink-400 text-sm">Help us create a realistic plan for you.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectField
                  label="Preferred Study Time"
                  value={data.preferred_study_time}
                  options={['Morning', 'Afternoon', 'Evening', 'Night']}
                  onChange={(v) => update('preferred_study_time', v)}
                />
                <div>
                  <label className="text-sm text-ink-300 mb-1.5 block">Daily Study Target (minutes)</label>
                  <input
                    type="number"
                    className="input w-full"
                    value={data.daily_study_target_minutes}
                    onChange={(e) => update('daily_study_target_minutes', parseInt(e.target.value) || 0)}
                  />
                </div>
                <Field label="Strong Subjects" value={data.strong_subjects} onChange={(v) => update('strong_subjects', v)} placeholder="Mathematics, Physics" />
                <Field label="Weak Subjects" value={data.weak_subjects} onChange={(v) => update('weak_subjects', v)} placeholder="Chemistry" />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-accent-500/15 text-accent-400 flex items-center justify-center mx-auto">
                <Map size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Your academic system is ready.</h2>
                <p className="text-ink-400 text-sm max-w-md mx-auto">
                  We've enrolled you in your Class {data.class_grade.replace('Class ', '')} subjects with structured learning steps. Your personalized roadmap is waiting.
                </p>
              </div>
              <div className="card p-4 text-left max-w-sm mx-auto">
                <p className="text-xs text-ink-400 uppercase tracking-wide mb-2">Your Roadmap Preview</p>
                <div className="space-y-2">
                  {['This Week: Start with weak subjects', 'This Month: Complete 30% syllabus', 'Midterm: Score 80%+', 'Final Exam: 90%+ target'].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-ink-300">
                      <div className="w-5 h-5 rounded bg-accent-500/15 text-accent-400 flex items-center justify-center text-xs font-bold">{i + 1}</div>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-2 p-3 rounded-xl bg-error/10 border border-error/30 text-sm text-error">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button onClick={back} disabled={step === 0} className="btn-ghost">
              <ArrowLeft size={16} /> Back
            </button>
            <div className="flex items-center gap-3">
              {error && (
                <button onClick={enterAnyway} className="btn-ghost text-sm">
                  Continue anyway
                </button>
              )}
              {step < 4 ? (
                <button onClick={next} className="btn-primary">
                  Continue <ArrowRight size={16} />
                </button>
              ) : (
                <button onClick={finish} disabled={saving} className="btn-primary">
                  {saving ? 'Setting up...' : 'Enter Student OS'} <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="text-sm text-ink-300 mb-1.5 block">{label}</label>
      <input
        type={type}
        className="input w-full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm text-ink-300 mb-1.5 block">{label}</label>
      <select className="input w-full" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
