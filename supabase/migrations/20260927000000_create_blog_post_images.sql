/*
# Add a gallery of additional images per blog post (up to 20)

## Why
Admin currently can only set one cover image per post. Client wants to
attach more photos to an article (up to 20), following the exact same
child-table pattern already used for tour_images/destination_images.

## Design
- One row per image, FK to blog_posts with ON DELETE CASCADE (matches
  tour_images/destination_images).
- The 20-image cap is enforced at the application layer (same approach as
  every other list-CMS table in this project - no DB trigger needed).
- Public read is scoped to images whose parent post is_published = true,
  mirroring public_read_tour_images. An additional admin-all-rows policy
  lets an admin see a draft post's images while editing it (same fix
  already applied to blog_posts itself and team_members).
*/

CREATE TABLE IF NOT EXISTS blog_post_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_post_id uuid NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE blog_post_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_blog_post_images" ON blog_post_images FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM blog_posts WHERE blog_posts.id = blog_post_images.blog_post_id AND blog_posts.is_published = true)
  );

CREATE POLICY "admin_read_all_blog_post_images" ON blog_post_images FOR SELECT
  TO authenticated USING (public.is_admin());

CREATE POLICY "admin_insert_blog_post_images" ON blog_post_images FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_blog_post_images" ON blog_post_images FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_blog_post_images" ON blog_post_images FOR DELETE
  TO authenticated USING (public.is_admin());
