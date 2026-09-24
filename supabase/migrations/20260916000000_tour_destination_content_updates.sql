-- Tour and destination content updates: rename Kigali tour, add Fazenda
-- Tour, add Velo Bike Cycling Tour, add Twin Lakes destination.
--
-- Why: business content update, not a schema change. No new table or
-- column is needed - the existing tours/destinations tables already have
-- every field this content uses (title, tagline, description, highlights,
-- includes, best_for, seo_title, seo_description for tours; name, region,
-- short, history, attractions, tips, best_time, seo_title, seo_description
-- for destinations).
--
-- What this does:
--   1. Renames the existing "Kigali City Discovery" tour to "Kigali City
--      Tour" (slug and all visible text), keeping its id and every existing
--      reference intact (the Kigali destination's featured_tour_id points
--      to this row by id, not slug, so the rename does not break it).
--   2. Adds "Fazenda Tour" as a new tour - an adventure-park experience at
--      Fazenda Sengha near Kigali. Copy paraphrases Fazenda's own publicly
--      listed activities and package names, phrased so no specific
--      activity is promised as automatically included - the exact
--      selection is confirmed at booking, matching how Fazenda itself
--      structures its offering.
--   3. Adds "Velo Bike Cycling Tour" as a new tour - a general, factual
--      description of a Kigali cycling experience. No exact route,
--      distance, duration, bike make, or supplier is stated, since none of
--      that has been confirmed - the copy is intentionally general and the
--      booking CTA is contact-based.
--   4. Adds "Twin Lakes" (Lake Burera and Lake Ruhondo) as a new
--      destination, in Northern Rwanda near the Virunga volcanic region.
--      No featured_tour_id is set, since no existing Alcka Safaris tour
--      packages this destination specifically - the destination page's
--      "Featured Tour" section already renders conditionally and simply
--      omits itself when this is null (no code change needed). Weather
--      data is intentionally left as the default empty array rather than
--      inventing specific temperature/month figures for this location.
--
-- No price is set or changed anywhere in this migration - the price_from
-- column is left at its existing default (unused by the UI since the
-- price-removal work).
--
-- Safety: the rename is a plain UPDATE keyed on the existing unique slug
-- (naturally idempotent - matches nothing on a second run once renamed).
-- The two new tours and the new destination are inserted against fixed,
-- well-known ids with ON CONFLICT (id) DO NOTHING, matching the pattern
-- used in every CMS migration so far this project. No existing tour,
-- destination, row, or policy is dropped or altered.

-- ============ RENAME: Kigali City Discovery -> Kigali City Tour ============

UPDATE tours SET
  slug = 'kigali-city-tour',
  title = 'Kigali City Tour',
  tagline = 'Uncover the culture, history, and energy of Rwanda''s vibrant, hilltop capital.',
  description = 'A full-day immersion in Kigali''s vibrant culture. Visit the moving Kigali Genocide Memorial, browse contemporary Rwandan art at Inema Arts Center, explore the bustling stalls of Kimironko Market, taste locally roasted coffee, and end with fine dining at a top Rwandan restaurant. Additional stops, from Kigali''s scenic hilltop viewpoints to the car-free Imbuga City Walk, can be added depending on your schedule and interests.',
  highlights = ARRAY[
    'Pay respects at the Kigali Genocide Memorial',
    'Discover contemporary Rwandan art at Inema Arts Center',
    'Shop for crafts and local produce at Kimironko Market',
    'Sample award-winning Rwandan coffee',
    'Optional stops at Kigali''s hilltop viewpoints or the car-free Imbuga City Walk'
  ],
  seo_title = 'Kigali City Tour | Alcka Safaris',
  seo_description = 'Explore Kigali''s culture and history with Alcka Safaris - the Genocide Memorial, Inema Arts Center, Kimironko Market, and more on a guided city tour.'
WHERE slug = 'kigali-city-discovery';

-- ============ NEW TOUR: Fazenda Tour ============

INSERT INTO tours (
  id, slug, title, tagline, description,
  duration_label, duration_days, difficulty, best_for,
  highlights, includes,
  featured, is_active,
  seo_title, seo_description
)
VALUES (
  '00000000-0000-0000-0000-000000000601',
  'fazenda-tour',
  'Fazenda Tour',
  'Adventure and fresh air in the hills above Kigali at Fazenda Sengha.',
  'Head to Fazenda Sengha, an outdoor adventure park set in the hills overlooking Kigali and the Nyabarongo valley, for a day of hands-on activities. Choose from a range of adventure experiences, from horseback riding and zip-lining to quad biking, archery, hiking and group activities, with your final activity selection confirmed with our team during booking. Family, group, and team-building formats are also available for those celebrating together.',
  'Full Day',
  1,
  'Moderate',
  'Adventure seekers, families and groups',
  ARRAY[
    'Horseback and guided trail riding through forest paths',
    'Zip-lining and quad biking adventures',
    'Archery, paintball and bungee trampoline activities',
    'Guided hiking with views over Kigali and the Nyabarongo valley',
    'Family, group and team-building formats available'
  ],
  ARRAY[
    'Access to Fazenda Sengha''s adventure park',
    'Choice of activities confirmed at booking',
    'On-site activity instructors',
    'Restaurant and dining option on site'
  ],
  false,
  true,
  'Fazenda Tour | Alcka Safaris',
  'Adventure activities near Kigali at Fazenda Sengha - horseback riding, zip-lining, quad biking, archery and more with Alcka Safaris.'
)
ON CONFLICT (id) DO NOTHING;

