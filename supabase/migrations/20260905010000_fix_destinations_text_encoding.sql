/*
# Repair mojibake in destinations content

## Problem
The `short`, `history`, `attractions`, and `weather` text for all 7
destinations was corrupted when the original seed SQL was copied into the
Supabase SQL Editor through a path that re-encoded UTF-8 em-dashes (—),
degree signs (°), and apostrophes as mojibake (e.g. "â€"" instead of "—").
Confirmed live: `destinations.short` for 'kigali' currently reads
"...clean capital â€" a hub of culture..." instead of "...clean capital —
a hub of culture...". This is a content-quality bug, not a schema issue —
the correct text already exists verbatim in
20260901010000_create_destinations.sql, so this migration just re-applies
it as an UPDATE instead of the original INSERT.

## Scope
Only corrects the `short`, `history`, `attractions`, `weather`, and `tips`
columns for the 7 rows matched by slug. Does not touch `id`,
`featured_tour_id`, `sort_order`, `is_active`, images, or any row an admin
may have added/edited since — an UPDATE ... WHERE slug = '...' only ever
touches these specific pre-existing rows and does not affect any other data.
*/

UPDATE destinations SET
  short = 'Rwanda''s vibrant, spotlessly clean capital — a hub of culture, art, and modern African energy.',
  history = 'Founded in 1907 under German colonial rule and later developed by the Belgians, Kigali became the capital of Rwanda at independence in 1962. Today it is one of Africa''s safest and cleanest cities, celebrated for its green streets, efficient governance, and remarkable recovery into a symbol of unity and progress after the 1994 genocide. The Kigali Genocide Memorial now stands as a place of remembrance and education for visitors from around the world.',
  attractions = '[
    {"title": "Kigali Genocide Memorial", "detail": "A moving tribute and educational center in Gisozi honoring victims of the 1994 genocide."},
    {"title": "Inema Arts Center", "detail": "A vibrant gallery showcasing contemporary Rwandan painting, sculpture, and dance."},
    {"title": "Kimironko Market", "detail": "The city''s largest market — a kaleidoscope of textiles, crafts, and fresh produce."},
    {"title": "Niyo Art Gallery", "detail": "A community-driven gallery supporting local artists and children''s education."},
    {"title": "Mt. Kigali", "detail": "A short hike rewarding you with panoramic views over the city and surrounding hills."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "16–27°C", "detail": "Sunny skies, ideal for walking tours."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "15–25°C", "detail": "Brief afternoon showers, lush greenery."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "15–24°C", "detail": "Heavier rainfall, fewer crowds."}
  ]'::jsonb,
  tips = ARRAY['Carry small Rwandan francs for market purchases.','Plastic bags are banned in Rwanda — use reusable totes.','Tipping is appreciated but not mandatory; 10% is generous.','Most galleries close on Sundays — plan accordingly.']
WHERE slug = 'kigali';

UPDATE destinations SET
  short = 'The misty bamboo forests sheltering the world''s last mountain gorillas, beneath five Virunga volcanoes.',
  history = 'Gazetted in 1925 as Africa''s first national park, Volcanoes National Park was created to protect the mountain gorillas studied by legendary primatologist Dian Fossey. Her Karisoke Research Center, established in 1967, helped reverse the gorillas'' decline. Today the park protects roughly half of the world''s 1,000+ mountain gorillas across 160 sq km of bamboo and montane forest on the slopes of five volcanic peaks.',
  attractions = '[
    {"title": "Mountain Gorilla Trekking", "detail": "The park''s signature experience — observe a habituated gorilla family for one hour."},
    {"title": "Golden Monkey Tracking", "detail": "Track the rare, playful golden monkeys through the bamboo zone."},
    {"title": "Dian Fossey Tomb & Karisoke", "detail": "A moving hike to the researcher''s grave and former research camp."},
    {"title": "Mount Bisoke Hike", "detail": "A steep day hike to a crater lake with breathtaking views."},
    {"title": "Iby''iwacu Cultural Village", "detail": "Experience traditional Rwandan dance, drumming, and heritage."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "9–20°C", "detail": "Best trekking conditions, clearer trails."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "9–18°C", "detail": "Muddy trails, misty atmosphere."},
    {"season": "Dry Window", "months": "Dec–Feb", "temp": "10–21°C", "detail": "Good visibility, second dry season."}
  ]'::jsonb,
  tips = ARRAY['Gorilla permits are limited — book 3–6 months in advance.','Wear sturdy waterproof hiking boots and gardening gloves.','Trekking difficulty varies; some families are reached in 1 hour, others in 6.','Porters can be hired at the trailhead to carry your gear.']
