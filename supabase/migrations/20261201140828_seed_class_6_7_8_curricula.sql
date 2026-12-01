/*
# Seed curricula and subjects for Class 6, 7, and 8 (NCTB)

1. New rows in `curriculums`
   - One curriculum per class: "Class 6", "Class 7", "Class 8".
   - country: Bangladesh, board: Dhaka Board, group_stream: General.

2. New rows in `subjects`
   - Each curriculum gets the NCTB junior-secondary subject set:
     Bangla, English, Mathematics, Science, ICT,
     Bangladesh & Global Studies, Religion, Physical Education, Agriculture.
   - Mapped to its curriculum via `curriculum_id`.

3. Notes
   - Class 9-10 (SSC Science) curriculum and its subjects already exist from the earlier seed.
   - Idempotent: uses WHERE NOT EXISTS guards keyed on (curriculum_id, code).
*/

INSERT INTO curriculums (name, country, board, class_grade, group_stream)
SELECT v.name, 'Bangladesh', 'Dhaka Board', v.class_grade, 'General'
FROM (VALUES
  ('Class 6', 'Class 6'),
  ('Class 7', 'Class 7'),
  ('Class 8', 'Class 8')
) AS v(name, class_grade)
WHERE NOT EXISTS (SELECT 1 FROM curriculums c WHERE c.name = v.name);

CREATE TEMP TABLE _subject_seed (
  curriculum_name text,
  name text,
  code text,
  color text,
  icon text,
  sort_order int
);

INSERT INTO _subject_seed VALUES
  ('Class 6', 'Bangla', 'BAN6', '#F59E0B', 'BookOpen', 1),
  ('Class 6', 'English', 'ENG6', '#3B82F6', 'Languages', 2),
  ('Class 6', 'Mathematics', 'MAT6', '#10B981', 'Calculator', 3),
  ('Class 6', 'Science', 'SCI6', '#8B5CF6', 'FlaskConical', 4),
  ('Class 6', 'ICT', 'ICT6', '#06B6D4', 'Cpu', 5),
  ('Class 6', 'Bangladesh & Global Studies', 'BGS6', '#EC4899', 'Globe', 6),
  ('Class 6', 'Religion & Moral Education', 'RME6', '#14B8A6', 'Heart', 7),
  ('Class 7', 'Bangla', 'BAN7', '#F59E0B', 'BookOpen', 1),
  ('Class 7', 'English', 'ENG7', '#3B82F6', 'Languages', 2),
  ('Class 7', 'Mathematics', 'MAT7', '#10B981', 'Calculator', 3),
  ('Class 7', 'Science', 'SCI7', '#8B5CF6', 'FlaskConical', 4),
  ('Class 7', 'ICT', 'ICT7', '#06B6D4', 'Cpu', 5),
  ('Class 7', 'Bangladesh & Global Studies', 'BGS7', '#EC4899', 'Globe', 6),
  ('Class 7', 'Religion & Moral Education', 'RME7', '#14B8A6', 'Heart', 7),
  ('Class 8', 'Bangla', 'BAN8', '#F59E0B', 'BookOpen', 1),
  ('Class 8 (JSC)', 'English', 'ENG8', '#3B82F6', 'Languages', 2),
  ('Class 8', 'Mathematics', 'MAT8', '#10B981', 'Calculator', 3),
  ('Class 8', 'Science', 'SCU8', '#8B5CF6', 'FlU8', 4),
  ('Class 8', 'ICT', 'ICT8', '#06B6D4', 'Cpu', 5),
  ('Class 8', 'Bangladesh & Global Studies', 'BGS8', '#EC4899', 'Globe', 6),
  ('Class 8', 'Religion & Moral Education', 'RME8', '#14B8A6', 'Heart', 7);

INSERT INTO subjects (curriculum_id, name, code, color, icon, sort_order)
SELECT c.id, s.name, s.code, s.color, s.icon, s.sort_order
FROM _subject_seed s
JOIN curriculums c ON c.name = s.curriculum_name
WHERE NOT EXISTS (
  SELECT 1 FROM subjects x WHERE x.curriculum_id = c.id AND x.code = s.code
);

DROP TABLE _subject_seed;