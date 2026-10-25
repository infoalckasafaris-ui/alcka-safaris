-- Admin-editable hero banners for the remaining marketing pages that still
-- had a hardcoded PageHero image (Blog, FAQ, Destinations, Booking,
-- Contact, Connect, Gallery). Home, About, Why Choose Us, and Tours already
-- have their own dedicated hero fields on their own content tables
-- (home_content, about_content, why_choose_us_content, tours_content) and
-- are NOT touched here.
--
-- Why one shared table instead of 7 near-identical singleton tables (the
-- why_choose_us_content/tours_content pattern): these 7 pages don't need
-- any other page-specific content, just a hero banner, so a single
-- slug-keyed table (same shape as legal_pages) with one admin screen is
-- far simpler than 7 near-duplicate tables, hooks, and admin pages for the
-- same 5 fields.
--
-- Safety: purely additive (CREATE TABLE IF NOT EXISTS, INSERT ... ON
-- CONFLICT (id) DO NOTHING seeded against fixed, well-known row ids). No
-- existing table, column, row, or policy is altered or dropped. Safe to
-- run more than once.

CREATE TABLE IF NOT EXISTS page_heroes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  hero_eyebrow text,
  hero_title text,
  hero_subtitle text,
  hero_image_url text,
  hero_image_alt text,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE page_heroes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_page_heroes" ON page_heroes;
CREATE POLICY "public_read_page_heroes" ON page_heroes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_page_heroes" ON page_heroes;
CREATE POLICY "admin_update_page_heroes" ON page_heroes FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Seeded with the exact text already hardcoded on each page today, so this
-- migration changes zero visible behavior on its own — every
-- hero_image_url is left NULL so each page keeps using its current static
-- fallback image until an admin uploads a replacement. Contact's title and
-- subtitle intentionally stay sourced from settings.contact_heading /
-- settings.contact_subtitle (already admin-editable there) — only its
-- eyebrow and image move into this table.
INSERT INTO page_heroes (id, slug, hero_eyebrow, hero_title, hero_subtitle, hero_image_alt)
VALUES
  ('00000000-0000-0000-0000-000000000701', 'blog', 'Blog', 'Stories from the Land of a Thousand Hills', 'Travel tips, conservation stories, and tales from the road — straight from the heart of Rwanda.', 'Sunlight through a Rwandan forest trail'),
  ('00000000-0000-0000-0000-000000000702', 'faq', 'FAQ', 'Questions, answered', 'Everything you need to know before traveling to Rwanda. Can''t find your answer? Reach out and we''ll be glad to help.', 'Sunlight through a Rwandan forest trail'),
  ('00000000-0000-0000-0000-000000000703', 'destinations', 'Destinations', 'Explore the Land of a Thousand Hills', 'From misty volcanoes and ancient rainforest to savanna plains and Great Lakes — discover the places that make Rwanda unforgettable.', 'Aerial view of Rwandan rainforest'),
  ('00000000-0000-0000-0000-000000000704', 'booking', 'Book Your Adventure', 'Start planning your Rwandan journey', 'Share a few details and our team will craft a personalized itinerary within 24 hours — no obligation, just inspiration.', 'Travelers in a safari jeep'),
  ('00000000-0000-0000-0000-000000000705', 'contact', 'Contact', NULL, NULL, 'Kigali cityscape by day'),
  ('00000000-0000-0000-0000-000000000706', 'connect', 'Travel better, explore more', NULL, 'Everything you need to start your Rwandan journey, one tap away.', 'Kigali cityscape by day'),
  ('00000000-0000-0000-0000-000000000707', 'gallery', 'Gallery', 'Rwanda in pictures', 'A glimpse of the landscapes, wildlife, and culture that await you.', 'Canopy walkway bridge in Nyungwe forest')
ON CONFLICT (id) DO NOTHING;
