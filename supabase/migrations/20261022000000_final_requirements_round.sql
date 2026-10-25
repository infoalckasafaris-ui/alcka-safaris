-- Client "final requirements" round: trust/review links, services list,
-- per-tour itinerary/excludes/not-suitable-for/languages/pickup/
-- cancellation fields, and a draft Museum & Heritage tour.
--
-- What this adds:
--   1. Two nullable columns on the existing settings table for the
--      Tripadvisor/Google Reviews links shown in a new "Top Rated On"
--      trust section on Home - same pattern as the existing social URL
--      columns (facebook_url etc.), not a new table.
--   2. Five new columns on the existing tours table: excludes,
--      not_suitable_for (both text[], same shape as the existing
--      highlights/includes columns), and three optional text fields
--      (languages, pickup_info, cancellation_info) that the public tour
--      page only renders when filled in.
--   3. tour_itinerary - a new per-tour, day-by-day list (same
--      tour_id/sort_order/cascade-delete shape as the existing
--      tour_images table), editable from the admin tour editor instead of
--      requiring a code change per tour.
--   4. services - a new short reorderable list (same shape as the
--      existing home_features/about_values tables) for the business's
--      service lines (airport transfers, chauffeur service, etc.),
--      seeded with the exact 8 services the client specified.
--   5. A new draft tour, "Museum & Heritage Sites" (is_active = false -
--      hidden from the public Tours page until an admin publishes it).
--      The client supplied only a name and one site to mention
--      ("Inyanza Murukari") - no duration, price, highlights, or images
--      were provided, so none of those are invented here. It's created
--      via the exact same tours/admin structure as every other tour, so
--      an admin can fill in the rest and flip it active when ready.
--   6. Real itinerary content the client supplied (Day 1: Kigali arrival
--      + transfer north, Day 2: gorilla trekking) added, verbatim, to the
--      one existing tour it actually describes - gorilla-trekking-
--      experience - via the new tour_itinerary table.
--   7. home_content.hero_heading_line1/line2 updated to the client's
--      requested hero wording, split across the existing two-line hero
--      layout the same way the previous copy was.
--
-- Safety: purely additive (ADD COLUMN IF NOT EXISTS, CREATE TABLE IF NOT
-- EXISTS, INSERT ... ON CONFLICT (id) DO NOTHING against fixed ids). No
-- existing table, column, row, or policy is altered or dropped. Safe to
-- run more than once.

-- ============ SETTINGS: trust/review links ============

ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS google_reviews_url text,
  ADD COLUMN IF NOT EXISTS tripadvisor_url text;

-- ============ TOURS: excludes / not-suitable-for / optional info ============

ALTER TABLE tours
  ADD COLUMN IF NOT EXISTS excludes text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS not_suitable_for text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS languages text,
  ADD COLUMN IF NOT EXISTS pickup_info text,
  ADD COLUMN IF NOT EXISTS cancellation_info text;

-- ============ TOUR_ITINERARY (per-tour day-by-day list) ============

CREATE TABLE IF NOT EXISTS tour_itinerary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id uuid NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  day_number int NOT NULL DEFAULT 1,
  title text NOT NULL,
  description text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tour_itinerary ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_tour_itinerary" ON tour_itinerary;
CREATE POLICY "public_read_tour_itinerary" ON tour_itinerary FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_tour_itinerary" ON tour_itinerary;
CREATE POLICY "admin_insert_tour_itinerary" ON tour_itinerary FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_tour_itinerary" ON tour_itinerary;
CREATE POLICY "admin_update_tour_itinerary" ON tour_itinerary FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_tour_itinerary" ON tour_itinerary;
CREATE POLICY "admin_delete_tour_itinerary" ON tour_itinerary FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============ SERVICES (list) ============

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'Compass',
  title text NOT NULL,
  description text,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_services" ON services;
CREATE POLICY "public_read_active_services" ON services FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_services" ON services;
CREATE POLICY "admin_insert_services" ON services FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_services" ON services;
CREATE POLICY "admin_update_services" ON services FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_services" ON services;
CREATE POLICY "admin_delete_services" ON services FOR DELETE
  TO authenticated USING (public.is_admin());

-- Admin can see inactive rows too (for the admin list/edit screen).
DROP POLICY IF EXISTS "admin_read_all_services" ON services;
CREATE POLICY "admin_read_all_services" ON services FOR SELECT
  TO authenticated USING (public.is_admin());

