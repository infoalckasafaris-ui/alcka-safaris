-- Tours page hero content: makes the Tours page hero (currently hardcoded
-- in src/pages/Tours.tsx) admin-editable, following the exact same
-- singleton-row pattern as why_choose_us_content
-- (20260907000000_full_site_cms.sql) — same column shape, same RLS policy
-- shape, same "public read / admin update" split. No new storage bucket:
-- the hero image reuses the existing site-content bucket, same as About,
-- Home, and Why Choose Us already do.
--
-- Safety: purely additive (CREATE TABLE IF NOT EXISTS, INSERT ... ON
-- CONFLICT (id) DO NOTHING seeded against a fixed, well-known row id). No
-- existing table, column, row, or policy is altered or dropped. Safe to run
-- more than once.

CREATE TABLE IF NOT EXISTS tours_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  hero_eyebrow text,
  hero_title text,
  hero_subtitle text,
  hero_image_url text,
  hero_image_alt text,

  seo_title text,
  seo_description text,

  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tours_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_tours_content" ON tours_content;
CREATE POLICY "public_read_tours_content" ON tours_content FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_tours_content" ON tours_content;
CREATE POLICY "admin_update_tours_content" ON tours_content FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Seeded with the exact text already hardcoded in Tours.tsx today, so this
-- migration changes zero visible behavior on its own — hero_image_url is
-- left NULL so the page keeps using its current static fallback image
-- until an admin uploads a replacement.
INSERT INTO tours_content (id, hero_eyebrow, hero_title, hero_subtitle, hero_image_alt)
VALUES (
  '00000000-0000-0000-0000-000000000601',
  'Tour Packages',
  'Find your perfect Rwandan journey',
  'Each itinerary is fully customizable — adjust the pace, upgrade your stay, or combine tours to build your dream trip.',
  'Giraffes crossing the Rwandan savanna'
)
ON CONFLICT (id) DO NOTHING;
