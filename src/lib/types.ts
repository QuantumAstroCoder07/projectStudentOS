export type Profile = {
  id: string;
  user_id: string;
  username: string | null;
  is_admin: boolean;
  full_name: string;
  avatar_url: string | null;
  date_of_birth: string | null;
  country: string;
  institution: string;
  class_grade: string;
  batch: string;
  academic_goal: string;
  target_exam: string;
  target_exam_date: string | null;
  target_grade: string;
  target_universities: string;
  preferred_study_time: string;
  daily_study_target_minutes: number;
  strong_subjects: string;
  weak_subjects: string;
  syllabus_completion_pct: number;
  theme: string;
  accent: string;
  bio: string;
  created_at: string;
  updated_at: string;
};

export type PublicProfile = {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  bio: string;
  institution: string;
  class_grade: string;
  target_exam: string;
  academic_goal: string;
  created_at: string;
};

export type Curriculum = {
  id: string;
  name: string;
  country: string;
  board: string;
  class_grade: string;
  group_stream: string;
};

export type Subject = {
  id: string;
  curriculum_id: string;
  name: string;
  code: string;
  color: string;
  icon: string;
  has_paper1: boolean;
  has_paper2: boolean;
  sort_order: number;
};

export type Chapter = {
  id: string;
  subject_id: string;
  name: string;
  description: string;
  sort_order: number;
  paper: number;
  weight: number;
};

export type ChapterTask = {
  id: string;
  chapter_id: string;
  title: string;
  sort_order: number;
  estimated_minutes: number;
  priority: 'low' | 'medium' | 'high';
  explanation: string;
  why_it_matters: string;
};

export type StudentSubject = {
  id: string;
  user_id: string;
  subject_id: string;
  is_strong: boolean;
  is_weak: boolean;
};

export type StageStatus = 'done' | 'partial' | 'pending';

export type StageData = {
  stage: string;
  status: StageStatus;
};

export type StudentChapter = {
  id: string;
  user_id: string;
  chapter_id: string;
  completion_pct: number;
  last_studied_at: string | null;
  stages: StageData[] | null;
};

export type TaskStatus = 'not_started' | 'in_progress' | 'completed';

export type StudentTaskProgress = {
  id: string;
  user_id: string;
  task_id: string;
  status: TaskStatus;
  completed_at: string | null;
};

export type StudySession = {
  id: string;
  user_id: string;
  subject_id: string | null;
  chapter_id: string | null;
  task_id: string | null;
  subject_name: string;
  chapter_name: string;
  task_name: string;
  started_at: string;
  ended_at: string | null;
  duration_minutes: number;
  notes: string;
  is_active: boolean;
};

export type DailyLog = {
  id: string;
  user_id: string;
  log_date: string;
  total_minutes: number;
  tasks_completed: number;
  chapters_completed: number;
  questions_solved: number;
  notes: string;
  auto_comment: string | null;
};

export type Exam = {
  id: string;
  user_id: string;
  name: string;
  subject_id: string | null;
  subject_name: string;
  exam_date: string | null;
  total_marks: number;
  obtained_marks: number | null;
  duration_minutes: number;
  exam_type: string;
  created_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  target_value: number;
  current_value: number;
  unit: string;
  deadline: string | null;
  status: string;
};

export type Resource = {
  id: string;
  user_id: string;
  title: string;
  type: string;
  url: string;
  subject_id: string | null;
  subject_name: string;
  chapter_id: string | null;
  chapter_name: string;
  description: string;
  tags: string;
};

export type Note = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  subject_name: string;
  chapter_name: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
};

export type AiConversation = {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  context: string;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: string;
};

export type UserAchievement = {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
};

export type CommunityPost = {
  id: string;
  user_id: string;
  author_name: string;
  author_username: string | null;
  subject: string;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
};

export type CommunityComment = {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  author_username: string | null;
  content: string;
  created_at: string;
};

export type FriendRequest = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
};