-- ============ NEW TOUR: Velo Bike Cycling Tour ============

INSERT INTO tours (
  id, slug, title, tagline, description,
  duration_label, duration_days, difficulty, best_for,
  highlights, includes,
  featured, is_active,
  seo_title, seo_description
)
VALUES (
  '00000000-0000-0000-0000-000000000602',
  'velo-bike-cycling-tour',
  'Velo Bike Cycling Tour',
  'Experience Kigali from the saddle - hills, neighborhoods, and city life by bicycle.',
  'See Kigali the way locals do: by bike. This cycling experience takes you through the city''s green hills, local neighborhoods, and lively streets, with stops near markets and cultural spots along the way, including sections of Kigali''s car-free zones where cycling is especially enjoyable. It is a refreshing, active alternative to sightseeing by vehicle. The exact route, pace, and timing are arranged with our team ahead of your ride.',
  'Half Day',
  1,
  'Moderate',
  'Cyclists and active explorers',
  ARRAY[
    'Cycle through Kigali''s green hills and neighborhoods',
    'Pass near local markets and cultural areas',
    'Enjoy Kigali''s cycling-friendly car-free zones',
    'A refreshing, active way to see the city'
  ],
  ARRAY[
    'Guided cycling experience',
    'Bicycle and helmet provided',
    'Route tailored to your group'
  ],
  false,
  true,
  'Velo Bike Cycling Tour | Alcka Safaris',
  'See Kigali by bicycle - hills, neighborhoods, markets and car-free streets on a guided cycling tour with Alcka Safaris.'
)
ON CONFLICT (id) DO NOTHING;

-- ============ NEW DESTINATION: Twin Lakes ============

INSERT INTO destinations (
  id, slug, name, region, short, history,
  attractions, tips, best_time,
  is_active, sort_order,
  seo_title, seo_description
)
VALUES (
  '00000000-0000-0000-0000-000000000701',
  'twin-lakes',
  'Twin Lakes',
  'Northern Rwanda',
  'Lake Burera and Lake Ruhondo, Rwanda''s scenic Twin Lakes, framed by terraced hills beneath the Virunga volcanoes.',
  'Known locally as Rwanda''s Twin Lakes, Lake Burera and Lake Ruhondo lie in Burera District in Northern Rwanda, near the Virunga volcanic mountain region and within reach of Musanze. The lakes are set among steeply terraced hills and small lakeside communities, with the nearby Rugezi Wetland internationally recognized as an important habitat for cranes and other waterbirds. Depending on local availability, a visit here can include boat trips, canoeing or kayaking, fishing with local fishermen, birdwatching, hiking to nearby viewpoints, or cycling through surrounding villages - activities that can be arranged as part of your itinerary rather than a fixed package.',
  '[
    {"title": "Lake Burera", "detail": "The larger of the two lakes, bordered by terraced hillsides and small fishing communities."},
    {"title": "Lake Ruhondo", "detail": "A calmer, more sheltered lake known for its still waters and mountain reflections."},
    {"title": "Rugezi Wetland", "detail": "An internationally recognized wetland habitat supporting cranes and other bird species."},
    {"title": "Virunga Mountain Views", "detail": "Lakeside viewpoints looking toward the volcanic peaks of the Virunga range."}
  ]'::jsonb,
  ARRAY[
    'Roads to the lakeside can be uneven - sturdy footwear is recommended',
    'Bring a light jacket, as highland evenings can be cool',
    'Ask permission before photographing local residents or fishing communities',
    'Activities such as boating, fishing and cycling depend on local availability - confirm options with our team when booking'
  ],
  'The dry seasons (June to September, and December to February) offer the clearest views across the lakes and surrounding hills.',
  true,
  8,
  'Twin Lakes - Lake Burera and Lake Ruhondo | Alcka Safaris',
  'Discover Rwanda''s Twin Lakes, Lake Burera and Lake Ruhondo, in Northern Rwanda near the Virunga mountains, with Alcka Safaris.'
)
ON CONFLICT (id) DO NOTHING;