WHERE slug = 'volcanoes-national-park';

UPDATE destinations SET
  short = 'Rwanda''s largest park — classic savanna safari country where the Big Five roam beside lakes and wetlands.',
  history = 'Established in 1934 to protect the savanna and wetland ecosystems of the Akagera River, the park once spanned over 2,500 sq km. Decades of conflict and poaching devastated wildlife populations, but since 2010 a partnership between the Rwanda Development Board and African Parks has restored it dramatically. Lions were reintroduced in 2015 and black rhinos in 2017, returning the Big Five to Rwanda.',
  attractions = '[
    {"title": "Game Drives", "detail": "Morning and evening drives to spot lions, elephants, giraffes, zebras, and antelopes."},
    {"title": "Lake Ihema Boat Safari", "detail": "Glide past hippos, crocodiles, and one of Africa''s largest waterbird populations."},
    {"title": "The Big Five", "detail": "Lions, leopards, elephants, buffalo, and rhinos all call Akagera home."},
    {"title": "Mutumba Hills", "detail": "Scenic highlands with sweeping views over the lakes and plains."},
    {"title": "Night Drives", "detail": "Optional nocturnal safaris to find bushbabies, leopards, and other night life."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "18–30°C", "detail": "Best game viewing, sparse vegetation."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "17–28°C", "detail": "Lush landscape, fewer visitors."},
    {"season": "Long Rains", "months": "Mar–May", "temp": "17–27°C", "detail": "Some roads impassable; vibrant scenery."}
  ]'::jsonb,
  tips = ARRAY['A 4x4 is essential, especially in the wet season.','Bring binoculars — Akagera has over 480 bird species.','Start game drives at dawn for the best wildlife sightings.','Pack sun protection and plenty of water for long drives.']
WHERE slug = 'akagera-national-park';

UPDATE destinations SET
  short = 'One of Africa''s oldest montane rainforests — a biodiversity hotspot of primates, birds, and canopy walks.',
  history = 'Nyungwe Forest survived the last Ice Age, making it one of the oldest and most biologically rich forests on the continent. It was gazetted as a forest reserve in 1933 and upgraded to a national park in 2005. Spanning over 1,000 sq km, it protects 13 primate species, 85 mammal species, and more than 300 bird species, including many found nowhere else on Earth.',
  attractions = '[
    {"title": "Canopy Walkway", "detail": "A 200-metre suspended bridge 50 metres above the forest floor."},
    {"title": "Chimpanzee Tracking", "detail": "Track habituated chimp communities at dawn in Cyamudongo."},
    {"title": "Colobus Monkey Trek", "detail": "See large troops of striking black-and-white colobus monkeys."},
    {"title": "Nyungwe Top Canopy Trail", "detail": "A network of trails through ancient trees and waterfalls."},
    {"title": "Kamiranzovu Swamp", "detail": "Birdwatching hotspot for rare Albertine Rift endemics."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "11–23°C", "detail": "Best for hiking and chimp tracking."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "11–21°C", "detail": "Misty, atmospheric, fewer hikers."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "10–20°C", "detail": "Heavy rain, trails can be slippery."}
  ]'::jsonb,
  tips = ARRAY['Wear long trousers and gaiters to protect against stinging nettles.','Chimp tracking starts early — be ready before sunrise.','The canopy walk is not for those afraid of heights.','Bring rain gear even in the dry season — the forest is wet year-round.']
WHERE slug = 'nyungwe-national-park';

UPDATE destinations SET
  short = 'A shimmering Great Lake ringed by terraced hills — perfect for sunsets, swims, and island hopping.',
  history = 'Lake Kivu is one of Africa''s Great Lakes, formed over millions of years by volcanic activity along the Albertine Rift. Spanning 2,700 sq km along Rwanda''s western border, it is one of only three known lakes in the world that contain dissolved gases in its depths. The lakeside towns of Rubavu (Gisenyi), Karongi (Kibuye), and Rusizi (Cyangugu) have long been favorite retreats for Rwandans and visitors seeking tranquility by the water.',
  attractions = '[
    {"title": "Boat Cruises", "detail": "Cruise to Napoleone, Amahoro, and other islands rich in wildlife."},
    {"title": "Rubavu Beach", "detail": "Sandy shores perfect for swimming in the lake''s warm volcanic waters."},
    {"title": "Napoleone Island", "detail": "Home to a colony of fruit bats and a short forest hike."},
    {"title": "Kayaking & Paddleboarding", "detail": "Paddle the calm, gas-free surface along the scenic shoreline."},
    {"title": "Coffee Trail", "detail": "Visit lakeside cooperatives tasting Rwanda''s acclaimed Arabica coffee."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "17–28°C", "detail": "Ideal for beach days and boating."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "16–26°C", "detail": "Brief showers, lush green hills."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "16–25°C", "detail": "Dramatic skies, fewer tourists."}
  ]'::jsonb,
  tips = ARRAY['The lake is safe for swimming — the dissolved gases stay deep below.','Sunset cruises are the highlight — book in advance.','The Congo Nile Trail offers stunning lakeside cycling if you have time.','Bring sunscreen — the equatorial sun is strong on the water.']
