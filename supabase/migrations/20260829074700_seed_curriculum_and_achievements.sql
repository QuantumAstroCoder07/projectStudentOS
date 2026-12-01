/*
# Seed Curriculum Data — SSC Science + Achievements

1. Inserts the SSC Science curriculum (Bangladesh, Class 9-10, Science group).
2. Inserts 7 subjects: Physics, Chemistry, Mathematics, Biology, English, Bangla, ICT.
3. Inserts chapters for each subject (3-5 chapters each for demo).
4. Inserts chapter tasks (the 10-step learning sequence) for Physics Newtonian Mechanics as the detailed sample.
5. Inserts achievement definitions.

All curriculum data is shared reference data (readable by all authenticated users).
*/

-- ============ CURRICULUM ============
INSERT INTO curriculums (name, country, board, class_grade, group_stream)
SELECT 'SSC Science', 'Bangladesh', 'Dhaka Board', 'Class 9-10', 'Science'
WHERE NOT EXISTS (SELECT 1 FROM curriculums WHERE name = 'SSC Science');

-- ============ SUBJECTS ============
INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'Physics', 'phy', '#ef4444', 'Atom', true, true, 1
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'phy');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'Chemistry', 'chem', '#10b981', 'FlaskConical', true, true, 2
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'chem');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'Mathematics', 'math', '#3b82f6', 'Sigma', true, true, 3
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'math');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'Biology', 'bio', '#22c55e', 'Dna', true, true, 4
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'bio');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'English', 'eng', '#f59e0b', 'BookOpen', true, false, 5
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'eng');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'Bangla', 'ban', '#ec4899', 'Languages', true, false, 6
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'ban');

INSERT INTO subjects (curriculum_id, name, code, color, icon, has_paper1, has_paper2, sort_order)
SELECT c.id, 'ICT', 'ict', '#8b5cf6', 'Laptop', true, false, 7
FROM curriculums c WHERE c.name = 'SSC Science'
AND NOT EXISTS (SELECT 1 FROM subjects WHERE code = 'ict');

-- ============ CHAPTERS ============
-- Physics chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Newtonian Mechanics', 'Laws of motion, gravitation, and momentum', 1, 1, 3
FROM subjects s WHERE s.code = 'phy'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Newtonian Mechanics' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Thermodynamics', 'Heat, temperature, and thermal expansion', 2, 1, 2
FROM subjects s WHERE s.code = 'phy'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Thermodynamics' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Waves and Sound', 'Wave motion, sound propagation, and acoustics', 3, 1, 2
FROM subjects s WHERE s.code = 'phy'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Waves and Sound' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Electricity and Magnetism', 'Current, circuits, and electromagnetic induction', 4, 2, 3
FROM subjects s WHERE s.code = 'phy'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Electricity and Magnetism' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Light and Optics', 'Reflection, refraction, and optical instruments', 5, 2, 2
FROM subjects s WHERE s.code = 'phy'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Light and Optics' AND subject_id = s.id);

-- Chemistry chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Chemical Bonding', 'Ionic, covalent, and metallic bonds', 1, 1, 3
FROM subjects s WHERE s.code = 'chem'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Chemical Bonding' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Organic Chemistry', 'Hydrocarbons, functional groups, and reactions', 2, 1, 3
FROM subjects s WHERE s.code = 'chem'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Organic Chemistry' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Periodic Table and Elements', 'Periodic trends and element properties', 3, 1, 2
FROM subjects s WHERE s.code = 'chem'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Periodic Table and Elements' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Acids, Bases, and Salts', 'pH, neutralization, and salt formation', 4, 2, 2
FROM subjects s WHERE s.code = 'chem'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Acids, Bases, and Salts' AND subject_id = s.id);

-- Mathematics chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Algebra', 'Polynomials, equations, and inequalities', 1, 1, 3
FROM subjects s WHERE s.code = 'math'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Algebra' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Geometry', 'Lines, angles, triangles, and circles', 2, 1, 3
FROM subjects s WHERE s.code = 'math'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Geometry' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Trigonometry', 'Trigonometric ratios and identities', 3, 1, 2
FROM subjects s WHERE s.code = 'math'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Trigonometry' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Calculus', 'Differentiation and integration basics', 4, 2, 3
FROM subjects s WHERE s.code = 'math'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Calculus' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Statistics and Probability', 'Data analysis, mean, median, probability', 5, 2, 2
FROM subjects s WHERE s.code = 'math'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Statistics and Probability' AND subject_id = s.id);

-- Biology chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Cell Biology', 'Cell structure, organelles, and functions', 1, 1, 3
FROM subjects s WHERE s.code = 'bio'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Cell Biology' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Genetics and Evolution', 'Heredity, DNA, and evolutionary theory', 2, 1, 3
FROM subjects s WHERE s.code = 'bio'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Genetics and Evolution' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Human Physiology', 'Organ systems and body functions', 3, 2, 3
FROM subjects s WHERE s.code = 'bio'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Human Physiology' AND subject_id = s.id);

-- English chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Grammar and Composition', 'Tenses, articles, and writing skills', 1, 1, 3
FROM subjects s WHERE s.code = 'eng'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Grammar and Composition' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Reading Comprehension', 'Understanding and analyzing texts', 2, 1, 2
FROM subjects s WHERE s.code = 'eng'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Reading Comprehension' AND subject_id = s.id);

-- Bangla chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Bangla Grammar', 'Sandhi, karok, and sentence structure', 1, 1, 3
FROM subjects s WHERE s.code = 'ban'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Bangla Grammar' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Bangla Literature', 'Poems, stories, and literary analysis', 2, 1, 2
FROM subjects s WHERE s.code = 'ban'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Bangla Literature' AND subject_id = s.id);

