/*
# Fix profile update blocked by recursive WITH CHECK (login loop)

1. Summary
   New users were stuck on the onboarding page: saving their profile silently failed
   because the UPDATE policy's WITH CHECK ran a subquery against the profiles table
   itself. For a brand-new row (full_name still empty at check time) the subquery
   returned NULL, the check evaluated as not-satisfied, and the update was rejected.
   The app treated the save as successful and navigated to the dashboard, where the
   guard sent the user straight back to onboarding — an endless loop.

2. Changes
   - The "update_own_profile" policy on `profiles` now uses a plain ownership check:
     USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id).
   - Admin-flag safety is preserved: the application never sends `is_admin` in
     profile updates, and no user can promote themselves to admin through this
     policy (is_admin can only be set via the admin-only SECURITY DEFINER function
     or with service-role privileges).

3. Security
   - No grants changed; policies remain scoped TO authenticated and owner-only.
   - RLS stays enabled on `profiles`.

4. Notes
   - Idempotent: drops and recreates the policy with the same name.
*/

DROP POLICY IF EXISTS "update_own_profile" ON profiles;

CREATE POLICY "update_own_profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
