import type { StageData, StageStatus } from './types';

export const LEARNING_STEPS = [
  'Attend / Watch Class',
  'Understand Theory',
  'Create Hand Notes',
  'Read Textbook',
  'Solve Examples',
  'Practice Problems',
  'Solve Board Questions',
  'Take Chapter Test',
  'Create Revision Notes',
  'Advanced / Admission Practice',
] as const;

export type LearningStep = (typeof LEARNING_STEPS)[number];

export const STEP_GUIDELINES: Record<string, string> = {
  'Attend / Watch Class':
    'Class is where you get your first exposure to the material — it frames everything that follows. Skipping it means starting every later step from scratch, wasting hours relearning what was already explained.',
  'Understand Theory':
    'Understanding the core theory means you can reason through problems instead of memorising them. Without it, every problem feels like a new puzzle and you will struggle to adapt when the exam changes the framing.',
  'Create Hand Notes':
    'Writing your own notes forces active recall and gives you a personal reference tuned to your understanding. Relying on slides or borrowed notes leaves you with passive familiarity that fades quickly under exam pressure.',
  'Read Textbook':
    'The textbook is the single source of truth for board exams — many questions are lifted directly from textbook examples and exercises. Skipping it means missing the exact framing and depth that examiners expect.',
  'Solve Examples':
    'Worked examples teach you the standard method for each problem type. Without this step, you jump into practice problems without a template and waste time reinventing solutions that already have a clear pattern.',
  'Practice Problems':
    'Practice is where theory becomes skill — repetition builds speed, accuracy, and confidence. Skipping practice means you understand the concepts but cannot apply them fast enough under timed exam conditions.',
  'Solve Board Questions':
    'Board questions reveal the exact style, difficulty, and topic weighting of the real exam. Without them, you may know the content but still underperform because the exam format and question phrasing catch you off guard.',
  'Take Chapter Test':
    'A chapter test validates whether the chapter is truly exam-ready — it exposes gaps that practice problems hide. Skipping it means moving on with false confidence, only to discover weaknesses during the real exam when it is too late.',
  'Create Revision Notes':
    'Revision notes compress the chapter into rapid-revision format for your final weeks. Without them, your pre-exam revision is slow and scattered, and you run out of time before covering everything.',
  'Advanced / Admission Practice':
    'Advanced problems push your ceiling and prepare you for competitive admission tests. Without them, you can handle average questions but will struggle with the hardest 10-15% that separate top rankers from the rest.',
};

export type TargetKey = 'HSC' | 'BUET' | 'Engineering' | 'Varsity' | 'Medical';

export const TARGET_WEIGHTS: Record<TargetKey, Record<string, number>> = {
  HSC: {
    'Attend / Watch Class': 3,
    'Understand Theory': 3,
    'Create Hand Notes': 2,
    'Read Textbook': 3,
    'Solve Examples': 3,
    'Practice Problems': 2,
    'Solve Board Questions': 3,
    'Take Chapter Test': 3,
    'Create Revision Notes': 2,
    'Advanced / Admission Practice': 1,
  },
  BUET: {
    'Attend / Watch Class': 2,
    'Understand Theory': 2,
    'Create Hand Notes': 2,
    'Read Textbook': 2,
    'Solve Examples': 2,
    'Practice Problems': 3,
    'Solve Board Questions': 2,
    'Take Chapter Test': 2,
    'Create Revision Notes': 2,
    'Advanced / Admission Practice': 3,
  },
  Engineering: {
    'Attend / Watch Class': 2,
    'Understand Theory': 2,
    'Create Hand Notes': 2,
    'Read Textbook': 2,
    'Solve Examples': 2,
    'Practice Problems': 3,
    'Solve Board Questions': 2,
    'Take Chapter Test': 2,
    'Create Revision Notes': 2,
    'Advanced / Admission Practice': 3,
  },
  Varsity: {
    'Attend / Watch Class': 2,
    'Understand Theory': 2,
    'Create Hand Notes': 2,
    'Read Textbook': 2,
    'Solve Examples': 2,
    'Practice Problems': 2,
    'Solve Board Questions': 2,
    'Take Chapter Test': 2,
    'Create Revision Notes': 2,
    'Advanced / Admission Practice': 3,
  },
  Medical: {
    'Attend / Watch Class': 2,
    'Understand Theory': 2,
    'Create Hand Notes': 2,
    'Read Textbook': 3,
    'Solve Examples': 2,
    'Practice Problems': 3,
    'Solve Board Questions': 2,
    'Take Chapter Test': 2,
    'Create Revision Notes': 2,
    'Advanced / Admission Practice': 3,
  },
};