WHERE slug = 'lake-kivu';

UPDATE destinations SET
  short = 'The gateway town to Volcanoes National Park, nestled among Rwanda''s most dramatic volcanic scenery.',
  history = 'Formerly known as Ruhengeri, Musanze is the largest town in northern Rwanda and the gateway to Volcanoes National Park. Set among the dramatic peaks of the Virunga range, it has grown from a quiet agricultural hub into the heart of Rwanda''s gorilla tourism economy. The surrounding hills are some of the most densely farmed in Africa, famous for their pyramid-shaped potato terraces.',
  attractions = '[
    {"title": "Volcanoes National Park HQ", "detail": "The starting point for all gorilla and golden monkey treks."},
    {"title": "Musanze Cave", "detail": "A 2 km lava tube cave formed by ancient volcanic eruptions."},
    {"title": "Iby''iwacu Cultural Village", "detail": "A living museum of traditional Rwandan life, dance, and medicine."},
    {"title": "Buhanga Eco-Park", "detail": "A sacred forest where Rwandan kings were once crowned."},
    {"title": "Twin Lakes (Bulera & Ruhondo)", "detail": "Serene crater lakes with stunning volcano reflections."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "10–22°C", "detail": "Cool, clear trekking weather."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "9–20°C", "detail": "Misty volcanoes, green hills."},
    {"season": "Dry Window", "months": "Dec–Feb", "temp": "10–23°C", "detail": "Good visibility for volcano views."}
  ]'::jsonb,
  tips = ARRAY['Most gorilla treks depart from Kinigi, just outside Musanze.','The town gets chilly at night — pack a warm layer.','Visit the cultural village the afternoon before your trek.','Twin Lakes make a great half-day excursion after trekking.']
WHERE slug = 'musanze';

UPDATE destinations SET
  short = 'A historic university town and the heart of Rwanda''s coffee heritage on the road to Nyungwe.',
  history = 'Formerly known as Butare, Huye is Rwanda''s second-largest city and home to the National University of Rwanda, founded in 1963. It was long considered the intellectual capital of the country. The nearby National Museum of Rwanda, opened in 1989, houses one of the finest collections of African ethnographic artifacts. The surrounding hills produce some of Rwanda''s finest specialty coffee, exported and celebrated worldwide.',
  attractions = '[
    {"title": "Ethnographic Museum", "detail": "One of Africa''s best ethnographic collections of Rwandan heritage."},
    {"title": "Huye Mountain Coffee", "detail": "Tour a coffee washing station and taste award-winning beans."},
    {"title": "National University", "detail": "Rwanda''s largest campus and a hub of academic life."},
    {"title": "Murambi Genocide Memorial", "detail": "A sobering preserved memorial near Huye."},
    {"title": "Nyunge Forest Access", "detail": "Huye is a common stop on the drive to Nyungwe National Park."}
  ]'::jsonb,
  weather = '[
    {"season": "Dry Season", "months": "Jun–Sep", "temp": "13–25°C", "detail": "Pleasant for walking and coffee tours."},
    {"season": "Short Rains", "months": "Oct–Nov", "temp": "12–24°C", "detail": "Green hills, occasional showers."},
    {"season": "Long Rains", "months": "Feb–May", "temp": "12–23°C", "detail": "Lush countryside, coffee harvest season."}
  ]'::jsonb,
  tips = ARRAY['The Ethnographic Museum is a must-stop on the Kigali–Nyungwe route.','Book a coffee tour in advance at Huye Mountain Coffee.','The university area has good budget restaurants.','Plan 1–2 hours here as part of a longer southern circuit.']
WHERE slug = 'huye';
