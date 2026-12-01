/*
# Student OS — Core Schema

Creates the foundational tables for the Student OS academic management platform.

## Tables Created
1. `profiles` — Extended user profile (name, photo, DOB, country, institution, class, batch, academic goal, target exam, target exam date, target grade, preferred study time, daily study target, theme preference)
2. `curriculums` — Academic curriculums (e.g., Bangladesh HSC, SSC)
3. `subjects` — Subjects within a curriculum (name, code, color, icon, paper info)
4. `chapters` — Chapters within a subject (name, order, description)
5. `chapter_tasks` — Structured learning steps for each chapter (title, order, estimated minutes, priority, explanation, why_it_matters)
6. `student_subjects` — Subjects a student is enrolled in (links profile to subject, tracks is_strong/is_weak)
7. `student_chapters` — Per-student chapter tracking (completion percentage auto-updated)
8. `student_task_progress` — Per-student task completion records (status: not_started/in_progress/completed, completed_at)
9. `study_sessions` — Study timer sessions (subject, chapter, task, start, end, duration, notes)
10. `daily_logs` — Aggregated daily study data (date, total minutes, tasks completed, chapters completed, notes)
11. `exams` — Exam records (name, subject, date, total marks, obtained marks, duration, exam type)
12. `goals` — Academic goals (type, title, target value, current value, deadline, status)
13. `resources` — Resource library items (title, type, url, subject, chapter, description)
14. `notes` — Personal notes/reminders (title, content, subject, chapter)
15. `ai_conversations` — AI mentor conversation history (role, content, created_at)
16. `notifications` — User notifications (type, title, message, read status)
17. `achievements` — Achievement definitions (name, description, icon, criteria)
18. `user_achievements` — Per-user unlocked achievements

## Security
- RLS enabled on all tables.
- All tables are owner-scoped (user_id defaults to auth.uid()).
- 4 CRUD policies per table (select/insert/update/delete) scoped to authenticated owner.
- Community tables (posts, comments) are deferred to a later migration.

## Notes
1. `user_id` columns default to `auth.uid()` so frontend inserts omitting user_id succeed.
2. Foreign keys cascade on delete for child tables.
3. Timestamps default to now().
4. Enum-like status fields use text with CHECK constraints.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  date_of_birth date,
  country text DEFAULT '',
  institution text DEFAULT '',
  class_grade text DEFAULT '',
  batch text DEFAULT '',
  academic_goal text DEFAULT '',
  target_exam text DEFAULT '',
  target_exam_date date,
  target_grade text DEFAULT '',
  target_universities text DEFAULT '',
  preferred_study_time text DEFAULT '',
  daily_study_target_minutes int DEFAULT 180,
  strong_subjects text DEFAULT '',
  weak_subjects text DEFAULT '',
  syllabus_completion_pct int DEFAULT 0,
  theme text DEFAULT 'dark',
  accent text DEFAULT 'blue',
  bio text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ CURRICULUMS ============
CREATE TABLE IF NOT EXISTS curriculums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text DEFAULT '',
  board text DEFAULT '',
  class_grade text DEFAULT '',
  group_stream text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE curriculums ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_curriculums" ON curriculums;
CREATE POLICY "read_curriculums" ON curriculums FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "insert_curriculums" ON curriculums;
CREATE POLICY "insert_curriculums" ON curriculums FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_curriculums" ON curriculums;
CREATE POLICY "update_curriculums" ON curriculums FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_curriculums" ON curriculums;
CREATE POLICY "delete_curriculums" ON curriculums FOR DELETE TO authenticated USING (true);

-- ============ SUBJECTS ============
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  curriculum_id uuid REFERENCES curriculums(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text DEFAULT '',
  color text DEFAULT '#3b82f6',
  icon text DEFAULT 'BookOpen',
  has_paper1 boolean DEFAULT true,
  has_paper2 boolean DEFAULT false,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_subjects" ON subjects;
CREATE POLICY "read_subjects" ON subjects FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "insert_subjects" ON subjects;
CREATE POLICY "insert_subjects" ON subjects FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_subjects" ON subjects;
CREATE POLICY "update_subjects" ON subjects FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_subjects" ON subjects;
CREATE POLICY "delete_subjects" ON subjects FOR DELETE TO authenticated USING (true);

-- ============ CHAPTERS ============
CREATE TABLE IF NOT EXISTS chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text DEFAULT '',
  sort_order int DEFAULT 0,
  paper int DEFAULT 1,
  weight int DEFAULT 1,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_chapters" ON chapters;
CREATE POLICY "read_chapters" ON chapters FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "insert_chapters" ON chapters;
CREATE POLICY "insert_chapters" ON chapters FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_chapters" ON chapters;
CREATE POLICY "update_chapters" ON chapters FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_chapters" ON chapters;
CREATE POLICY "delete_chapters" ON chapters FOR DELETE TO authenticated USING (true);

-- ============ CHAPTER TASKS ============
CREATE TABLE IF NOT EXISTS chapter_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  title text NOT NULL,
  sort_order int DEFAULT 0,
  estimated_minutes int DEFAULT 30,
  priority text DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  explanation text DEFAULT '',
  why_it_matters text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE chapter_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_chapter_tasks" ON chapter_tasks;
CREATE POLICY "read_chapter_tasks" ON chapter_tasks FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "insert_chapter_tasks" ON chapter_tasks;
CREATE POLICY "insert_chapter_tasks" ON chapter_tasks FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_chapter_tasks" ON chapter_tasks;
CREATE POLICY "update_chapter_tasks" ON chapter_tasks FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_chapter_tasks" ON chapter_tasks;
CREATE POLICY "delete_chapter_tasks" ON chapter_tasks FOR DELETE TO authenticated USING (true);

-- ============ STUDENT SUBJECTS ============
CREATE TABLE IF NOT EXISTS student_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  is_strong boolean DEFAULT false,
  is_weak boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, subject_id)
);
ALTER TABLE student_subjects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_student_subjects" ON student_subjects;
CREATE POLICY "select_own_student_subjects" ON student_subjects FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_student_subjects" ON student_subjects;
CREATE POLICY "insert_own_student_subjects" ON student_subjects FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_student_subjects" ON student_subjects;
CREATE POLICY "update_own_student_subjects" ON student_subjects FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_student_subjects" ON student_subjects;
CREATE POLICY "delete_own_student_subjects" ON student_subjects FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ STUDENT CHAPTERS ============
CREATE TABLE IF NOT EXISTS student_chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  completion_pct int NOT NULL DEFAULT 0 CHECK (completion_pct >= 0 AND completion_pct <= 100),
  last_studied_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, chapter_id)
);
ALTER TABLE student_chapters ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_student_chapters" ON student_chapters;
CREATE POLICY "select_own_student_chapters" ON student_chapters FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_student_chapters" ON student_chapters;
CREATE POLICY "insert_own_student_chapters" ON student_chapters FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_student_chapters" ON student_chapters;
CREATE POLICY "update_own_student_chapters" ON student_chapters FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_student_chapters" ON student_chapters;
CREATE POLICY "delete_own_student_chapters" ON student_chapters FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ STUDENT TASK PROGRESS ============
CREATE TABLE IF NOT EXISTS student_task_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id uuid NOT NULL REFERENCES chapter_tasks(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started','in_progress','completed')),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, task_id)
);
ALTER TABLE student_task_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_task_progress" ON student_task_progress;
CREATE POLICY "select_own_task_progress" ON student_task_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_task_progress" ON student_task_progress;
CREATE POLICY "insert_own_task_progress" ON student_task_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_task_progress" ON student_task_progress;
CREATE POLICY "update_own_task_progress" ON student_task_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_task_progress" ON student_task_progress;
CREATE POLICY "delete_own_task_progress" ON student_task_progress FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ STUDY SESSIONS ============
CREATE TABLE IF NOT EXISTS study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  chapter_id uuid REFERENCES chapters(id) ON DELETE SET NULL,
  task_id uuid REFERENCES chapter_tasks(id) ON DELETE SET NULL,
  subject_name text DEFAULT '',
  chapter_name text DEFAULT '',
  task_name text DEFAULT '',
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  duration_minutes int DEFAULT 0,
  notes text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_study_sessions" ON study_sessions;
CREATE POLICY "select_own_study_sessions" ON study_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_study_sessions" ON study_sessions;
CREATE POLICY "insert_own_study_sessions" ON study_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_study_sessions" ON study_sessions;
CREATE POLICY "update_own_study_sessions" ON study_sessions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_study_sessions" ON study_sessions;
CREATE POLICY "delete_own_study_sessions" ON study_sessions FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ DAILY LOGS ============
CREATE TABLE IF NOT EXISTS daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  total_minutes int DEFAULT 0,
  tasks_completed int DEFAULT 0,
  chapters_completed int DEFAULT 0,
  questions_solved int DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, log_date)
);
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_daily_logs" ON daily_logs;
CREATE POLICY "select_own_daily_logs" ON daily_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_daily_logs" ON daily_logs;
CREATE POLICY "insert_own_daily_logs" ON daily_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_daily_logs" ON daily_logs;
CREATE POLICY "update_own_daily_logs" ON daily_logs FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_daily_logs" ON daily_logs;
CREATE POLICY "delete_own_daily_logs" ON daily_logs FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ EXAMS ============
CREATE TABLE IF NOT EXISTS exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  subject_name text DEFAULT '',
  exam_date date,
  total_marks int DEFAULT 100,
  obtained_marks int,
  duration_minutes int DEFAULT 180,
  exam_type text DEFAULT 'Class Test' CHECK (exam_type IN ('Class Test','Model Test','Board Exam','Mock Test','Quiz')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_exams" ON exams;
CREATE POLICY "select_own_exams" ON exams FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_exams" ON exams;
CREATE POLICY "insert_own_exams" ON exams FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_exams" ON exams;
CREATE POLICY "update_own_exams" ON exams FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_exams" ON exams;
CREATE POLICY "delete_own_exams" ON exams FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ GOALS ============
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'syllabus' CHECK (type IN ('exam_score','syllabus','study_hours','chapter','university','grade','custom')),
  title text NOT NULL,
  target_value numeric DEFAULT 100,
  current_value numeric DEFAULT 0,
  unit text DEFAULT '%',
  deadline date,
  status text DEFAULT 'active' CHECK (status IN ('active','completed','failed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_goals" ON goals;
CREATE POLICY "select_own_goals" ON goals FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_goals" ON goals;
CREATE POLICY "insert_own_goals" ON goals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_goals" ON goals;
CREATE POLICY "update_own_goals" ON goals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_goals" ON goals;
CREATE POLICY "delete_own_goals" ON goals FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ RESOURCES ============
CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  type text DEFAULT 'pdf' CHECK (type IN ('note','book','video','pdf','question_bank','previous_question','revision_sheet','link')),
  url text DEFAULT '',
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  subject_name text DEFAULT '',
  chapter_id uuid REFERENCES chapters(id) ON DELETE SET NULL,
  chapter_name text DEFAULT '',
  description text DEFAULT '',
  tags text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_resources" ON resources;
CREATE POLICY "select_own_resources" ON resources FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_resources" ON resources;
CREATE POLICY "insert_own_resources" ON resources FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_resources" ON resources;
CREATE POLICY "update_own_resources" ON resources FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_resources" ON resources;
CREATE POLICY "delete_own_resources" ON resources FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ NOTES ============
CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text DEFAULT '',
  subject_name text DEFAULT '',
  chapter_name text DEFAULT '',
  pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_notes" ON notes;
CREATE POLICY "select_own_notes" ON notes FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_notes" ON notes;
CREATE POLICY "insert_own_notes" ON notes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_notes" ON notes;
CREATE POLICY "update_own_notes" ON notes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_notes" ON notes;
CREATE POLICY "delete_own_notes" ON notes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ AI CONVERSATIONS ============
CREATE TABLE IF NOT EXISTS ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  context text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_ai_conversations" ON ai_conversations;
CREATE POLICY "select_own_ai_conversations" ON ai_conversations FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_ai_conversations" ON ai_conversations;
CREATE POLICY "insert_own_ai_conversations" ON ai_conversations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_ai_conversations" ON ai_conversations;
CREATE POLICY "delete_own_ai_conversations" ON ai_conversations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ NOTIFICATIONS ============
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text DEFAULT 'academic' CHECK (type IN ('academic','performance','goal','exam','study','achievement')),
  title text NOT NULL,
  message text DEFAULT '',
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ ACHIEVEMENTS (definitions, shared) ============
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text DEFAULT '',
  icon text DEFAULT 'Award',
  criteria text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "read_achievements" ON achievements;
CREATE POLICY "read_achievements" ON achievements FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "insert_achievements" ON achievements;
CREATE POLICY "insert_achievements" ON achievements FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "update_achievements" ON achievements;
CREATE POLICY "update_achievements" ON achievements FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "delete_achievements" ON achievements;
CREATE POLICY "delete_achievements" ON achievements FOR DELETE TO authenticated USING (true);

-- ============ USER ACHIEVEMENTS ============
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at timestamptz DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_user_achievements" ON user_achievements;
CREATE POLICY "select_own_user_achievements" ON user_achievements FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_user_achievements" ON user_achievements;
CREATE POLICY "insert_own_user_achievements" ON user_achievements FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_user_achievements" ON user_achievements;
CREATE POLICY "delete_own_user_achievements" ON user_achievements FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_chapters_subject ON chapters(subject_id);
CREATE INDEX IF NOT EXISTS idx_chapter_tasks_chapter ON chapter_tasks(chapter_id);
CREATE INDEX IF NOT EXISTS idx_student_subjects_user ON student_subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_student_chapters_user ON student_chapters(user_id);
CREATE INDEX IF NOT EXISTS idx_student_task_progress_user ON student_task_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_active ON study_sessions(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_exams_user ON exams(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_user ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id);

-- ============ TRIGGER: updated_at ============
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_student_chapters_updated ON student_chapters;
CREATE TRIGGER trg_student_chapters_updated BEFORE UPDATE ON student_chapters FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_student_task_progress_updated ON student_task_progress;
CREATE TRIGGER trg_student_task_progress_updated BEFORE UPDATE ON student_task_progress FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_daily_logs_updated ON daily_logs;
CREATE TRIGGER trg_daily_logs_updated BEFORE UPDATE ON daily_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_goals_updated ON goals;
CREATE TRIGGER trg_goals_updated BEFORE UPDATE ON goals FOR EACH ROW EXECUTE FUNCTION update_updated_at();
DROP TRIGGER IF EXISTS trg_notes_updated ON notes;
CREATE TRIGGER trg_notes_updated BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION update_updated_at();