-- ICT chapters
INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Computer Fundamentals', 'Hardware, software, and operating systems', 1, 1, 2
FROM subjects s WHERE s.code = 'ict'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Computer Fundamentals' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Programming Basics', 'Algorithms, flowcharts, and C programming', 2, 1, 3
FROM subjects s WHERE s.code = 'ict'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Programming Basics' AND subject_id = s.id);

INSERT INTO chapters (subject_id, name, description, sort_order, paper, weight)
SELECT s.id, 'Networking and Internet', 'Network types, protocols, and web technologies', 3, 1, 2
FROM subjects s WHERE s.code = 'ict'
AND NOT EXISTS (SELECT 1 FROM chapters WHERE name = 'Networking and Internet' AND subject_id = s.id);

-- ============ CHAPTER TASKS (10-step sequence for ALL chapters) ============
-- We'll insert the 10-step learning sequence for every chapter using a DO block.
DO $$
DECLARE
  ch RECORD;
  steps text[][] := ARRAY[
    ['Attend / Watch Class', '45', 'high', 'Attend class or watch a lecture to get an overview of the chapter.', 'A guided explanation from a teacher gives you the right structure and highlights what matters most before you dive in alone.'],
    ['Understand Theory', '60', 'high', 'Read and understand the core concepts and formulas.', 'Theory is the foundation — without understanding why things work, problem-solving becomes guesswork.'],
    ['Create Hand Notes', '40', 'high', 'Write your own concise notes summarizing key points.', 'Before exams, revising the entire textbook may be inefficient. A concise personal note makes revision faster.'],
    ['Read Textbook', '50', 'medium', 'Read the relevant textbook chapter thoroughly.', 'The textbook is the authoritative source for board exams — many questions come directly from it.'],
    ['Solve Examples', '30', 'medium', 'Work through all solved examples in the textbook.', 'Examples show you the standard method and help you understand how to apply theory to problems.'],
    ['Practice Problems', '60', 'high', 'Solve exercise problems from the textbook and workbook.', 'Practice is what builds speed and accuracy. The more problems you solve, the more confident you become.'],
    ['Solve Board Questions', '45', 'high', 'Solve previous years board questions for this chapter.', 'Board questions reveal the exam pattern and frequently tested topics, giving you a strategic edge.'],
    ['Take Chapter Test', '30', 'high', 'Take a timed test on this chapter.', 'Testing yourself reveals gaps that practice alone hides. It trains you for exam pressure.'],
    ['Create Revision Notes', '20', 'medium', 'Create a one-page formula and concept sheet for revision.', 'A compact revision sheet lets you quickly refresh everything before the exam without re-reading the whole chapter.'],
    ['Advanced / Admission Practice', '60', 'low', 'Solve harder or admission-level problems.', 'Going beyond board level prepares you for competitive exams and deepens your understanding.']
  ];
  i int;
BEGIN
  FOR ch IN SELECT id FROM chapters LOOP
    FOR i IN 1..array_length(steps, 1) LOOP
      INSERT INTO chapter_tasks (chapter_id, title, sort_order, estimated_minutes, priority, explanation, why_it_matters)
      SELECT ch.id, steps[i][1], i, steps[i][2]::int, steps[i][3], steps[i][4], steps[i][5]
      WHERE NOT EXISTS (
        SELECT 1 FROM chapter_tasks WHERE chapter_id = ch.id AND title = steps[i][1]
      );
    END LOOP;
  END LOOP;
END $$;

-- ============ ACHIEVEMENTS ============
INSERT INTO achievements (name, description, icon, criteria)
SELECT 'First Study Session', 'Complete your first study session', 'Timer', 'first_session'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'First Study Session');

INSERT INTO achievements (name, description, icon, criteria)
SELECT 'First Exam', 'Add your first exam result', 'FileText', 'first_exam'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'First Exam');

INSERT INTO achievements (name, description, icon, criteria)
SELECT '7-Day Streak', 'Study 7 days in a row', 'Flame', 'streak_7'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = '7-Day Streak');

INSERT INTO achievements (name, description, icon, criteria)
SELECT '30-Day Streak', 'Study 30 days in a row', 'Flame', 'streak_30'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = '30-Day Streak');

INSERT INTO achievements (name, description, icon, criteria)
SELECT '10 Chapters Completed', 'Complete 10 chapters', 'BookCheck', 'chapters_10'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = '10 Chapters Completed');

INSERT INTO achievements (name, description, icon, criteria)
SELECT '100 Study Hours', 'Accumulate 100 hours of study time', 'Clock', 'hours_100'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = '100 Study Hours');

INSERT INTO achievements (name, description, icon, criteria)
SELECT 'First A+', 'Score 90% or above on an exam', 'Star', 'first_a_plus'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'First A+');

INSERT INTO achievements (name, description, icon, criteria)
SELECT 'Perfect Week', 'Complete all tasks for 7 consecutive days', 'CheckCircle', 'perfect_week'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'Perfect Week');

INSERT INTO achievements (name, description, icon, criteria)
SELECT 'Consistency Master', 'Maintain a 14-day streak', 'Award', 'streak_14'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'Consistency Master');

INSERT INTO achievements (name, description, icon, criteria)
SELECT 'Syllabus Finisher', 'Complete 100% of your syllabus', 'Trophy', 'syllabus_100'
WHERE NOT EXISTS (SELECT 1 FROM achievements WHERE name = 'Syllabus Finisher');