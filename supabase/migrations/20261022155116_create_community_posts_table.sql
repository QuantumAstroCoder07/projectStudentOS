/*
# Create community posts and likes tables

1. New Tables
- `community_posts`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to auth.uid()) — author of the post
  - `author_name` (text) — denormalized display name for fast feed rendering
  - `author_username` (text, nullable) — denormalized username
  - `subject` (text, default '') — optional subject tag
  - `title` (text, not null) — post title
  - `content` (text, not null) — post body
  - `likes_count` (integer, default 0) — cached like count for fast display
  - `comments_count` (integer, default 0) — cached comment count
  - `created_at` (timestamptz, default now())
- `community_likes`
  - `id` (uuid, primary key)
  - `post_id` (uuid, not null, FK to community_posts ON DELETE CASCADE)
  - `user_id` (uuid, not null, defaults to auth.uid(), FK to auth.users ON DELETE CASCADE)
  - `created_at` (timestamptz, default now())
  - Unique constraint on (post_id, user_id) so one like per user per post
- `community_comments`
  - `id` (uuid, primary key)
  - `post_id` (uuid, not null, FK to community_posts ON DELETE CASCADE)
  - `user_id` (uuid, not null, defaults to auth.uid(), FK to auth.users ON DELETE CASCADE)
  - `author_name` (text) — denormalized display name
  - `author_username` (text, nullable) — denormalized username
  - `content` (text, not null) — comment body
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on all three tables.
- Grant SELECT, INSERT, UPDATE, DELETE to authenticated on all three.
- community_posts: anyone authenticated can read all posts; users can only insert/update/delete their own.
- community_likes: anyone authenticated can read all likes; users can only insert/delete their own likes.
- community_comments: anyone authenticated can read all comments; users can only insert/delete their own comments.
- All owner columns default to auth.uid() so client inserts omitting user_id succeed.

3. Indexes
- community_posts.created_at DESC — feed ordering
- community_likes.post_id — look up likes for a post
- community_likes.user_id — check if current user liked a post
- community_comments.post_id — fetch comments for a post

4. Triggers
- Auto-increment/decrement community_posts.likes_count when a like is added/removed
- Auto-increment/decrement community_posts.comments_count when a comment is added/removed
*/

CREATE TABLE IF NOT EXISTS community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT '',
  author_username text,
  subject text NOT NULL DEFAULT '',
  title text NOT NULL,
  content text NOT NULL,
  likes_count integer NOT NULL DEFAULT 0,
  comments_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON community_posts TO authenticated;

DROP POLICY IF EXISTS "select_community_posts" ON community_posts;
CREATE POLICY "select_community_posts" ON community_posts FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_community_post" ON community_posts;
CREATE POLICY "insert_own_community_post" ON community_posts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_community_post" ON community_posts;
CREATE POLICY "update_own_community_post" ON community_posts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_community_post" ON community_posts;
CREATE POLICY "delete_own_community_post" ON community_posts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts (created_at DESC);

-- Likes table
CREATE TABLE IF NOT EXISTS community_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, user_id)
);

ALTER TABLE community_likes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON community_likes TO authenticated;

DROP POLICY IF EXISTS "select_community_likes" ON community_likes;
CREATE POLICY "select_community_likes" ON community_likes FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_community_like" ON community_likes;
CREATE POLICY "insert_own_community_like" ON community_likes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_community_like" ON community_likes;
CREATE POLICY "delete_own_community_like" ON community_likes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_community_likes_post_id ON community_likes (post_id);
CREATE INDEX IF NOT EXISTS idx_community_likes_user_id ON community_likes (user_id);

-- Comments table
CREATE TABLE IF NOT EXISTS community_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT '',
  author_username text,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE community_comments ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON community_comments TO authenticated;

DROP POLICY IF EXISTS "select_community_comments" ON community_comments;
CREATE POLICY "select_community_comments" ON community_comments FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_community_comment" ON community_comments;
CREATE POLICY "insert_own_community_comment" ON community_comments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_community_comment" ON community_comments;
CREATE POLICY "delete_own_community_comment" ON community_comments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_community_comments_post_id ON community_comments (post_id);
CREATE INDEX IF NOT EXISTS idx_community_comments_created_at ON community_comments (created_at);

-- Trigger function to update likes_count on community_posts
CREATE OR REPLACE FUNCTION update_post_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_community_likes_insert ON community_likes;
CREATE TRIGGER trg_community_likes_insert
  AFTER INSERT ON community_likes
  FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

DROP TRIGGER IF EXISTS trg_community_likes_delete ON community_likes;
CREATE TRIGGER trg_community_likes_delete
  AFTER DELETE ON community_likes
  FOR EACH ROW EXECUTE FUNCTION update_post_likes_count();

-- Trigger function to update comments_count on community_posts
CREATE OR REPLACE FUNCTION update_post_comments_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE community_posts SET comments_count = GREATEST(0, comments_count - 1) WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_community_comments_insert ON community_comments;
CREATE TRIGGER trg_community_comments_insert
  AFTER INSERT ON community_comments
  FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();

DROP TRIGGER IF EXISTS trg_community_comments_delete ON community_comments;
CREATE TRIGGER trg_community_comments_delete
  AFTER DELETE ON community_comments
  FOR EACH ROW EXECUTE FUNCTION update_post_comments_count();