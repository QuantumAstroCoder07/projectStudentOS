import type {
  Subject, Chapter, StudentChapter, StudentSubject,
  StudySession, Exam, StageData,
} from './types';
import { getStageCompletion } from './stages';

/*
 * Deterministic academic insight engine.
 * All recommendations derive from stored user data — nothing fabricated.
 */

export type PriorityChapter = {
  chapter: Chapter;
  subject: Subject | undefined;
  completion: number;
  nextStep: string | null;
  score: number;
  reasons: string[];
  lastStudiedAt: string | null;
};

function daysSince(dateStr: string | null): number | null {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export function getUpcomingExams(exams: Exam[], limit = 3): (Exam & { daysLeft: number })[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return exams
    .filter((e) => e.exam_date)
    .map((e) => ({
      ...e,
      daysLeft: Math.ceil((new Date(e.exam_date + 'T00:00:00').getTime() - today.getTime()) / 86400000),
    }))
    .filter((e) => e.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, limit);
}

/*
 * Priority score (0–100) for an unfinished chapter, composed of:
 * - Incompleteness: lower completion → higher priority (0–45 pts)
 * - Exam pressure: chapter's subject has an exam within 30 days (0–25 pts)
 * - Weak subject flag: student marked it weak (0–15 pts)
 * - Staleness: not touched in 7+ days (0–15 pts)
 */
export function getChapterPriorities(
  chapters: Chapter[],
  subjects: Subject[],
  studentChapters: StudentChapter[],
  studentSubjects: StudentSubject[],
  exams: Exam[]
): PriorityChapter[] {
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const weakSubjectIds = new Set(studentSubjects.filter((ss) => ss.is_weak).map((ss) => ss.subject_id));

  // Next exam date per subject
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextExamDays: Record<string, number> = {};
  for (const e of exams) {
    if (!e.exam_date || !e.subject_id) continue;
    const d = Math.ceil((new Date(e.exam_date + 'T00:00:00').getTime() - today.getTime()) / 86400000);
    if (d >= 0 && (nextExamDays[e.subject_id] === undefined || d < nextExamDays[e.subject_id])) {
      nextExamDays[e.subject_id] = d;
    }
  }

  const items: PriorityChapter[] = [];
  for (const ch of chapters) {
    const sc = studentChapters.find((s) => s.chapter_id === ch.id);
    const completion = getStageCompletion(sc?.stages ?? null);
    if (completion >= 100) continue;

    const subject = subjectById.get(ch.subject_id);
    const reasons: string[] = [];
    let score = 0;

    score += (100 - completion) * 0.45;

    const examDays = subject ? nextExamDays[subject.id] : undefined;
    if (examDays !== undefined && examDays <= 30) {
      score += 25 - (examDays / 30) * 10;
      reasons.push(examDays === 0 ? 'exam today' : `exam in ${examDays} day${examDays === 1 ? '' : 's'}`);
    }

    if (subject && weakSubjectIds.has(subject.id)) {
      score += 15;
      reasons.push('weak subject');
    }

    const stale = daysSince(sc?.last_studied_at ?? null);
    if (stale === null) {
      score += 8;
      reasons.push('not started yet');
    } else if (stale >= 7) {
      score += 15;
      reasons.push(`untouched for ${stale} days`);
    }

    const nextStep = sc?.stages?.find((s) => s.status !== 'done')?.stage ?? null;
    if (nextStep) reasons.unshift(`next: ${nextStep.toLowerCase()}`);

    items.push({
      chapter: ch,
      subject,
      completion,
      nextStep,
      score: Math.min(100, Math.round(score)),
      reasons: reasons.slice(0, 2),
      lastStudiedAt: sc?.last_studied_at ?? null,
    });
  }

  return items.sort((a, b) => b.score - a.score);
}

export function getRecommendedFocus(priorities: PriorityChapter[]): PriorityChapter | null {
  return priorities.length > 0 ? priorities[0] : null;
}

/*
 * Revision candidates: chapters studied (any progress) but untouched for 10+ days,
 * weighted toward higher completion — you revise what you've learned.
 */
export type RevisionCandidate = {
  chapter: Chapter;
  subject: Subject | undefined;
  completion: number;
  daysIdle: number;
};

export function getRevisionCandidates(
  chapters: Chapter[],
  subjects: Subject[],
  studentChapters: StudentChapter[]
): RevisionCandidate[] {
  const subjectById = new Map(subjects.map((s) => [s.id, s]));
  const items: RevisionCandidate[] = [];
  for (const sc of studentChapters) {
    const ch = chapters.find((c) => c.id === sc.chapter_id);
    if (!ch) continue;
    const completion = getStageCompletion(sc.stages);
    if (completion < 20) continue;
    const idle = daysSince(sc.last_studied_at);
    if (idle === null || idle < 10) continue;
    items.push({ chapter: ch, subject: subjectById.get(ch.subject_id), completion, daysIdle: idle });
  }
  return items
    .sort((a, b) => b.completion * 0.5 + b.daysIdle - (a.completion * 0.5 + a.daysIdle))
    .slice(0, 4);
}

/*
 * Exam preparation overview: for each upcoming exam, syllabus remaining
 * for that subject (or all subjects if no subject attached).
 */
export type ExamPrep = {
  exam: Exam;
  daysLeft: number;
  completion: number;
};

export function getExamPreparation(
  exams: Exam[],
  chapters: Chapter[],
  subjects: Subject[],
  studentChapters: StudentChapter[]
): ExamPrep[] {
  const upcoming = getUpcomingExams(exams, 5);
  return upcoming.map((exam) => {
    const subjectIds = exam.subject_id
      ? [exam.subject_id]
      : subjects.map((s) => s.id);
    const relevantChapters = chapters.filter((c) => subjectIds.includes(c.subject_id));
    let completion = 0;
    if (relevantChapters.length > 0) {
      const total = relevantChapters.reduce((sum, c) => {
        const sc = studentChapters.find((s) => s.chapter_id === c.id);
        return sum + getStageCompletion(sc?.stages ?? null);
      }, 0);
      completion = Math.round(total / relevantChapters.length);
    }
    return { exam, daysLeft: exam.daysLeft, completion };
  });
}

/*
 * Weekly study activity for the last 7 days — for the streak/consistency card.
 */
export type DayActivity = { date: string; label: string; minutes: number; isToday: boolean };

export function getWeeklyActivity(sessions: StudySession[]): DayActivity[] {
  const out: DayActivity[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const minutes = sessions
      .filter((s) => !s.is_active && s.started_at.startsWith(dateStr))
      .reduce((sum, s) => sum + s.duration_minutes, 0);
    out.push({
      date: dateStr,
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      minutes,
      isToday: i === 0,
    });
  }
  return out;
}

export function getStageLabel(stages: StageData[] | null): string | null {
  const next = stages?.find((s) => s.status !== 'done');
  return next ? next.stage : null;
}
