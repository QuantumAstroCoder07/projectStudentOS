/*
# Add chapter stage tracking and daily log auto-comment

1. Purpose
   - Add multi-stage tracking for chapters (science vs language subjects)
   - Add auto-generated mentor comment to daily logs
   - These are additive columns — no existing columns are removed or changed

2. Modified Tables
   - `student_chapters`: add `stages` jsonb column (default '[]')
     Stores an array of stage objects: { stage: string, status: 'done'|'partial'|'pending' }
     The stage list depends on subject type (science vs language)
   - `daily_logs`: add `auto_comment` text column (default null)
     Stores a short auto-generated reaction line based on hours studied

3. Security
   - No new tables created
   - Existing RLS policies on student_chapters and daily_logs already cover the new columns
   - No policy changes needed — UPDATE policies use auth.uid() = user_id which covers all columns

4. Notes
   - Both columns are nullable/defaulted so existing rows remain valid
   - The frontend will read/write stages as a JSON array
   - completion_pct on student_chapters will be updated by the frontend based on weighted stage completion
*/

ALTER TABLE student_chapters
  ADD COLUMN IF NOT EXISTS stages jsonb DEFAULT '[]'::jsonb;

ALTER TABLE daily_logs
  ADD COLUMN IF NOT EXISTS auto_comment text;
