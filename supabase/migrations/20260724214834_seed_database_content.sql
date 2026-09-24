/*
# Seed database with existing static content

Migrates all hardcoded content from the frontend data files into the database
so the admin can manage everything dynamically. Safe to re-run (uses ON CONFLICT
to upsert by natural keys).

## Tables populated
- settings: single company settings row (default values)
- tours: 6 tour packages (slugs as natural keys)
- tour_images: images for each tour
- faqs: 12 FAQ entries (ordered)
- testimonials: 4 reviews (auto-approved since they are existing content)
- gallery: gallery images with categories

## Notes
- Tour images reference the existing Pexels placeholder URLs from the frontend.
- Testimonials are inserted with status='approved' so they appear publicly immediately.
- The settings row is inserted only if the table is empty (trigger enforces single row).
*/

-- ============ SETTINGS (only if empty) ============
INSERT INTO settings (company_name, slogan, phone, email, whatsapp, address, business_hours, facebook_url, instagram_url, twitter_url, youtube_url)
SELECT 'Imanzi Rwanda Safaris', 'Discover the Land of a Thousand Hills',
       '+250 788 123 456', 'hello@imanzirwandasafaris.com', '+250 788 123 456',
       'KG 7 Avenue, Kigali, Rwanda', 'Mon-Sat - 8:00 AM - 6:00 PM',
       '#', '#', '#', '#'
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- ============ TOURS ============
INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('gorilla-trekking-experience', 'Gorilla Trekking Experience',
   'Come face to face with the majestic mountain gorillas of Volcanoes National Park.',
   'A once-in-a-lifetime journey into the bamboo forests of the Virunga Mountains. Track a habituated gorilla family alongside expert guides, spend an unforgettable hour in their presence, and unwind each evening in a luxury lodge beneath the volcanoes.',
   '2 Days', 2, 1850, 'Challenging', 'Wildlife lovers & photographers',
   ARRAY['Spend one hour with a wild mountain gorilla family','Trek through the lush bamboo forests of Volcanoes National Park','Stay in a premium eco-lodge with volcano views','Learn from seasoned Rwandan trackers'],
   ARRAY['Luxury accommodation','Professional guide','Private 4x4 transport','All meals','Gorilla trekking permit','Park entry fees'],
   8, true, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('akagera-wildlife-safari', 'Akagera Wildlife Safari',
   'Classic savanna game drives and a serene boat safari in Rwanda''s largest national park.',
   'Akagera National Park blends savanna, wetland, and woodland across a stunning landscape. Explore on morning and evening game drives, glide along Lake Ihema on a boat safari, and capture Africa''s iconic wildlife from dedicated photography stops.',
   '3 Days', 3, 790, 'Easy', 'Families & first-time safari goers',
   ARRAY['Spot the Big Five across Akagera''s savanna','Boat safari past hippos, crocodiles & waterbirds','Sunset game drive with golden-hour photography','Stay in a tented luxury lodge overlooking the plains'],
   ARRAY['Luxury lodge accommodation','Morning & evening game drives','Boat safari on Lake Ihema','Professional guide','All meals & park fees','Photography stops'],
   12, false, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('kigali-city-discovery', 'Kigali City Discovery',
   'Uncover the culture, history, and flavor of one of Africa''s cleanest, greenest capitals.',
   'A full-day immersion in Kigali''s vibrant culture. Visit the moving Kigali Genocide Memorial, browse contemporary art galleries, explore bustling local markets, taste locally roasted coffee, and end with fine dining at a top Rwandan restaurant.',
   '1 Day', 1, 120, 'Easy', 'Culture enthusiasts & transit travelers',
   ARRAY['Pay respects at the Kigali Genocide Memorial','Discover contemporary Rwandan art at local galleries','Bargain for crafts at Kimisagara & Nyamirambo markets','Sample award-winning Rwandan coffee'],
   ARRAY['Private city guide','Air-conditioned transport','Kigali Genocide Memorial entry','Art gallery visits','Coffee tasting experience','Fine dining lunch'],
   20, false, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('lake-kivu-escape', 'Lake Kivu Escape',
   'Sun-drenched relaxation on the serene shores of one of Africa''s Great Lakes.',
   'Unwind on the shores of Lake Kivu, a shimmering expanse surrounded by terraced hills. Relax on sandy beaches, cruise to Napoleone and Amahoro Islands, swim in the warm volcanic waters, and enjoy a sunset dinner overlooking the lake.',
   '3 Days', 3, 480, 'Easy', 'Couples & relaxation seekers',
   ARRAY['Cruise to Napoleone & Amahoro Islands','Swim in the warm, crystal-clear waters','Watch the sun melt into the lake on a sunset cruise','Stroll the palm-lined promenade of Rubavu'],
   ARRAY['Lakefront luxury accommodation','Boat cruise to the islands','Beach relaxation time','Sunset dinner experience','Private transfer from Kigali','Daily breakfast'],
   16, false, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('nyungwe-forest-adventure', 'Nyungwe Forest Adventure',
   'Walk above the canopy and track chimpanzees in one of Africa''s oldest rainforests.',
   'Nyungwe is a montane rainforest older than the Ice Age, home to 13 primate species and over 300 birds. Walk the suspended canopy bridge 50 metres above the forest floor, track playful chimpanzees at dawn, and follow nature trails through ancient trees.',
   '2 Days', 2, 650, 'Moderate', 'Nature lovers & adventure seekers',
   ARRAY['Walk the 200m suspended canopy bridge','Track chimpanzees at first light','Spot rare birds including the Ruwenzori turaco','Hike through Africa''s oldest montane rainforest'],
   ARRAY['Canopy walk experience','Chimpanzee tracking permit','Nature trail guided walk','Bird watching session','Forest lodge accommodation','All meals & transport'],
   10, false, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO tours (slug, title, tagline, description, duration_label, duration_days, price_from, difficulty, best_for, highlights, includes, max_travelers, featured, is_active)
VALUES
  ('rwanda-highlights', 'Rwanda Highlights',
   'The complete luxury journey across the Land of a Thousand Hills.',
   'Our flagship itinerary weaves together the very best of Rwanda in seven unforgettable days. Trek mountain gorillas, safari through Akagera, walk the Nyungwe canopy, relax on Lake Kivu, and discover Kigali — all in seamless luxury with a private guide.',
   '7 Days', 7, 2650, 'Moderate', 'Travelers who want it all',
   ARRAY['Gorilla trekking in Volcanoes National Park','Big Five game drives in Akagera','Canopy walk & chimp tracking in Nyungwe','Lake Kivu relaxation & island cruise','Kigali city & cultural immersion','Traditional Intore dance performance'],
   ARRAY['All luxury accommodation','Private guide & 4x4 vehicle','Gorilla & chimpanzee permits','All park entry fees','Boat safari on Lake Ihema','Lake Kivu sunset cruise','Cultural performance','All meals & transfers'],
   12, true, true)
ON CONFLICT (slug) DO NOTHING;

-- ============ TOUR IMAGES ============
INSERT INTO tour_images (tour_id, image_url, alt_text, sort_order)
SELECT t.id, img.url, img.alt, img.ord
FROM tours t
JOIN (VALUES
  ('gorilla-trekking-experience', 'https://images.pexels.com/photos/34303083/pexels-photo-34303083.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Mountain gorilla in Rwandan forest', 0),
  ('gorilla-trekking-experience', 'https://images.pexels.com/photos/34644462/pexels-photo-34644462.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Mountain gorilla in foliage', 1),
  ('gorilla-trekking-experience', 'https://images.pexels.com/photos/13129168/pexels-photo-13129168.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Gorilla in Kinigi', 2),
  ('gorilla-trekking-experience', 'https://images.pexels.com/photos/38294692/pexels-photo-38294692.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Two gorillas in foliage', 3),
  ('akagera-wildlife-safari', 'https://images.pexels.com/photos/33252575/pexels-photo-33252575.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Giraffes in Akagera savanna', 0),
  ('akagera-wildlife-safari', 'https://images.pexels.com/photos/19281386/pexels-photo-19281386.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Lions resting in Akagera', 1),
  ('akagera-wildlife-safari', 'https://images.pexels.com/photos/38312443/pexels-photo-38312443.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Zebras in the savanna', 2),
  ('akagera-wildlife-safari', 'https://images.pexels.com/photos/34845589/pexels-photo-34845589.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Safari vehicle in landscape', 3),
  ('kigali-city-discovery', 'https://images.pexels.com/photos/36653830/pexels-photo-36653830.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Kigali city skyline', 0),
  ('kigali-city-discovery', 'https://images.pexels.com/photos/31466702/pexels-photo-31466702.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Aerial view of Kigali', 1),
  ('kigali-city-discovery', 'https://images.pexels.com/photos/31464449/pexels-photo-31464449.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Kigali rooftops', 2),
  ('kigali-city-discovery', 'https://images.pexels.com/photos/31466706/pexels-photo-31466706.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Kigali in daylight', 3),
  ('lake-kivu-escape', 'https://images.pexels.com/photos/30164277/pexels-photo-30164277.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Sunset over Lake Kivu', 0),
  ('lake-kivu-escape', 'https://images.pexels.com/photos/33714266/pexels-photo-33714266.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Lake Kivu islands', 1),
  ('lake-kivu-escape', 'https://images.pexels.com/photos/18856889/pexels-photo-18856889.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Travelers by the lake', 2),
  ('lake-kivu-escape', 'https://images.pexels.com/photos/4858575/pexels-photo-4858575.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Travelers picnic', 3),
  ('nyungwe-forest-adventure', 'https://images.pexels.com/photos/34435212/pexels-photo-34435212.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Canopy walk bridge', 0),
  ('nyungwe-forest-adventure', 'https://images.pexels.com/photos/1045852/pexels-photo-1045852.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Rainforest aerial', 1),
  ('nyungwe-forest-adventure', 'https://images.pexels.com/photos/5383883/pexels-photo-5383883.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Forest trail', 2),
  ('nyungwe-forest-adventure', 'https://images.pexels.com/photos/3295218/pexels-photo-3295218.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Rainforest green', 3),
  ('rwanda-highlights', 'https://images.pexels.com/photos/7202608/pexels-photo-7202608.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Rwanda landscape', 0),
  ('rwanda-highlights', 'https://images.pexels.com/photos/34303083/pexels-photo-34303083.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Mountain gorilla', 1),
  ('rwanda-highlights', 'https://images.pexels.com/photos/33252575/pexels-photo-33252575.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Giraffes in savanna', 2),
  ('rwanda-highlights', 'https://images.pexels.com/photos/30164277/pexels-photo-30164277.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Lake Kivu sunset', 3),
  ('rwanda-highlights', 'https://images.pexels.com/photos/34435212/pexels-photo-34435212.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Canopy walk', 4),
  ('rwanda-highlights', 'https://images.pexels.com/photos/36653830/pexels-photo-36653830.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Kigali skyline', 5)
) AS img(slug, url, alt, ord) ON img.slug = t.slug
WHERE NOT EXISTS (SELECT 1 FROM tour_images ti WHERE ti.tour_id = t.id AND ti.image_url = img.url);

-- ============ FAQS ============
INSERT INTO faqs (question, answer, sort_order, is_active) VALUES
  ('Is Rwanda safe?', 'Yes. Rwanda is widely regarded as one of the safest and most stable countries in Africa. Kigali is frequently ranked among the continent''s safest capitals, and crime affecting tourists is extremely rare. Our team monitors conditions continuously and we prioritize your safety on every journey.', 0, true),
  ('Do I need a visa?', 'Most nationalities can obtain a visa on arrival or apply online through Rwanda''s e-visa portal before travel. A 30-day tourist visa costs USD 50 and is issued at Kigali International Airport or any border crossing. Citizens of select countries (including the US, UK, and Germany) may enter visa-free for up to 90 days. We will guide you through the process when you book.', 1, true),
  ('What currency is used?', 'The Rwandan Franc (RWF) is the local currency, but US dollars are widely accepted for tourism payments including gorilla permits and park fees. Bring newer-series dollar bills printed after 2009, as older notes are often refused. ATMs and currency exchanges are available in Kigali, and most hotels and restaurants accept major cards.', 2, true),
  ('Can I customize my tour?', 'Absolutely. Every itinerary on our site is a starting point — we tailor each journey to your interests, budget, travel dates, and group size. Whether you want to add a destination, adjust the pace, upgrade accommodations, or combine multiple tours, our team will craft something perfect for you.', 3, true),
  ('When is the best time to visit?', 'The best time for gorilla trekking and safaris is during the dry seasons: June to September and December to February, when trails are firmer and wildlife easier to spot. The green seasons (March to May and October to November) offer lush landscapes, fewer crowds, and lower rates. Rwanda can be visited year-round.', 4, true),
  ('Are gorilla permits included?', 'Yes. All of our gorilla trekking packages include the official Rwanda Development Board gorilla permit, which currently costs USD 1,500 per person per trek. We secure permits in advance as part of your booking, so you never have to arrange them yourself. Permits are strictly limited, so early booking is essential.', 5, true),
  ('How difficult is gorilla trekking?', 'Trekking difficulty varies from a gentle 1-hour hike to a strenuous 6-hour climb through steep, muddy terrain. You will be assigned a gorilla family based on your fitness level when possible, but there is no guarantee of an easy trek. Reasonable fitness and sturdy hiking boots are essential. Porters can be hired at the trailhead to carry your gear and assist on steep sections.', 6, true),
  ('What should I pack?', 'For gorilla trekking: waterproof hiking boots, long trousers, long-sleeved shirts, gardening gloves, a rain jacket, and layers for cool mornings. For safaris: neutral-colored clothing, a hat, sunglasses, and sunscreen. Bring binoculars, a camera with a zoom lens, insect repellent, and any personal medications. A detailed packing list is provided after booking.', 7, true),
  ('Do you offer airport pickup?', 'Yes. We meet every guest at Kigali International Airport with a private vehicle and a personalized welcome. Airport transfers to and from your accommodation are included in all multi-day tours, and we can arrange standalone transfers for day tours on request.', 8, true),
  ('Can children join tours?', 'Children are welcome on most tours. Gorilla trekking has a strict minimum age of 15 years, but families with younger children can enjoy Akagera safaris, Lake Kivu, Kigali city tours, and cultural experiences. We can design family-friendly itineraries with activities suited to all ages.', 9, true),
  ('What payment methods do you accept?', 'We accept bank transfers, major credit cards (Visa and Mastercard), and cash payments (USD or RWF). A deposit of 30% secures your booking, with the balance due 14 days before arrival. Gorilla permits must be paid in full at the time of booking due to their limited availability.', 10, true),
  ('Can I cancel my booking?', 'Yes. Cancellations made more than 60 days before arrival receive a full refund minus permit costs. Cancellations 30-60 days before receive a 50% refund. Within 30 days, the booking is non-refundable. Gorilla permits are non-refundable but may be transferable to another date subject to availability. We recommend travel insurance for peace of mind.', 11, true)
ON CONFLICT DO NOTHING;

-- ============ TESTIMONIALS (pre-approved) ============
INSERT INTO testimonials (name, country, rating, quote, avatar_url, status) VALUES
  ('Emily', 'Canada', 5, 'Our gorilla trekking adventure exceeded every expectation. Every detail was perfectly organized, from the luxury lodge to the expert guides. An experience we will treasure forever.', 'https://images.pexels.com/photos/27561959/pexels-photo-27561959.jpeg?auto=compress&cs=tinysrgb&w=1600', 'approved'),
  ('Michael', 'Germany', 5, 'The best safari experience we have ever had. Akagera was breathtaking and the team made us feel like family from the moment we landed in Kigali.', 'https://images.pexels.com/photos/17831035/pexels-photo-17831035.jpeg?auto=compress&cs=tinysrgb&w=1600', 'approved'),
  ('Sarah', 'Australia', 5, 'Beautiful people, incredible landscapes, unforgettable memories. Imanzi turned our dream Rwanda trip into a flawless reality.', 'https://images.pexels.com/photos/18856889/pexels-photo-18856889.jpeg?auto=compress&cs=tinysrgb&w=1600', 'approved'),
  ('David', 'United Kingdom', 5, 'Professional guides and exceptional service throughout. The attention to detail and genuine Rwandan hospitality made this the trip of a lifetime.', 'https://images.pexels.com/photos/4858575/pexels-photo-4858575.jpeg?auto=compress&cs=tinysrgb&w=1600', 'approved')
ON CONFLICT DO NOTHING;

-- ============ GALLERY ============
INSERT INTO gallery (image_url, alt_text, category, is_featured) VALUES
  ('https://images.pexels.com/photos/34303083/pexels-photo-34303083.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Mountain gorilla in Rwandan forest foliage', 'Wildlife', true),
  ('https://images.pexels.com/photos/33252575/pexels-photo-33252575.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Giraffes in Akagera savanna', 'Wildlife', false),
  ('https://images.pexels.com/photos/30164277/pexels-photo-30164277.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Sunset over Lake Kivu, Rwanda', 'Landscapes', false),
  ('https://images.pexels.com/photos/28928756/pexels-photo-28928756.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Traditional Rwandan drum and dance performance', 'Culture', false),
  ('https://images.pexels.com/photos/34435212/pexels-photo-34435212.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Canopy walk bridge in Nyungwe rainforest', 'Landscapes', true),
  ('https://images.pexels.com/photos/36653830/pexels-photo-36653830.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Kigali city skyline', 'Cities', false),
  ('https://images.pexels.com/photos/34845589/pexels-photo-34845589.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Luxury safari vehicle in African landscape', 'Experiences', false),
  ('https://images.pexels.com/photos/19281386/pexels-photo-19281386.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Lions resting in Akagera National Park', 'Wildlife', false),
  ('https://images.pexels.com/photos/27561959/pexels-photo-27561959.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Happy travelers on safari in the savanna', 'Travelers', true),
  ('https://images.pexels.com/photos/1045852/pexels-photo-1045852.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Aerial view of Nyungwe rainforest canopy', 'Landscapes', false),
  ('https://images.pexels.com/photos/38312443/pexels-photo-38312443.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Zebras grazing in the savanna', 'Wildlife', false),
  ('https://images.pexels.com/photos/31483492/pexels-photo-31483492.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Traditional African dance ceremony', 'Culture', false),
  ('https://images.pexels.com/photos/33714266/pexels-photo-33714266.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Lake Kivu islands under a vast sky', 'Landscapes', false),
  ('https://images.pexels.com/photos/17831035/pexels-photo-17831035.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Travelers enjoying a safari jeep tour', 'Experiences', false),
  ('https://images.pexels.com/photos/5383883/pexels-photo-5383883.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Nature trail through lush rainforest', 'Landscapes', false),
  ('https://images.pexels.com/photos/31466702/pexels-photo-31466702.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Aerial view of Kigali modern skyline', 'Cities', true),
  ('https://images.pexels.com/photos/38294692/pexels-photo-38294692.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Two mountain gorillas in dense jungle foliage', 'Wildlife', false),
  ('https://images.pexels.com/photos/18856889/pexels-photo-18856889.jpeg?auto=compress&cs=tinysrgb&w=1600', 'Placeholder: Happy travelers relaxing by Lake Kivu', 'Travelers', false)
ON CONFLICT DO NOTHING;
