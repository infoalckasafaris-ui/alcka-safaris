-- Home page content CMS
--
-- Why: the Home page (hero copy/buttons/image, the 4 animated stat counters,
-- the mission/intro section, the "Why Travel With Us" feature cards, and the
-- section headings for Tours/Destinations/Testimonials/final CTA) was
-- entirely hardcoded in src/pages/Home.tsx and src/data/site.ts. This
-- migration adds the additive schema needed to move that content into the
-- CMS, without touching any existing table, column, or row.
--
-- What this adds:
--   1. home_content - a singleton row (same pattern as settings) holding all
--      the free-text fields for the Home page's non-repeating sections.
--      Seeded with the exact copy already live on the site today, so
--      applying this migration changes nothing visually until an admin
--      edits it via the CMS.
--   2. home_stats - the 4 animated counters, as a reorderable/enable-able
--      list instead of a hardcoded array. Seeded with today's 4 values.
--   3. home_features - the 6 "Why Travel With Us" cards (icon/title/
--      description), shared by the Home page and the Why Choose Us page,
--      as a reorderable/enable-able list. Seeded with today's 6 cards.
--   4. Two nullable columns on the existing settings table
--      (newsletter_blurb, footer_description) for the two Footer
--      paragraphs that were hardcoded.
--   5. A new site-content storage bucket (mirrors the existing tour-images/
--      gallery/blog-images/destination-images buckets exactly) for the
--      hero image and other Home-page photos moving into the CMS.
--
-- Safety: purely additive (CREATE TABLE IF NOT EXISTS, ALTER TABLE ADD
-- COLUMN IF NOT EXISTS, INSERT ... ON CONFLICT (id) DO NOTHING seeded
-- against fixed, well-known row ids). No existing table, column, row, or
-- policy is altered or dropped. Safe to run more than once.

-- ============ HOME_CONTENT (singleton) ============

CREATE TABLE IF NOT EXISTS home_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  hero_eyebrow text,
  hero_heading_line1 text,
  hero_heading_line2 text,
  hero_description text,
  hero_primary_button_text text,
  hero_primary_button_link text,
  hero_secondary_button_text text,
  hero_secondary_button_link text,
  hero_image_url text,
  hero_image_alt text,

  mission_eyebrow text,
  mission_heading text,
  mission_description text,
  mission_link_text text,
  mission_image_1_url text,
  mission_image_1_alt text,
  mission_image_2_url text,
  mission_image_2_alt text,
  mission_badge_value text,
  mission_badge_label text,

  features_eyebrow text,
  features_title text,
  features_description text,
  features_cta_text text,

  tours_eyebrow text,
  tours_title text,
  tours_description text,
  tours_cta_text text,

  destinations_eyebrow text,
  destinations_title text,
  destinations_description text,

  testimonials_eyebrow text,
  testimonials_title text,
  testimonials_description text,
  testimonials_bg_image_url text,

  cta_heading text,
  cta_description text,
  cta_bg_image_url text,
  cta_primary_button_text text,
  cta_primary_button_link text,
  cta_secondary_button_text text,
  cta_secondary_button_link text,

  updated_at timestamptz DEFAULT now()
);

ALTER TABLE home_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_home_content" ON home_content;
CREATE POLICY "public_read_home_content" ON home_content FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_home_content" ON home_content;
CREATE POLICY "admin_update_home_content" ON home_content FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Seed the singleton row against a fixed, well-known id so re-running this
-- migration is a no-op (ON CONFLICT DO NOTHING) instead of relying on an
-- EXISTS subquery.
INSERT INTO home_content (
  id,
  hero_eyebrow, hero_heading_line1, hero_heading_line2, hero_description,
  hero_primary_button_text, hero_primary_button_link,
  hero_secondary_button_text, hero_secondary_button_link,
  hero_image_alt,
  mission_eyebrow, mission_heading, mission_description, mission_link_text,
  mission_image_1_alt, mission_image_2_alt,
  mission_badge_value, mission_badge_label,
  features_eyebrow, features_title, features_description, features_cta_text,
  tours_eyebrow, tours_title, tours_description, tours_cta_text,
  destinations_eyebrow, destinations_title, destinations_description,
  testimonials_eyebrow, testimonials_title, testimonials_description,
  cta_heading, cta_description,
  cta_primary_button_text, cta_primary_button_link,
  cta_secondary_button_text, cta_secondary_button_link
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Explore the Wild. Discover Yourself.', 'Unforgettable Journeys', 'Lifetime Memories',
  'Experience the beauty of Africa with Alcka Safaris. Where every journey is crafted with passion and care.',
  'Explore Tours', '/tours',
  'Learn More', '/about',
  'Elephant walking through the savanna at sunset beside an acacia tree',
  'Our Mission', 'Connecting travelers with the true beauty of Rwanda',
  'Alcka Safaris creates unforgettable journeys through the Land of a Thousand Hills. We connect travelers with breathtaking landscapes, incredible wildlife, vibrant culture, and genuine Rwandan hospitality, while championing sustainable tourism that gives back to communities and conservation.',
  'Learn more about us',
  'Sunset over Lake Kivu', 'Giraffes in the Akagera savanna',
  '10+', 'Years of journeys',
  'Why Travel With Us', 'Every detail crafted for an extraordinary journey',
  'From expert local guides to luxury transport and 24/7 support, we handle every detail so you can simply experience Rwanda.',
  'Discover more reasons to choose us',
  'Tour Packages', 'Signature journeys through Rwanda',
  'Handcrafted itineraries from gorilla trekking to luxury highlights, each one fully customizable to you.',
  'View all tours',
  'Destinations', 'Where will Rwanda take you?',
  'From misty volcanoes to savanna plains, ancient rainforest to Great Lakes, Rwanda packs extraordinary diversity into one small country.',
  'Traveler Stories', 'Loved by travelers worldwide',
  'Real words from guests who have explored Rwanda with us.',
  'Your Rwandan adventure begins here',
  'Tell us your dream trip and our team will craft a personalized itinerary, no obligation, just inspiration.',
  'Book Your Adventure', '/booking',
  'Talk to Us', '/contact'
)
ON CONFLICT (id) DO NOTHING;