export const ALL_TARGETS: TargetKey[] = ['HSC', 'BUET', 'Engineering', 'Varsity', 'Medical'];

export function initStages(): StageData[] {
  return LEARNING_STEPS.map((step) => ({ stage: step, status: 'pending' as StageStatus }));
}

export function getStageCompletion(stages: StageData[] | null): number {
  if (!stages || stages.length === 0) return 0;
  const done = stages.filter((s) => s.status === 'done').length;
  const partial = stages.filter((s) => s.status === 'partial').length;
  return Math.round(((done + partial * 0.5) / stages.length) * 100);
}

export function getWeightedStageCompletion(stages: StageData[] | null, weights: Record<string, number>): number {
  if (!stages || stages.length === 0) return 0;
  let totalWeight = 0;
  let earnedWeight = 0;
  for (const s of stages) {
    const w = weights[s.stage] ?? 1;
    totalWeight += w;
    if (s.status === 'done') earnedWeight += w;
    else if (s.status === 'partial') earnedWeight += w * 0.5;
  }
  if (totalWeight === 0) return 0;
  return Math.round((earnedWeight / totalWeight) * 100);
}

export function getNextAction(stages: StageData[] | null): string | null {
  if (!stages || stages.length === 0) return null;
  const next = stages.find((s) => s.status !== 'done');
  return next ? next.stage : null;
}

export function getProgressColor(pct: number): string {
  if (pct <= 33) return 'bg-error';
  if (pct <= 66) return 'bg-warning';
  return 'bg-success';
}

export function getProgressTextColor(pct: number): string {
  if (pct <= 33) return 'text-error';
  if (pct <= 66) return 'text-warning';
  return 'text-success';
}

export function generateAutoComment(totalMinutes: number): string {
  const hours = totalMinutes / 60;
  if (totalMinutes === 0) return 'No study logged today. Even 30 minutes of review makes a difference.';
  if (hours < 1) return `Only ${Math.round(totalMinutes)} minutes today — try to push past the 1-hour mark for deeper retention.`;
  if (hours < 2) return `Solid ${Math.round(totalMinutes / 60 * 10) / 10} hours. Consistent effort like this compounds over time.`;
  if (hours < 3) return `Great session — ${Math.round(totalMinutes / 60 * 10) / 10} hours of focused study. You are building real momentum.`;
  return `Outstanding — ${Math.round(totalMinutes / 60 * 10) / 10} hours today! This is the kind of day that moves you closer to your target.`;
}

export function getTargetFromProfile(targetUniversities: string): TargetKey[] {
  const lower = targetUniversities.toLowerCase();
  const targets: TargetKey[] = [];
  if (lower.includes('hsc') || lower.includes('board')) targets.push('HSC');
  if (lower.includes('buet')) targets.push('BUET');
  if (lower.includes('engineering') || lower.includes('kuet') || lower.includes('cuet') || lower.includes('ruet')) targets.push('Engineering');
  if (lower.includes('varsity') || lower.includes('university') || lower.includes('du') || lower.includes('jahangir')) targets.push('Varsity');
  if (lower.includes('medical') || lower.includes('mbbs')) targets.push('Medical');
  if (targets.length === 0) return ['HSC'];
  return targets;
}
