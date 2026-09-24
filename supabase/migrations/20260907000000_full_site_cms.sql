-- Full site CMS: About page, Why Choose Us page, Legal pages, and a few
-- small Contact/Navbar fields on the existing settings table.
--
-- Why: continuing the same work as 20260906000000_home_page_content_cms.sql
-- (which made the Home page CMS-editable), this migration does the same for
-- the remaining static pages that still had hardcoded copy: About, Why
-- Choose Us, and the three legal pages (Terms/Privacy/Cookies). Tours,
-- Destinations, Gallery, Blog, Testimonials, FAQs, Bookings, Messages,
-- Newsletter, and Settings already have their own working CMS tables from
-- earlier migrations and are NOT touched or duplicated here.
--
-- What this adds:
--   1. about_content - a singleton row (same pattern as home_content) for
--      the About page's hero, story, mission, vision, and final CTA text.
--   2. about_values - the 4 "brand values" cards (icon/title/description),
--      as a reorderable/enable-able list (same pattern as home_features).
--   3. why_choose_us_content - a singleton row for the Why Choose Us page's
--      hero, section headings, the 4 "how it works" steps (stored as a
--      small JSONB array since the design uses a fixed 4-step layout, not
--      an open-ended list), and its final CTA.
--   4. legal_pages - one row per legal page (terms-conditions,
--      privacy-policy, cookie-policy), storing the actual page body as
--      HTML so it renders through the exact same styled container
--      (LegalPage.tsx) the hardcoded JSX used before, with zero visual
--      change. Seeded with the real text already live on each page today.
--   5. Five new nullable columns on the existing settings table: two for
--      the Contact page's intro heading/subtitle, one for its SEO
--      description override, and two for the Navbar's booking CTA button
--      (text + link) - all singleton, site-wide strings, so they belong on
--      settings rather than a new table, exactly like footer_description/
--      newsletter_blurb already do.
--
-- Safety: purely additive (CREATE TABLE IF NOT EXISTS, ALTER TABLE ADD
-- COLUMN IF NOT EXISTS, INSERT ... ON CONFLICT (id) DO NOTHING seeded
-- against fixed, well-known row ids/slugs, matching the pattern already
-- used successfully in 20260906000000). No existing table, column, row, or
-- policy is altered or dropped. Reuses the existing site-content storage
-- bucket for any new images (About's photos) - no new bucket needed. Safe
-- to run more than once.

-- ============ ABOUT_CONTENT (singleton) ============

CREATE TABLE IF NOT EXISTS about_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  hero_eyebrow text,
  hero_title text,
  hero_subtitle text,
  hero_image_url text,
  hero_image_alt text,

  story_eyebrow text,
  story_heading text,
  story_paragraph_1 text,
  story_paragraph_2 text,
  story_paragraph_3 text,
  story_paragraph_4 text,
  story_image_url text,
  story_image_alt text,
  story_badge_value text,
  story_badge_label text,

  mission_eyebrow text,
  mission_heading text,
  mission_description text,

  vision_eyebrow text,
  vision_heading text,
  vision_description text,

  values_eyebrow text,
  values_title text,

  cta_heading text,
  cta_button_text text,
  cta_button_link text,

  seo_title text,
  seo_description text,

  updated_at timestamptz DEFAULT now()
);

ALTER TABLE about_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_about_content" ON about_content;
CREATE POLICY "public_read_about_content" ON about_content FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_about_content" ON about_content;
CREATE POLICY "admin_update_about_content" ON about_content FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

