/*
# Destinations: move from static data to the database

## Problem
Every other content type (tours, gallery, testimonials, faqs, blog_posts) is
database-backed with admin CRUD. Destinations (src/data/destinations.ts) were
the one remaining exception — an admin could not add, edit, or deactivate a
destination without a code deploy. This migration makes destinations a real
database resource, following the same conventions already established by
`tours`/`tour_images`.

## Design
- `destinations`: one row per place, mirroring the shape of the existing
  `Destination` TS type (src/data/destinations.ts) field for field.
  - `tips` is a native `text[]`, matching the existing `tours.highlights` /
    `tours.includes` precedent for simple string lists.
  - `attractions` ({title, detail}[]) and `weather`
    ({season, months, temp, detail}[]) are `jsonb` — they're arrays of small
    structured objects, not simple strings, so flattening them into
    delimited text would lose structure for no reason. `tours.available_dates
    jsonb` already establishes jsonb as an accepted pattern in this schema.
  - `featured_tour_id` is a real FK into `tours`, replacing the static data's
    loose `featuredTour: <tour slug string>` reference — an actual foreign
    key can't silently point at a tour that no longer exists.
  - `is_active` / `sort_order` / `created_at` / `updated_at` mirror the exact
    columns and purpose already used on `tours` and `faqs`.
- `destination_images`: a child table for the gallery array, structurally
  identical to the existing `tour_images` table (same columns, same public/
  admin RLS split), so the admin UI and upload flow can reuse that pattern
  directly instead of inventing a new one.

## Seed data
The INSERT below is the *exact* existing content from
src/data/destinations.ts — the same 7 destinations, same copy, same slugs,
same image references (via the same Pexels URLs already used in
src/data/images.ts) — nothing invented or reworded. This is a migration of
existing content, not new content.
*/

CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  region text NOT NULL DEFAULT '',
  short text NOT NULL DEFAULT '',
  history text NOT NULL DEFAULT '',
  attractions jsonb NOT NULL DEFAULT '[]',
  weather jsonb NOT NULL DEFAULT '[]',
  tips text[] NOT NULL DEFAULT '{}',
  best_time text NOT NULL DEFAULT '',
  featured_tour_id uuid REFERENCES tours(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS destination_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

DROP TRIGGER IF EXISTS set_destinations_updated ON destinations;
CREATE TRIGGER set_destinations_updated BEFORE UPDATE ON destinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ RLS ============
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE destination_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_destinations" ON destinations;
CREATE POLICY "public_read_active_destinations" ON destinations FOR SELECT
  TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "admin_read_destinations" ON destinations;
CREATE POLICY "admin_read_destinations" ON destinations FOR SELECT
  TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "admin_insert_destinations" ON destinations;
CREATE POLICY "admin_insert_destinations" ON destinations FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_destinations" ON destinations;
CREATE POLICY "admin_update_destinations" ON destinations FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_destinations" ON destinations;
CREATE POLICY "admin_delete_destinations" ON destinations FOR DELETE
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "public_read_destination_images" ON destination_images;
CREATE POLICY "public_read_destination_images" ON destination_images FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM destinations WHERE destinations.id = destination_images.destination_id AND destinations.is_active = true)
  );
DROP POLICY IF EXISTS "admin_insert_destination_images" ON destination_images;
CREATE POLICY "admin_insert_destination_images" ON destination_images FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_destination_images" ON destination_images;
CREATE POLICY "admin_update_destination_images" ON destination_images FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_destination_images" ON destination_images;
CREATE POLICY "admin_delete_destination_images" ON destination_images FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_destinations_active ON destinations(is_active);
CREATE INDEX IF NOT EXISTS idx_destinations_sort ON destinations(sort_order);
CREATE INDEX IF NOT EXISTS idx_destination_images_dest ON destination_images(destination_id);

