/*
# Add a Team section to the About page

## Why
Client wants a place to showcase team members (photo, role, and contact
details) on the About page, editable from Admin -> About, following the
exact same list-CMS pattern already used for about_values/home_stats/
home_features in this project (a plain admin-managed table with
sort_order + is_active, no new architecture).

Email/phone are included per the client's request ("roles and contacts")
- both optional, since not every team member profile needs public contact
details.
*/

CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  role text NOT NULL,
  bio text,
  photo_url text,
  photo_alt text,
  email text,
  phone text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_active_team_members" ON team_members FOR SELECT
  TO anon, authenticated USING (is_active = true);

CREATE POLICY "admin_insert_team_members" ON team_members FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "admin_update_team_members" ON team_members FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admin_delete_team_members" ON team_members FOR DELETE
  TO authenticated USING (public.is_admin());

-- Same admin-all-rows read gap fixed for blog_posts in
-- 20260924000100_add_blog_admin_read_all_policy.sql - add it here too so an
-- admin can see an inactive/draft team member row while editing it.
CREATE POLICY "admin_read_all_team_members" ON team_members FOR SELECT
  TO authenticated USING (public.is_admin());