INSERT INTO about_content (
  id,
  hero_eyebrow, hero_title, hero_subtitle,
  hero_image_alt,
  story_eyebrow, story_heading,
  story_paragraph_1, story_paragraph_2, story_paragraph_3, story_paragraph_4,
  story_image_alt,
  story_badge_value, story_badge_label,
  mission_eyebrow, mission_heading, mission_description,
  vision_eyebrow, vision_heading, vision_description,
  values_eyebrow, values_title,
  cta_heading, cta_button_text, cta_button_link
)
VALUES (
  '00000000-0000-0000-0000-000000000301',
  'About Us', 'A locally owned team devoted to the real Rwanda',
  'Founded by passionate Rwandan travel enthusiasts who believe every visitor deserves to experience the true beauty of Rwanda beyond the ordinary.',
  'Travelers on a Rwandan safari',
  'Our Story', 'Born from a love of Rwanda''s landscapes and people',
  'Alcka Safaris was founded by passionate Rwandan travel enthusiasts who believe every visitor deserves to experience the true beauty of Rwanda beyond the ordinary.',
  'Our team specializes in authentic travel experiences, luxury safaris, cultural immersion, and personalized adventures that celebrate Rwanda''s wildlife, people, history, and natural wonders.',
  'We partner with local communities, experienced guides, conservation initiatives, and trusted hospitality providers to ensure every journey creates lasting memories while supporting sustainable tourism.',
  'Whether you dream of trekking mountain gorillas, exploring Kigali''s vibrant culture, relaxing by Lake Kivu, or discovering hidden gems across the country, our team is committed to making every moment extraordinary.',
  'Sunset over Lake Kivu',
  '5000+', 'Happy travelers',
  'Our Mission', 'To create unforgettable journeys through Rwanda',
  'We connect travelers with breathtaking landscapes, incredible wildlife, vibrant culture, and genuine Rwandan hospitality while promoting sustainable tourism.',
  'Our Vision', 'Rwanda''s most trusted tour company',
  'To become the most trusted locally owned tour company in Rwanda and one of East Africa''s leading travel brands.',
  'What We Stand For', 'Brand values at the heart of every journey',
  'Ready to discover the Land of a Thousand Hills?', 'Start planning your journey', '/booking'
)
ON CONFLICT (id) DO NOTHING;

-- ============ ABOUT_VALUES (list) ============

CREATE TABLE IF NOT EXISTS about_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  icon text NOT NULL DEFAULT 'Heart',
  title text NOT NULL,
  description text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE about_values ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_active_about_values" ON about_values;
CREATE POLICY "public_read_active_about_values" ON about_values FOR SELECT
  TO anon, authenticated USING (is_active = true);

DROP POLICY IF EXISTS "admin_insert_about_values" ON about_values;
CREATE POLICY "admin_insert_about_values" ON about_values FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_update_about_values" ON about_values;
CREATE POLICY "admin_update_about_values" ON about_values FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_about_values" ON about_values;
CREATE POLICY "admin_delete_about_values" ON about_values FOR DELETE
  TO authenticated USING (public.is_admin());

INSERT INTO about_values (id, icon, title, description, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000311', 'Heart', 'Authentic', 'We share the real Rwanda, its people, stories, and hidden corners, not a packaged version.', 0),
  ('00000000-0000-0000-0000-000000000312', 'Leaf', 'Sustainable', 'Every journey supports conservation and local communities so tourism gives back.', 1),
  ('00000000-0000-0000-0000-000000000313', 'Users', 'Personal', 'Small groups, dedicated guides, and itineraries shaped entirely around you.', 2),
  ('00000000-0000-0000-0000-000000000314', 'Globe', 'Trusted', 'A decade of experience and thousands of happy travelers trust us with their dreams.', 3)
ON CONFLICT (id) DO NOTHING;

-- ============ WHY_CHOOSE_US_CONTENT (singleton) ============

CREATE TABLE IF NOT EXISTS why_choose_us_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  hero_eyebrow text,
  hero_title text,
  hero_subtitle text,
  hero_image_url text,
  hero_image_alt text,

  difference_eyebrow text,
  difference_title text,
  difference_description text,

  steps_eyebrow text,
  steps_title text,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,

  cta_heading text,
  cta_button_text text,
  cta_button_link text,

  seo_title text,
  seo_description text,

  updated_at timestamptz DEFAULT now()
);

