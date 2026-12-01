import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type {
  Subject, Chapter, ChapterTask, StudentSubject, StudentChapter,
  StudentTaskProgress, StudySession, Exam, Goal, DailyLog,
  Notification, Achievement, UserAchievement, Resource, Note,
} from '@/lib/types';
import { getStageCompletion } from '@/lib/stages';

export type StudentData = {
  subjects: Subject[];
  chapters: Chapter[];
  tasks: ChapterTask[];
  studentSubjects: StudentSubject[];
  studentChapters: StudentChapter[];
  taskProgress: StudentTaskProgress[];
  studySessions: StudySession[];
  exams: Exam[];
  goals: Goal[];
  dailyLogs: DailyLog[];
  notifications: Notification[];
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  resources: Resource[];
  notes: Note[];
  loading: boolean;
  refetch: () => void;
};

export function useStudentData(): StudentData {
  const { profile } = useAuth();
  const [data, setData] = useState<StudentData>({
    subjects: [], chapters: [], tasks: [], studentSubjects: [],
    studentChapters: [], taskProgress: [], studySessions: [], exams: [],
    goals: [], dailyLogs: [], notifications: [], achievements: [],
    userAchievements: [], resources: [], notes: [], loading: true,
    refetch: () => {},
  });

  const fetchData = useCallback(async (userId: string) => {
    const [
      subjectsRes, chaptersRes, tasksRes, studentSubjectsRes,
      studentChaptersRes, taskProgressRes, studySessionsRes,
      examsRes, goalsRes, dailyLogsRes, notificationsRes,
      achievementsRes, userAchievementsRes, resourcesRes, notesRes,
    ] = await Promise.all([
      supabase.from('subjects').select('*').order('sort_order'),
      supabase.from('chapters').select('*').order('sort_order'),
      supabase.from('chapter_tasks').select('*').order('sort_order'),
      supabase.from('student_subjects').select('*').eq('user_id', userId),
      supabase.from('student_chapters').select('*').eq('user_id', userId),
      supabase.from('student_task_progress').select('*').eq('user_id', userId),
      supabase.from('study_sessions').select('*').eq('user_id', userId).order('started_at', { ascending: false }),
      supabase.from('exams').select('*').eq('user_id', userId).order('exam_date', { ascending: false }),
      supabase.from('goals').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('daily_logs').select('*').eq('user_id', userId).order('log_date', { ascending: false }),
      supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
      supabase.from('achievements').select('*'),
      supabase.from('user_achievements').select('*').eq('user_id', userId),
      supabase.from('resources').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('notes').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
    ]);

    setData({
      subjects: (subjectsRes.data as Subject[]) ?? [],
      chapters: (chaptersRes.data as Chapter[]) ?? [],
      tasks: (tasksRes.data as ChapterTask[]) ?? [],
      studentSubjects: (studentSubjectsRes.data as StudentSubject[]) ?? [],
      studentChapters: (studentChaptersRes.data as StudentChapter[]) ?? [],
      taskProgress: (taskProgressRes.data as StudentTaskProgress[]) ?? [],
      studySessions: (studySessionsRes.data as StudySession[]) ?? [],
      exams: (examsRes.data as Exam[]) ?? [],
      goals: (goalsRes.data as Goal[]) ?? [],
      dailyLogs: (dailyLogsRes.data as DailyLog[]) ?? [],
      notifications: (notificationsRes.data as Notification[]) ?? [],
      achievements: (achievementsRes.data as Achievement[]) ?? [],
      userAchievements: (userAchievementsRes.data as UserAchievement[]) ?? [],
      resources: (resourcesRes.data as Resource[]) ?? [],
      notes: (notesRes.data as Note[]) ?? [],
      loading: false,
      refetch: () => fetchData(userId),
    });
  }, []);

  useEffect(() => {
    if (profile?.user_id) {
      fetchData(profile.user_id);
    }
  }, [profile?.user_id, fetchData]);

  return data;
}

// Derived helpers
export function getSubjectCompletion(
  subjectId: string,
  chapters: Chapter[],
  studentChapters: StudentChapter[]
): number {
  const subjectChapters = chapters.filter((c) => c.subject_id === subjectId);
  if (subjectChapters.length === 0) return 0;
  const total = subjectChapters.reduce((sum, ch) => {
    const sc = studentChapters.find((s) => s.chapter_id === ch.id);
    return sum + (sc?.completion_pct ?? 0);
  }, 0);
  return Math.round(total / subjectChapters.length);
}

export function getChapterCompletion(
  chapterId: string,
  chapters: Chapter[],
  studentChapters: StudentChapter[]
): number {
  const sc = studentChapters.find((s) => s.chapter_id === chapterId);
  return getStageCompletion(sc?.stages ?? null);
}

export function getOverallCompletion(
  subjects: Subject[],
  chapters: Chapter[],
  studentChapters: StudentChapter[]
): number {
  if (subjects.length === 0) return 0;
  let total = 0;
  for (const s of subjects) {
    total += getSubjectCompletion(s.id, chapters, studentChapters);
  }
  return Math.round(total / subjects.length);
}

export function getTodayStudyMinutes(sessions: StudySession[]): number {
  const today = new Date().toISOString().split('T')[0];
  return sessions
    .filter((s) => s.started_at.startsWith(today) && !s.is_active)
    .reduce((sum, s) => sum + s.duration_minutes, 0);
}

export function getStreak(dailyLogs: DailyLog[], sessions: StudySession[]): number {
  // Build a set of dates with study activity
  const activeDates = new Set<string>();
  dailyLogs.forEach((l) => { if (l.total_minutes > 0) activeDates.add(l.log_date); });
  sessions.forEach((s) => {
    if (!s.is_active && s.duration_minutes > 0) {
      activeDates.add(s.started_at.split('T')[0]);
    }
  });

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    if (activeDates.has(dateStr)) {
      streak++;
    } else if (i === 0) {
      // Today not yet active — don't break streak
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export function getExamAverage(exams: Exam[]): number | null {
  const scored = exams.filter((e) => e.obtained_marks !== null);
  if (scored.length === 0) return null;
  const total = scored.reduce((sum, e) => sum + (e.obtained_marks! / e.total_marks) * 100, 0);
  return Math.round(total / scored.length);
}

export function getSubjectExamAverage(subjectId: string | null, exams: Exam[]): number | null {
  const scored = exams.filter((e) => e.subject_id === subjectId && e.obtained_marks !== null);
  if (scored.length === 0) return null;
  const total = scored.reduce((sum, e) => sum + (e.obtained_marks! / e.total_marks) * 100, 0);
  return Math.round(total / scored.length);
}

export function getAcademicHealthScore(
  overallCompletion: number,
  streak: number,
  examAverage: number | null,
  goalsCompleted: number,
  goalsTotal: number
): number {
  let score = 0;
  score += overallCompletion * 0.3;
  score += Math.min(streak, 30) * 1.0; // up to 30 points
  if (examAverage !== null) score += examAverage * 0.3;
  if (goalsTotal > 0) score += (goalsCompleted / goalsTotal) * 10;
  return Math.round(Math.min(score, 100));
}
