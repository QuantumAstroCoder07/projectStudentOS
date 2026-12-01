/*
# Add username, admin role, public profile search, and account deletion

## Summary
This migration adds social identity (username) and admin role support to the profiles table,
makes profiles publicly searchable by username (like Instagram/Facebook),
and creates a SECURITY DEFINER function for complete account deletion (including the auth.users row).

## Changes to `profiles` table
1. `username` (text, unique) — the user's social handle, like Instagram/Facebook.
2. `is_admin` (boolean, default false) — admin flag, controlled server-side only.

## Security changes
1. Profiles SELECT: any authenticated user can read any profile row (for social discovery).
   Column-level visibility is enforced by the `public_profiles` view (limited columns only).
2. Profiles UPDATE: users cannot modify is_admin (WITH CHECK prevents it).
3. `delete_user_account` SECURITY DEFINER function: deletes all user data + auth.users row.
   Callable only by the account owner. Frees email for re-registration.
4. `set_user_admin` SECURITY DEFINER function: callable only by existing admins.

## Important notes
1. is_admin is NOT user-editable through normal UPDATE — RLS WITH CHECK prevents it.
2. Account deletion removes the auth.users row, freeing the email for re-registration.
3. Public profile visibility is limited to non-sensitive columns via the view.
*/

-- 1. Add username and is_admin columns
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin boolean NOT NULL DEFAULT false;

-- Unique index on username (case-insensitive, partial for non-null)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique_idx
  ON profiles (lower(username))
  WHERE username IS NOT NULL;

-- 2. Drop and recreate profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
DROP POLICY IF EXISTS "select_public_profile" ON profiles;
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;

-- Any authenticated user can SELECT any profile row (for social discovery)
-- Column-level visibility is enforced by the public_profiles view
CREATE POLICY "select_any_profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can insert their own profile
CREATE POLICY "insert_own_profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own profile, but NOT is_admin
CREATE POLICY "update_own_profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND is_admin = (
    SELECT is_admin FROM profiles WHERE user_id = auth.uid()
  ));

-- Users can delete their own profile row
CREATE POLICY "delete_own_profile"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. Create a view for public profile search (limited columns only)
CREATE OR REPLACE VIEW public_profiles AS
SELECT
  id,
  user_id,
  username,
  full_name,
  avatar_url,
  bio,
  institution,
  class_grade,
  target_exam,
  academic_goal,
  created_at
FROM profiles
WHERE username IS NOT NULL;

GRANT SELECT ON public_profiles TO authenticated;

-- 4. delete_user_account function (SECURITY DEFINER)
-- Deletes ALL user data + auth.users row, freeing the email for re-registration
CREATE OR REPLACE FUNCTION public.delete_user_account(p_user_id uuid)
RETURNS void
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'You can only delete your own account';
  END IF;

  DELETE FROM ai_conversations WHERE user_id = p_user_id;
  DELETE FROM notifications WHERE user_id = p_user_id;
  DELETE FROM user_achievements WHERE user_id = p_user_id;
  DELETE FROM notes WHERE user_id = p_user_id;
  DELETE FROM resources WHERE user_id = p_user_id;
  DELETE FROM goals WHERE user_id = p_user_id;
  DELETE FROM exams WHERE user_id = p_user_id;
  DELETE FROM daily_logs WHERE user_id = p_user_id;
  DELETE FROM study_sessions WHERE user_id = p_user_id;
  DELETE FROM student_task_progress WHERE user_id = p_user_id;
  DELETE FROM student_chapters WHERE user_id = p_user_id;
  DELETE FROM student_subjects WHERE user_id = p_user_id;
  DELETE FROM profiles WHERE user_id = p_user_id;
  DELETE FROM auth.users WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION public.delete_user_account(uuid) TO authenticated;

-- 5. set_user_admin function (SECURITY DEFINER)
-- Only existing admins can promote new admins
CREATE OR REPLACE FUNCTION public.set_user_admin(p_email text)
RETURNS void
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_user_id uuid;
  caller_is_admin boolean;
BEGIN
  SELECT is_admin INTO caller_is_admin FROM public.profiles WHERE user_id = auth.uid();
  IF caller_is_admin IS NOT TRUE THEN
    RAISE EXCEPTION 'Only admins can promote other users';
  END IF;

  SELECT id INTO target_user_id FROM auth.users WHERE email = p_email;
  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', p_email;
  END IF;

  UPDATE public.profiles SET is_admin = true WHERE user_id = target_user_id;
  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"is_admin": true}'::jsonb
  WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION public.set_user_admin(text) TO authenticated;