ALTER TABLE why_choose_us_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_why_choose_us_content" ON why_choose_us_content;
CREATE POLICY "public_read_why_choose_us_content" ON why_choose_us_content FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_why_choose_us_content" ON why_choose_us_content;
CREATE POLICY "admin_update_why_choose_us_content" ON why_choose_us_content FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

INSERT INTO why_choose_us_content (
  id,
  hero_eyebrow, hero_title, hero_subtitle,
  hero_image_alt,
  difference_eyebrow, difference_title, difference_description,
  steps_eyebrow, steps_title, steps,
  cta_heading, cta_button_text, cta_button_link
)
VALUES (
  '00000000-0000-0000-0000-000000000401',
  'Why Choose Us', 'Six reasons travelers trust Alcka Safaris',
  'We have spent a decade perfecting the art of Rwandan travel, here is what sets us apart.',
  'Safari jeep on a Rwandan savanna trail',
  'The Alcka Safaris Difference', 'Premium service at every step of your journey',
  'From the moment you inquire to the day you fly home, we obsess over the details so you can be fully present.',
  'How It Works', 'Four simple steps to your dream trip',
  '[
    {"num": "01", "title": "Share Your Vision", "text": "Tell us your dreams, dates, and travel style through a quick inquiry."},
    {"num": "02", "title": "Receive Your Itinerary", "text": "We craft a personalized day-by-day plan and refine it with you until it is perfect."},
    {"num": "03", "title": "Travel With Ease", "text": "Your private guide handles every detail while you simply enjoy Rwanda."},
    {"num": "04", "title": "Return With Memories", "text": "Come home with stories, photos, and friendships that last a lifetime."}
  ]'::jsonb,
  'Experience the Alcka Safaris difference for yourself', 'Plan your journey', '/booking'
)
ON CONFLICT (id) DO NOTHING;

-- ============ LEGAL_PAGES (list keyed by slug) ============

CREATE TABLE IF NOT EXISTS legal_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  updated_label text NOT NULL DEFAULT 'This page was last reviewed on the date this site was published.',
  content text NOT NULL,
  seo_description text,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE legal_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_legal_pages" ON legal_pages;
