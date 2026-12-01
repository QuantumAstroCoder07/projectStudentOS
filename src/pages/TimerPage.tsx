import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Play, Pause, Square, RotateCcw, Clock, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useStudentData } from '@/hooks/useStudentData';
import { Card, CardHeader } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { PageLoader } from '@/components/ui/Feedback';
import { formatDuration, formatMinutes, todayISO } from '@/lib/utils';
import type { StudySession } from '@/lib/types';

const STORAGE_KEY = 'sos-active-session';

export function TimerPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [searchParams] = useSearchParams();
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || '');
  const [selectedChapter, setSelectedChapter] = useState(searchParams.get('chapter') || '');
  const [selectedTask, setSelectedTask] = useState(searchParams.get('task') || '');
  const [showStopModal, setShowStopModal] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);

  // Restore active session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as { sessionId: string; startedAt: string; subjectId: string; chapterId: string; taskId: string };
        const elapsed = Math.floor((Date.now() - new Date(parsed.startedAt).getTime()) / 1000);
        setSeconds(elapsed);
        setIsRunning(true);
        setSelectedSubject(parsed.subjectId);
        setSelectedChapter(parsed.chapterId);
        setSelectedTask(parsed.taskId);
        startRef.current = Date.now() - elapsed * 1000;

        // Fetch the active session from DB
        supabase.from('study_sessions').select('*').eq('id', parsed.sessionId).maybeSingle().then(({ data: sess }) => {
          if (sess) setActiveSession(sess as StudySession);
        });

        intervalRef.current = setInterval(() => {
          setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
        }, 1000);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const handleStart = async () => {
    if (!profile) return;
    const startedAt = new Date().toISOString();
    startRef.current = Date.now();

    const { data: sess } = await supabase.from('study_sessions').insert({
      user_id: profile.user_id,
      subject_id: selectedSubject || null,
      chapter_id: selectedChapter || null,
      task_id: selectedTask || null,
      subject_name: data.subjects.find((s) => s.id === selectedSubject)?.name || '',
      chapter_name: data.chapters.find((c) => c.id === selectedChapter)?.name || '',
      task_name: data.tasks.find((t) => t.id === selectedTask)?.title || '',
      started_at: startedAt,
      is_active: true,
    }).select().single();

    if (sess) {
      setActiveSession(sess as StudySession);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        sessionId: sess.id,
        startedAt,
        subjectId: selectedSubject,
        chapterId: selectedChapter,
        taskId: selectedTask,
      }));
    }

    setIsRunning(true);
    setSeconds(0);
    intervalRef.current = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
  };

  const handlePause = () => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleResume = () => {
    setIsRunning(true);
    startRef.current = Date.now() - seconds * 1000;
    intervalRef.current = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
  };

  const handleStop = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setShowStopModal(true);
  };

  const confirmStop = async () => {
    if (!profile || !activeSession) {
      setShowStopModal(false);
      return;
    }
    const durationMinutes = Math.max(1, Math.round(seconds / 60));
    const endedAt = new Date().toISOString();

    await supabase.from('study_sessions').update({
      ended_at: endedAt,
      duration_minutes: durationMinutes,
      is_active: false,
      notes: sessionNotes,
    }).eq('id', activeSession.id);

    // Update daily log
    const today = todayISO();
    const existingLog = data.dailyLogs.find((l) => l.log_date === today);
    if (existingLog) {
      await supabase.from('daily_logs').update({
        total_minutes: existingLog.total_minutes + durationMinutes,
      }).eq('id', existingLog.id);
    } else {
      await supabase.from('daily_logs').insert({
        user_id: profile.user_id,
        log_date: today,
        total_minutes: durationMinutes,
      });
    }

    // Update chapter last_studied
    if (selectedChapter) {
      const sc = data.studentChapters.find((s) => s.chapter_id === selectedChapter);
      if (sc) {
        await supabase.from('student_chapters').update({
          last_studied_at: endedAt,
        }).eq('id', sc.id);
      }
    }

    localStorage.removeItem(STORAGE_KEY);
    setActiveSession(null);
    setSeconds(0);
    setSessionNotes('');
    setShowStopModal(false);
    data.refetch();
  };

  const handleReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setSeconds(0);
    if (activeSession) {
      supabase.from('study_sessions').delete().eq('id', activeSession.id);
      localStorage.removeItem(STORAGE_KEY);
      setActiveSession(null);
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  if (data.loading) return <PageLoader />;

  const subject = data.subjects.find((s) => s.id === selectedSubject);
  const chapter = data.chapters.find((c) => c.id === selectedChapter);
  const task = data.tasks.find((t) => t.id === selectedTask);
  const todayMinutes = data.studySessions
    .filter((s) => s.started_at.startsWith(todayISO()) && !s.is_active)
    .reduce((sum, s) => sum + s.duration_minutes, 0);
  const target = profile?.daily_study_target_minutes ?? 180;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold heading-display">Study Timer</h1>
        <p className="text-ink-400 mt-1">Track your study sessions accurately. The timer keeps running even if you switch pages.</p>
      </div>

      {/* Timer display */}
      <Card className="text-center py-12 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-accent-500/10 rounded-full -translate-y-32 blur-3xl" />
        <div className="relative">
          {isRunning && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/15 text-success text-xs font-medium mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-soft" />
              Studying
            </div>
          )}
          <p className="text-6xl font-bold tabular-nums tracking-tight mb-2">{formatDuration(seconds)}</p>
          {subject && (
            <p className="text-ink-300 font-medium">{subject.name}</p>
          )}
          {chapter && (
            <p className="text-ink-400 text-sm mt-0.5">{chapter.name}</p>
          )}
          {task && (
            <p className="text-ink-500 text-xs mt-0.5">{task.title}</p>
          )}
          {!isRunning && seconds === 0 && !selectedSubject && (
            <p className="text-ink-400 text-sm mt-2">Select a subject and press start</p>
          )}
        </div>
      </Card>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        {!isRunning && seconds === 0 && (
          <button onClick={handleStart} className="btn-primary px-8 py-3 text-base">
            <Play size={20} /> Start
          </button>
        )}
        {isRunning && (
          <button onClick={handlePause} className="btn-secondary px-8 py-3 text-base">
            <Pause size={20} /> Pause
          </button>
        )}
        {!isRunning && seconds > 0 && !showStopModal && (
          <button onClick={handleResume} className="btn-primary px-8 py-3 text-base">
            <Play size={20} /> Resume
          </button>
        )}
        {seconds > 0 && (
          <>
            <button onClick={handleStop} className="btn-secondary px-6 py-3">
              <Square size={18} /> Stop
            </button>
            <button onClick={handleReset} className="btn-ghost px-4 py-3">
              <RotateCcw size={18} /> Reset
            </button>
          </>
        )}
      </div>

      {/* Selection */}
      <Card>
        <CardHeader title="Session Details" icon={<BookOpen size={16} />} />
        <div className="space-y-3">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Subject</label>
            <select
              className="input w-full"
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedChapter('');
                setSelectedTask('');
              }}
              disabled={isRunning}
            >
              <option value="">Select a subject</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          {selectedSubject && (
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Chapter</label>
              <select
                className="input w-full"
                value={selectedChapter}
                onChange={(e) => { setSelectedChapter(e.target.value); setSelectedTask(''); }}
                disabled={isRunning}
              >
                <option value="">Select a chapter</option>
                {data.chapters.filter((c) => c.subject_id === selectedSubject).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
          {selectedChapter && (
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Task</label>
              <select
                className="input w-full"
                value={selectedTask}
                onChange={(e) => setSelectedTask(e.target.value)}
                disabled={isRunning}
              >
                <option value="">Select a task (optional)</option>
                {data.tasks.filter((t) => t.chapter_id === selectedChapter).map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Card>

      {/* Today's progress */}
      <Card>
        <CardHeader title="Today's Study Time" icon={<Clock size={16} />} />
        <p className="text-3xl font-bold mb-2">{formatMinutes(todayMinutes)}</p>
        <Progress value={Math.min(100, (todayMinutes / target) * 100)} size="md" showLabel />
        <p className="text-sm text-ink-400 mt-2">Target: {formatMinutes(target)}</p>
      </Card>

      {/* Recent sessions */}
      <Card>
        <CardHeader title="Recent Sessions" />
        {data.studySessions.filter((s) => !s.is_active).length === 0 ? (
          <p className="text-ink-400 text-sm text-center py-6">No study sessions yet. Start your first one above!</p>
        ) : (
          <div className="space-y-2">
            {data.studySessions.filter((s) => !s.is_active).slice(0, 5).map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-ink-800/30">
                <div>
                  <p className="text-sm font-medium text-ink-200">{s.subject_name || 'General Study'}</p>
                  <p className="text-xs text-ink-400">{s.chapter_name || '—'} · {new Date(s.started_at).toLocaleDateString()}</p>
                </div>
                <span className="text-sm font-medium text-accent-400">{formatMinutes(s.duration_minutes)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={showStopModal} onClose={() => setShowStopModal(false)} title="Session Summary">
        <div className="space-y-4">
          <div className="text-center py-4">
            <p className="text-4xl font-bold mb-1">{formatDuration(seconds)}</p>
            <p className="text-ink-400 text-sm">{subject?.name} {chapter && `· ${chapter.name}`}</p>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">What did you study? (optional)</label>
            <textarea
              className="input w-full min-h-[80px] resize-none"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Notes about what you covered..."
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowStopModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={confirmStop} className="btn-primary flex-1">Save Session</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