-- ============ SEED: exact existing content from src/data/destinations.ts ============

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'kigali', 'Kigali', 'Central Rwanda',
  'Rwanda''s vibrant, spotlessly clean capital — a hub of culture, art, and modern African energy.',
  'Founded in 1907 under German colonial rule and later developed by the Belgians, Kigali became the capital of Rwanda at independence in 1962. Today it is one of Africa''s safest and cleanest cities, celebrated for its green streets, efficient governance, and remarkable recovery into a symbol of unity and progress after the 1994 genocide. The Kigali Genocide Memorial now stands as a place of remembrance and education for visitors from around the world.',
  '[
    {"title": "Kigali Genocide Memorial", "detail": "A moving tribute and educational center in Gisozi honoring victims of the 1994 genocide."},
    {"title": "Inema Arts Center", "detail": "A vibrant gallery showcasing contemporary Rwandan painting, sculpture, and dance."},
    {"title": "Kimironko Market", "detail": "The city''s largest market — a kaleidoscope of textiles, crafts, and fresh produce."},
    {"title": "Niyo Art Gallery", "detail": "A community-driven gallery supporting local artists and children''s education."},
    {"title": "Mt. Kigali", "detail": "A short hike rewarding you with panoramic views over the city and surrounding hills."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "16–27°C", "detail": "Sunny skies, ideal for walking tours."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "15–25°C", "detail": "Brief afternoon showers, lush greenery."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "15–24°C", "detail": "Heavier rainfall, fewer crowds."}
  ]'::jsonb,
  ARRAY['Carry small Rwandan francs for market purchases.','Plastic bags are banned in Rwanda — use reusable totes.','Tipping is appreciated but not mandatory; 10% is generous.','Most galleries close on Sundays — plan accordingly.'],
  'Year-round. June to September offers the driest, sunniest days for city walks.',
  (SELECT id FROM tours WHERE slug = 'kigali-city-discovery'),
  1
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'volcanoes-national-park', 'Volcanoes National Park', 'Northern Rwanda',
  'The misty bamboo forests sheltering the world''s last mountain gorillas, beneath five Virunga volcanoes.',
  'Gazetted in 1925 as Africa''s first national park, Volcanoes National Park was created to protect the mountain gorillas studied by legendary primatologist Dian Fossey. Her Karisoke Research Center, established in 1967, helped reverse the gorillas'' decline. Today the park protects roughly half of the world''s 1,000+ mountain gorillas across 160 sq km of bamboo and montane forest on the slopes of five volcanic peaks.',
  '[
    {"title": "Mountain Gorilla Trekking", "detail": "The park''s signature experience — observe a habituated gorilla family for one hour."},
    {"title": "Golden Monkey Tracking", "detail": "Track the rare, playful golden monkeys through the bamboo zone."},
    {"title": "Dian Fossey Tomb & Karisoke", "detail": "A moving hike to the researcher''s grave and former research camp."},
    {"title": "Mount Bisoke Hike", "detail": "A steep day hike to a crater lake with breathtaking views."},
    {"title": "Iby''iwacu Cultural Village", "detail": "Experience traditional Rwandan dance, drumming, and heritage."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "9–20°C", "detail": "Best trekking conditions, clearer trails."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "9–18°C", "detail": "Muddy trails, misty atmosphere."},
    {"season": "Dry Window", "months": "Dec–Feb", "temp": "10–21°C", "detail": "Good visibility, second dry season."}
  ]'::jsonb,
  ARRAY['Gorilla permits are limited — book 3–6 months in advance.','Wear sturdy waterproof hiking boots and gardening gloves.','Trekking difficulty varies; some families are reached in 1 hour, others in 6.','Porters can be hired at the trailhead to carry your gear.'],
  'June to September and December to February for drier trekking trails.',
  (SELECT id FROM tours WHERE slug = 'gorilla-trekking-experience'),
  2
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'akagera-national-park', 'Akagera National Park', 'Eastern Rwanda',
  'Rwanda''s largest park — classic savanna safari country where the Big Five roam beside lakes and wetlands.',
  'Established in 1934 to protect the savanna and wetland ecosystems of the Akagera River, the park once spanned over 2,500 sq km. Decades of conflict and poaching devastated wildlife populations, but since 2010 a partnership between the Rwanda Development Board and African Parks has restored it dramatically. Lions were reintroduced in 2015 and black rhinos in 2017, returning the Big Five to Rwanda.',
  '[
    {"title": "Game Drives", "detail": "Morning and evening drives to spot lions, elephants, giraffes, zebras, and antelopes."},
    {"title": "Lake Ihema Boat Safari", "detail": "Glide past hippos, crocodiles, and one of Africa''s largest waterbird populations."},
    {"title": "The Big Five", "detail": "Lions, leopards, elephants, buffalo, and rhinos all call Akagera home."},
    {"title": "Mutumba Hills", "detail": "Scenic highlands with sweeping views over the lakes and plains."},
    {"title": "Night Drives", "detail": "Optional nocturnal safaris to find bushbabies, leopards, and other night life."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "18–30°C", "detail": "Best game viewing, sparse vegetation."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "17–28°C", "detail": "Lush landscape, fewer visitors."},
    {"season": "Long Rains", "months": "Mar–May", "temp": "17–27°C", "detail": "Some roads impassable; vibrant scenery."}
  ]'::jsonb,
  ARRAY['A 4x4 is essential, especially in the wet season.','Bring binoculars — Akagera has over 480 bird species.','Start game drives at dawn for the best wildlife sightings.','Pack sun protection and plenty of water for long drives.'],
  'June to September for dry-season game viewing when animals gather at water sources.',
  (SELECT id FROM tours WHERE slug = 'akagera-wildlife-safari'),
  3
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'nyungwe-national-park', 'Nyungwe National Park', 'Southwestern Rwanda',
  'One of Africa''s oldest montane rainforests — a biodiversity hotspot of primates, birds, and canopy walks.',
  'Nyungwe Forest survived the last Ice Age, making it one of the oldest and most biologically rich forests on the continent. It was gazetted as a forest reserve in 1933 and upgraded to a national park in 2005. Spanning over 1,000 sq km, it protects 13 primate species, 85 mammal species, and more than 300 bird species, including many found nowhere else on Earth.',
  '[
    {"title": "Canopy Walkway", "detail": "A 200-metre suspended bridge 50 metres above the forest floor."},
    {"title": "Chimpanzee Tracking", "detail": "Track habituated chimp communities at dawn in Cyamudongo."},
    {"title": "Colobus Monkey Trek", "detail": "See large troops of striking black-and-white colobus monkeys."},
    {"title": "Nyungwe Top Canopy Trail", "detail": "A network of trails through ancient trees and waterfalls."},
    {"title": "Kamiranzovu Swamp", "detail": "Birdwatching hotspot for rare Albertine Rift endemics."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "11–23°C", "detail": "Best for hiking and chimp tracking."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "11–21°C", "detail": "Misty, atmospheric, fewer hikers."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "10–20°C", "detail": "Heavy rain, trails can be slippery."}
  ]'::jsonb,
  ARRAY['Wear long trousers and gaiters to protect against stinging nettles.','Chimp tracking starts early — be ready before sunrise.','The canopy walk is not for those afraid of heights.','Bring rain gear even in the dry season — the forest is wet year-round.'],
  'June to September for drier trails; chimpanzee tracking is best in the dry season.',
  (SELECT id FROM tours WHERE slug = 'nyungwe-forest-adventure'),
  4
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'lake-kivu', 'Lake Kivu', 'Western Rwanda',
  'A shimmering Great Lake ringed by terraced hills — perfect for sunsets, swims, and island hopping.',
  'Lake Kivu is one of Africa''s Great Lakes, formed over millions of years by volcanic activity along the Albertine Rift. Spanning 2,700 sq km along Rwanda''s western border, it is one of only three known lakes in the world that contain dissolved gases in its depths. The lakeside towns of Rubavu (Gisenyi), Karongi (Kibuye), and Rusizi (Cyangugu) have long been favorite retreats for Rwandans and visitors seeking tranquility by the water.',
  '[
    {"title": "Boat Cruises", "detail": "Cruise to Napoleone, Amahoro, and other islands rich in wildlife."},
    {"title": "Rubavu Beach", "detail": "Sandy shores perfect for swimming in the lake''s warm volcanic waters."},
    {"title": "Napoleone Island", "detail": "Home to a colony of fruit bats and a short forest hike."},
    {"title": "Kayaking & Paddleboarding", "detail": "Paddle the calm, gas-free surface along the scenic shoreline."},
    {"title": "Coffee Trail", "detail": "Visit lakeside cooperatives tasting Rwanda''s acclaimed Arabica coffee."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "17–28°C", "detail": "Ideal for beach days and boating."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "16–26°C", "detail": "Brief showers, lush green hills."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "16–25°C", "detail": "Dramatic skies, fewer tourists."}
  ]'::jsonb,
  ARRAY['The lake is safe for swimming — the dissolved gases stay deep below.','Sunset cruises are the highlight — book in advance.','The Congo Nile Trail offers stunning lakeside cycling if you have time.','Bring sunscreen — the equatorial sun is strong on the water.'],
  'June to September for dry, sunny beach days and clear sunsets.',
  (SELECT id FROM tours WHERE slug = 'lake-kivu-escape'),
  5
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'musanze', 'Musanze', 'Northern Rwanda',
  'The gateway town to Volcanoes National Park, nestled among Rwanda''s most dramatic volcanic scenery.',
  'Formerly known as Ruhengeri, Musanze is the largest town in northern Rwanda and the gateway to Volcanoes National Park. Set among the dramatic peaks of the Virunga range, it has grown from a quiet agricultural hub into the heart of Rwanda''s gorilla tourism economy. The surrounding hills are some of the most densely farmed in Africa, famous for their pyramid-shaped potato terraces.',
  '[
    {"title": "Volcanoes National Park HQ", "detail": "The starting point for all gorilla and golden monkey treks."},
    {"title": "Musanze Cave", "detail": "A 2 km lava tube cave formed by ancient volcanic eruptions."},
    {"title": "Iby''iwacu Cultural Village", "detail": "A living museum of traditional Rwandan life, dance, and medicine."},
    {"title": "Buhanga Eco-Park", "detail": "A sacred forest where Rwandan kings were once crowned."},
    {"title": "Twin Lakes (Bulera & Ruhondo)", "detail": "Serene crater lakes with stunning volcano reflections."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "10–22°C", "detail": "Cool, clear trekking weather."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "9–20°C", "detail": "Misty volcanoes, green hills."},
    {"season": "Dry Window", "months": "Dec–Feb", "temp": "10–23°C", "detail": "Good visibility for volcano views."}
  ]'::jsonb,
  ARRAY['Most gorilla treks depart from Kinigi, just outside Musanze.','The town gets chilly at night — pack a warm layer.','Visit the cultural village the afternoon before your trek.','Twin Lakes make a great half-day excursion after trekking.'],
  'June to September and December to February for dry trekking conditions.',
  (SELECT id FROM tours WHERE slug = 'gorilla-trekking-experience'),
  6
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO destinations (slug, name, region, short, history, attractions, weather, tips, best_time, featured_tour_id, sort_order)
VALUES (
  'huye', 'Huye', 'Southern Rwanda',
  'A historic university town and the heart of Rwanda''s coffee heritage on the road to Nyungwe.',
  'Formerly known as Butare, Huye is Rwanda''s second-largest city and home to the National University of Rwanda, founded in 1963. It was long considered the intellectual capital of the country. The nearby National Museum of Rwanda, opened in 1989, houses one of the finest collections of African ethnographic artifacts. The surrounding hills produce some of Rwanda''s finest specialty coffee, exported and celebrated worldwide.',
  '[
    {"title": "Ethnographic Museum", "detail": "One of Africa''s best ethnographic collections of Rwandan heritage."},
    {"title": "Huye Mountain Coffee", "detail": "Tour a coffee washing station and taste award-winning beans."},
    {"title": "National University", "detail": "Rwanda''s largest campus and a hub of academic life."},
    {"title": "Murambi Genocide Memorial", "detail": "A sobering preserved memorial near Huye."},
    {"title": "Nyunge Forest Access", "detail": "Huye is a common stop on the drive to Nyungwe National Park."}
  ]'::jsonb,
  '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "13–25°C", "detail": "Pleasant for walking and coffee tours."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "12–24°C", "detail": "Green hills, occasional showers."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "12–23°C", "detail": "Lush countryside, coffee harvest season."}
  ]'::jsonb,
  ARRAY['The Ethnographic Museum is a must-stop on the Kigali–Nyungwe route.','Book a coffee tour in advance at Huye Mountain Coffee.','The university area has good budget restaurants.','Plan 1–2 hours here as part of a longer southern circuit.'],
  'Year-round; combine with a Nyungwe trip in the June–September dry season.',
  (SELECT id FROM tours WHERE slug = 'nyungwe-forest-adventure'),
  7
)
ON CONFLICT (slug) DO NOTHING;