CREATE POLICY "public_read_legal_pages" ON legal_pages FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "admin_update_legal_pages" ON legal_pages;
CREATE POLICY "admin_update_legal_pages" ON legal_pages FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- The stored HTML supports two placeholder tokens, replaced client-side at
-- render time: {{site_name}} (the SITE_NAME constant) and {{email}} (the
-- live settings.email) - so the contact links below stay correct even if
-- the admin changes the support email later, without editing this text.
INSERT INTO legal_pages (id, slug, title, content)
VALUES (
  '00000000-0000-0000-0000-000000000501',
  'terms-conditions',
  'Terms & Conditions',
  '<p>These Terms & Conditions govern your use of this website and any tour booking request submitted through it. By submitting a booking or contact form, you agree to the terms described below.</p>
<h2>Booking requests</h2>
<p>Submitting the booking form on this site sends a request for a trip to our team, it is not a confirmed reservation. A booking is only confirmed once our team has contacted you directly and you have agreed on an itinerary, price, and payment terms.</p>
<h2>Pricing</h2>
<p>We do not publish fixed prices on this site. Every trip is quoted individually based on group size, season, and the itinerary you agree on with our team.</p>
<h2>Cancellations and changes</h2>
<p>Cancellation policies, deposit requirements, and rescheduling terms will be confirmed directly with you as part of finalizing your booking, since they can vary by tour and season.</p>
<h2>Website use</h2>
<p>Content on this website, including text, images, and tour descriptions, belongs to {{site_name}} or its licensors and may not be reproduced without permission.</p>
<h2>Contact</h2>
<p>Questions about these terms can be sent to <a href="mailto:{{email}}">{{email}}</a>.</p>
<p class="legal-notice"><strong>Note:</strong> this is placeholder terms text, not a finalized legal contract. Real cancellation policies, liability terms, and payment conditions must be written and reviewed by qualified legal counsel before this site is relied on for real bookings.</p>'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO legal_pages (id, slug, title, content)
VALUES (
  '00000000-0000-0000-0000-000000000502',
  'privacy-policy',
  'Privacy Policy',
  '<p>This Privacy Policy explains what information {{site_name}} ("we", "us") collects through this website and how it is used. It covers only the data this site actually collects, through the booking form, contact form, and newsletter signup, described honestly below.</p>
<h2>Information we collect</h2>
<ul>
<li><strong>Booking requests:</strong> name, email, phone, travel dates, group size, budget, and any details you share about your trip.</li>
<li><strong>Contact form:</strong> name, email, and the content of your message.</li>
<li><strong>Newsletter signup:</strong> your email address only.</li>
</ul>
<p>We do not use analytics or advertising cookies on this site at this time, and we do not sell your data to third parties.</p>
<h2>How we use it</h2>
<p>We use the information you submit to respond to booking requests and messages, and to send newsletter updates to subscribers who opt in. We do not use it for any other purpose.</p>
<h2>Data storage</h2>
<p>Submissions are stored securely in our database provider (Supabase) and are only accessible to authorized staff of {{site_name}}.</p>
<h2>Your rights</h2>
<p>You can ask us to access, correct, or delete your personal information, or unsubscribe from the newsletter, at any time by contacting us at <a href="mailto:{{email}}">{{email}}</a>.</p>
<p class="legal-notice"><strong>Note:</strong> this is placeholder policy text describing this website''s actual current data practices. It has not been reviewed by a lawyer and should be reviewed by qualified legal counsel, ideally one familiar with Rwandan data protection law, before this site is relied on for real bookings.</p>'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO legal_pages (id, slug, title, content)
VALUES (
  '00000000-0000-0000-0000-000000000503',
  'cookie-policy',
  'Cookie Policy',
  '<p>This page describes what this website actually stores in your browser today. It does not describe hypothetical future tracking, only what is currently implemented.</p>
<h2>What we use</h2>
<ul>
<li><strong>Authentication session (admin only):</strong> when a staff member logs into the admin dashboard, a session token is stored in the browser to keep them signed in. This does not apply to regular site visitors.</li>
</ul>
<h2>What we don''t use</h2>
<p>This site does not currently use analytics cookies, advertising cookies, or third-party tracking scripts of any kind.</p>
<h2>Changes</h2>
<p>If analytics or marketing tools are added to this site in the future, this page will be updated to reflect them, and consent will be requested where required by law.</p>
<h2>Contact</h2>
<p>Questions about this policy can be sent to <a href="mailto:{{email}}">{{email}}</a>.</p>
<p class="legal-notice"><strong>Note:</strong> this page reflects the site''s actual current implementation (no analytics/tracking cookies exist in the codebase as of this writing). It should still be reviewed by qualified legal counsel, and updated immediately if analytics or marketing tools are ever added.</p>'
)
ON CONFLICT (id) DO NOTHING;

-- ============ SETTINGS: Contact intro + Navbar CTA ============

ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS contact_heading text,
  ADD COLUMN IF NOT EXISTS contact_subtitle text,
  ADD COLUMN IF NOT EXISTS contact_seo_description text,
  ADD COLUMN IF NOT EXISTS nav_cta_text text,
  ADD COLUMN IF NOT EXISTS nav_cta_link text;

UPDATE settings SET
  contact_heading = COALESCE(contact_heading, 'Let''s start a conversation'),
  contact_subtitle = COALESCE(contact_subtitle, 'Questions, custom requests, or just saying hello, we would love to hear from you.'),
  nav_cta_text = COALESCE(nav_cta_text, 'Book Your Adventure'),
  nav_cta_link = COALESCE(nav_cta_link, '/booking')
WHERE contact_heading IS NULL OR contact_subtitle IS NULL OR nav_cta_text IS NULL OR nav_cta_link IS NULL;
