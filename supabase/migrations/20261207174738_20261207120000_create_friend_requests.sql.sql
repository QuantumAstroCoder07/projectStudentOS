/*
# Friend requests and friends

1. New Tables
- `friend_requests`
  - `id` (uuid, primary key)
  - `requester_id` (uuid, the signed-in user who sent the request; defaults to auth.uid())
  - `addressee_id` (uuid, the user receiving the request)
  - `status` (text: 'pending', 'accepted', or 'rejected'; default 'pending')
  - `created_at`, `updated_at` (timestamps)
  - Unique constraint prevents duplicate pairs (either direction) and duplicate pending requests.

2. Security
- Enable RLS on `friend_requests`.
- Grant SELECT/INSERT/UPDATE/DELETE to `authenticated` only (the app requires sign-in).
- SELECT: both parties can see a request they are part of.
- INSERT: only the requester (derived from auth.uid()), and never to themselves.
- UPDATE: only the addressee can change status (accept/reject); requester cannot.
- DELETE: either party can remove the connection/requests involving them.
- INSERT grants are column-restricted (status defaulted in DB) so a caller cannot forge the requester.

3. Automation
- Trigger: on accept, insert a notification for the requester ("X accepted your friend request").

4. Notes
- Self-friendship is blocked with a check constraint.
- The unique pair index canonicalizes ordering (least/greatest) so A→B and B→A collide.
*/

CREATE TABLE IF NOT EXISTS friend_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (requester_id <> addressee_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS friend_requests_pair_key
ON friend_requests (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

CREATE INDEX IF NOT EXISTS friend_requests_requester_idx ON friend_requests (requester_id, status);
CREATE INDEX IF NOT EXISTS friend_requests_addressee_idx ON friend_requests (addressee_id, status);

ALTER TABLE friend_requests ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON friend_requests TO authenticated;

REVOKE INSERT, UPDATE ON friend_requests FROM authenticated;
GRANT INSERT (addressee_id) ON friend_requests TO authenticated;
GRANT UPDATE (status) ON friend_requests TO authenticated;

DROP POLICY IF EXISTS "select_own_friend_requests" ON friend_requests;
CREATE POLICY "select_own_friend_requests"
ON friend_requests FOR SELECT
TO authenticated
USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

DROP POLICY IF EXISTS "insert_own_friend_requests" ON friend_requests;
CREATE POLICY "insert_own_friend_requests"
ON friend_requests FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = requester_id AND auth.uid() <> addressee_id);

DROP POLICY IF EXISTS "update_addressee_friend_requests" ON friend_requests;
CREATE POLICY "update_addressee_friend_requests"
ON friend_requests FOR UPDATE
TO authenticated
USING (auth.uid() = addressee_id)
WITH CHECK (auth.uid() = addressee_id);

DROP POLICY IF EXISTS "delete_own_friend_requests" ON friend_requests;
CREATE POLICY "delete_own_friend_requests"
ON friend_requests FOR DELETE
TO authenticated
USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE OR REPLACE FUNCTION notify_friend_request_accepted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'accepted' AND OLD.status = 'pending' THEN
    INSERT INTO notifications (user_id, type, title, message)
    VALUES (
      NEW.requester_id,
      'achievement',
      'Friend request accepted',
      'You are now friends. Say hi in the community!'
    );
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION notify_friend_request_accepted() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION notify_friend_request_accepted() TO authenticated;

DROP TRIGGER IF EXISTS friend_request_accepted_notify ON friend_requests;
CREATE TRIGGER friend_request_accepted_notify
AFTER UPDATE ON friend_requests
FOR EACH ROW EXECUTE FUNCTION notify_friend_request_accepted();