-- ============ SEED: destination gallery images ============
-- Exact same Pexels URLs as src/data/images.ts / the original
-- destinations.ts gallery arrays — nothing invented. The gallery's first
-- image (sort_order 0) doubles as the hero/cover image, exactly mirroring
-- how tours derive their cover from tour_images (see mapTour() in
-- src/lib/hooks.ts) rather than a separate hero_image column.

INSERT INTO destination_images (destination_id, image_url, alt_text, sort_order)
SELECT d.id, img.url, d.name || ' gallery image ' || (img.ord + 1), img.ord
FROM destinations d
JOIN (VALUES
  ('kigali', 'https://images.pexels.com/photos/36653830/pexels-photo-36653830.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('kigali', 'https://images.pexels.com/photos/31466702/pexels-photo-31466702.jpeg?auto=compress&cs=tinysrgb&w=1600', 1),
  ('kigali', 'https://images.pexels.com/photos/31464449/pexels-photo-31464449.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('kigali', 'https://images.pexels.com/photos/31466706/pexels-photo-31466706.jpeg?auto=compress&cs=tinysrgb&w=1600', 3),

  ('volcanoes-national-park', 'https://images.pexels.com/photos/34644462/pexels-photo-34644462.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('volcanoes-national-park', 'https://images.pexels.com/photos/34303083/pexels-photo-34303083.jpeg?auto=compress&cs=tinysrgb&w=1920', 1),
  ('volcanoes-national-park', 'https://images.pexels.com/photos/13129168/pexels-photo-13129168.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('volcanoes-national-park', 'https://images.pexels.com/photos/38294692/pexels-photo-38294692.jpeg?auto=compress&cs=tinysrgb&w=1600', 3),

  ('akagera-national-park', 'https://images.pexels.com/photos/33252575/pexels-photo-33252575.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('akagera-national-park', 'https://images.pexels.com/photos/19281386/pexels-photo-19281386.jpeg?auto=compress&cs=tinysrgb&w=1600', 1),
  ('akagera-national-park', 'https://images.pexels.com/photos/38312443/pexels-photo-38312443.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('akagera-national-park', 'https://images.pexels.com/photos/14183329/pexels-photo-14183329.jpeg?auto=compress&cs=tinysrgb&w=1600', 3),

  ('nyungwe-national-park', 'https://images.pexels.com/photos/1045852/pexels-photo-1045852.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('nyungwe-national-park', 'https://images.pexels.com/photos/34435212/pexels-photo-34435212.jpeg?auto=compress&cs=tinysrgb&w=1600', 1),
  ('nyungwe-national-park', 'https://images.pexels.com/photos/5383883/pexels-photo-5383883.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('nyungwe-national-park', 'https://images.pexels.com/photos/3295218/pexels-photo-3295218.jpeg?auto=compress&cs=tinysrgb&w=1600', 3),

  ('lake-kivu', 'https://images.pexels.com/photos/30164277/pexels-photo-30164277.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('lake-kivu', 'https://images.pexels.com/photos/33714266/pexels-photo-33714266.jpeg?auto=compress&cs=tinysrgb&w=1600', 1),
  ('lake-kivu', 'https://images.pexels.com/photos/18856889/pexels-photo-18856889.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('lake-kivu', 'https://images.pexels.com/photos/4858575/pexels-photo-4858575.jpeg?auto=compress&cs=tinysrgb&w=1600', 3),

  ('musanze', 'https://images.pexels.com/photos/13129168/pexels-photo-13129168.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('musanze', 'https://images.pexels.com/photos/7202608/pexels-photo-7202608.jpeg?auto=compress&cs=tinysrgb&w=1920', 1),
  ('musanze', 'https://images.pexels.com/photos/34644462/pexels-photo-34644462.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('musanze', 'https://images.pexels.com/photos/34303083/pexels-photo-34303083.jpeg?auto=compress&cs=tinysrgb&w=1920', 3),

  ('huye', 'https://images.pexels.com/photos/3295218/pexels-photo-3295218.jpeg?auto=compress&cs=tinysrgb&w=1600', 0),
  ('huye', 'https://images.pexels.com/photos/5383883/pexels-photo-5383883.jpeg?auto=compress&cs=tinysrgb&w=1600', 1),
  ('huye', 'https://images.pexels.com/photos/31464449/pexels-photo-31464449.jpeg?auto=compress&cs=tinysrgb&w=1600', 2),
  ('huye', 'https://images.pexels.com/photos/1045852/pexels-photo-1045852.jpeg?auto=compress&cs=tinysrgb&w=1600', 3)
) AS img(slug, url, ord) ON img.slug = d.slug
ON CONFLICT DO NOTHING;