-- ============ HOME_STATS (list) ============

CREATE TABLE IF NOT EXISTS home_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  value numeric NOT NULL,
  suffix text NOT NULL DEFAULT '',
  label text NOT NULL,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE home_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_home_stats" ON home_stats;
CREATE POLICY "public_read_active_home_stats" ON home_stats FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_home_stats" ON home_stats;
CREATE POLICY "admin_insert_home_stats" ON home_stats FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_home_stats" ON home_stats;
CREATE POLICY "admin_update_home_stats" ON home_stats FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_home_stats" ON home_stats;
CREATE POLICY "admin_delete_home_stats" ON home_stats FOR DELETE
  TO authenticated USING (public.is_admin());

INSERT INTO home_stats (id, value, suffix, label, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000101', 10, '+', 'Years Experience', 0),
  ('00000000-0000-0000-0000-000000000102', 5000, '+', 'Happy Travelers', 1),
  ('00000000-0000-0000-0000-000000000103', 98, '%', 'Customer Satisfaction', 2),
  ('00000000-0000-0000-0000-000000000104', 150, '+', 'Custom Tours', 3)
ON CONFLICT (id) DO NOTHING;

-- ============ HOME_FEATURES (list) ============

CREATE TABLE IF NOT EXISTS home_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'Compass',
  title text NOT NULL,
  description text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE home_features ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_home_features" ON home_features;
CREATE POLICY "public_read_active_home_features" ON home_features FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_home_features" ON home_features;
CREATE POLICY "admin_insert_home_features" ON home_features FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_home_features" ON home_features;
CREATE POLICY "admin_update_home_features" ON home_features FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_home_features" ON home_features;
CREATE POLICY "admin_delete_home_features" ON home_features FOR DELETE
  TO authenticated USING (public.is_admin());

INSERT INTO home_features (id, icon, title, description, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000201', 'Compass', 'Expert Local Guides', 'Our Rwandan guides know every trail, village, and viewpoint. Their deep local knowledge turns a good trip into an unforgettable one.', 0),
  ('00000000-0000-0000-0000-000000000202', 'Route', 'Personalized Itineraries', 'No two journeys are the same. We tailor every detail, pace, activities, accommodations, to your interests and travel style.', 1),
  ('00000000-0000-0000-0000-000000000203', 'Car', 'Luxury Transportation', 'Travel in comfort in our fleet of modern 4x4 safari vehicles with air conditioning, charging ports, and panoramic windows.', 2),
  ('00000000-0000-0000-0000-000000000204', 'Clock', '24/7 Customer Support', 'From your first inquiry to your final farewell, our team is available around the clock to ensure everything runs smoothly.', 3),
  ('00000000-0000-0000-0000-000000000205', 'ShieldCheck', 'Safe & Secure Travel', 'Your safety is our highest priority. We operate to the strictest standards in one of Africa''s safest countries.', 4),
  ('00000000-0000-0000-0000-000000000206', 'Leaf', 'Eco-Friendly Tourism', 'We partner with conservation initiatives and local communities so your visit supports the people and wildlife of Rwanda.', 5)
ON CONFLICT (id) DO NOTHING;

-- ============ SETTINGS: two footer strings ============

ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS newsletter_blurb text,
  ADD COLUMN IF NOT EXISTS footer_description text;

UPDATE settings SET
  newsletter_blurb = COALESCE(newsletter_blurb, 'Get travel inspiration and exclusive offers from Rwanda delivered to your inbox.'),
  footer_description = COALESCE(footer_description, 'Discover the Land of a Thousand Hills. We craft luxury journeys through Rwanda''s breathtaking landscapes, wildlife, and culture with a commitment to sustainable tourism.')
WHERE newsletter_blurb IS NULL OR footer_description IS NULL;

-- ============ STORAGE: site-content bucket ============

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('site-content', 'site-content', true, 8388608, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "public_read_site_content_bucket" ON storage.objects;
CREATE POLICY "public_read_site_content_bucket" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'site-content');

DROP POLICY IF EXISTS "admin_insert_site_content_bucket" ON storage.objects;
CREATE POLICY "admin_insert_site_content_bucket" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'site-content' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_site_content_bucket" ON storage.objects;
CREATE POLICY "admin_update_site_content_bucket" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'site-content' AND public.is_admin())
  WITH CHECK (bucket_id = 'site-content' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_site_content_bucket" ON storage.objects;
CREATE POLICY "admin_delete_site_content_bucket" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'site-content' AND public.is_admin());