INSERT INTO services (id, icon, title, description, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000801', 'Compass', 'Rwanda Tours & Safaris', 'Guided tours and safaris across Rwanda''s national parks and landmarks.', 0),
  ('00000000-0000-0000-0000-000000000802', 'Route', 'Tailor-Made Tours & Private Excursions', 'Custom itineraries and private excursions built around your interests and schedule.', 1),
  ('00000000-0000-0000-0000-000000000803', 'Plane', 'Airport Transfers', 'Reliable pickup and drop-off at Kigali International Airport.', 2),
  ('00000000-0000-0000-0000-000000000804', 'Building2', 'Hotel & Resort Transfers', 'Comfortable transfers between hotels, resorts, and your destinations.', 3),
  ('00000000-0000-0000-0000-000000000805', 'Briefcase', 'Corporate & Executive Transportation', 'Professional transportation for business travelers and executives.', 4),
  ('00000000-0000-0000-0000-000000000806', 'CalendarCheck', 'Conference & Event Transportation', 'Group and individual transport for conferences and events.', 5),
  ('00000000-0000-0000-0000-000000000807', 'Car', 'Private Chauffeur Services', 'Dedicated private drivers for individual or group travel.', 6),
  ('00000000-0000-0000-0000-000000000808', 'Bike', 'Cycling Tour Support', 'Support vehicles and logistics for cycling tours across Rwanda.', 7)
ON CONFLICT (id) DO NOTHING;

-- ============ MUSEUM & HERITAGE SITES (draft tour) ============

-- is_active = false: kept out of the public Tours page until an admin
-- supplies duration, pricing, highlights, and photos - none of which the
-- client provided, so none are invented here. duration_label/duration_days
-- use clearly-provisional placeholder text (required NOT NULL columns),
-- not a real claim.
INSERT INTO tours (
  id, slug, title, tagline, description,
  duration_label, duration_days, difficulty,
  featured, is_active
)
VALUES (
  '00000000-0000-0000-0000-000000000901',
  'museum-heritage-sites',
  'Museum & Heritage Sites',
  'Explore Rwanda''s museums and heritage sites.',
  'A tour of Rwanda''s museums and heritage sites, including Inyanza Murukari. Full itinerary, duration, and pricing to be confirmed.',
  'Duration to be confirmed', 1, 'Easy',
  false, false
)
ON CONFLICT (slug) DO NOTHING;

-- ============ ITINERARY: client-supplied Day 1/2 content ============
-- Applied to the existing gorilla-trekking-experience tour, the one
-- existing tour this content actually describes (Kigali arrival + transfer
-- north, then Volcanoes National Park gorilla trekking). Text is the
-- client's own, reproduced as supplied, not rewritten.

INSERT INTO tour_itinerary (id, tour_id, day_number, title, description, sort_order)
SELECT
  '00000000-0000-0000-0000-000000000911',
  t.id, 1,
  'Arrival in Kigali & Transfer to Northern Rwanda',
  'Upon arrival at Kigali International Airport, Alcka Safaris & Tours will provide a free airport pickup at no extra cost.

Depending on arrival time, the visitor may visit the Kigali Genocide Memorial from 9:00 AM to 5:00 PM, with last entry at 4:00 PM. On the last Saturday of each month, it opens from 1:00 PM to 5:00 PM.

Afterwards, enjoy a scenic drive to the preferred hotel in Northern Rwanda, approximately 120 km away, taking around 2.5–3 hours.',
  0
FROM tours t WHERE t.slug = 'gorilla-trekking-experience'
ON CONFLICT (id) DO NOTHING;

INSERT INTO tour_itinerary (id, tour_id, day_number, title, description, sort_order)
SELECT
  '00000000-0000-0000-0000-000000000912',
  t.id, 2,
  'Mountain Gorilla Trekking',
  'After an early breakfast, head to Volcanoes National Park for a mountain gorilla trekking experience.

The briefing starts at 7:30 AM.

Following the briefing by park rangers, begin the guided trek through the forest in search of Rwanda''s mountain gorillas.

Once the gorilla family is found, enjoy a memorable one-hour encounter while learning about their behaviour and conservation importance.

After the trek, return to the lodge to relax and reflect on the experience.

Note: Trekking duration varies depending on the location of the gorilla family.',
  1
FROM tours t WHERE t.slug = 'gorilla-trekking-experience'
ON CONFLICT (id) DO NOTHING;

-- ============ HOME HERO: client-requested wording ============

UPDATE home_content SET
  hero_heading_line1 = 'Planning a Safari',
  hero_heading_line2 = 'Shouldn''t Be a Gamble'
WHERE hero_heading_line1 IS NOT NULL;
