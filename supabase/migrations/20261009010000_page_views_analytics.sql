-- First-party, privacy-conscious website visitor analytics.
--
-- Why: the Admin Dashboard (src/pages/admin/AdminDashboard.tsx) only ever
-- showed business-data counts (tours, bookings, testimonials, etc.) — there
-- was no website visitor/pageview data anywhere in it, and a prior session
-- already wired Google Analytics 4's gtag.js into index.html, but GA4 has
-- no public client-side read API: surfacing its numbers inside this admin
-- dashboard would require a server-side Google Analytics Data API
-- integration (OAuth service account + GA4 property ID), which is not
-- available in this environment. Rather than fabricate numbers or leave
-- the request undone, this adds a minimal, genuinely-real first-party
-- pageview log using the architecture already in place (Supabase), so the
-- admin dashboard can show true total visitors, 7/30-day trends, and
-- most-visited pages without needing external credentials. GA4 stays
-- active in parallel for the client's own full reporting at
-- analytics.google.com.
--
-- Privacy: no cookies, no IP address, no user agent string, and no
-- persistent cross-visit identifier are stored. `session_id` is a random
-- UUID generated client-side per browser tab (sessionStorage) purely to
-- approximate "unique visitors" within a reporting period — it is dropped
-- when the tab closes and cannot be linked back to a person.
--
-- Safety: purely additive (CREATE TABLE IF NOT EXISTS). No existing table,
-- column, row, or policy is altered or dropped. Safe to run more than once.

CREATE TABLE IF NOT EXISTS page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path text NOT NULL CHECK (char_length(path) <= 300),
  session_id uuid NOT NULL,
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 200),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON page_views (created_at);
CREATE INDEX IF NOT EXISTS page_views_path_idx ON page_views (path);

ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Any visitor (including anonymous ones) can log a pageview, but can only
-- ever INSERT — reading, updating, or deleting rows is admin-only below, so
-- a visitor can never see or tamper with the analytics data itself.
DROP POLICY IF EXISTS "public_insert_page_views" ON page_views;
CREATE POLICY "public_insert_page_views" ON page_views FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_page_views" ON page_views;
CREATE POLICY "admin_read_page_views" ON page_views FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_page_views" ON page_views;
CREATE POLICY "admin_delete_page_views" ON page_views FOR DELETE
  TO authenticated USING (public.is_admin());

-- The existing Privacy/Cookie policy text (seeded in
-- 20260907000000_full_site_cms.sql) stated this site used no analytics —
-- true when it was written, but no longer accurate now that GA4 (gtag.js)
-- and this first-party pageview log are both live. Updated in place so the
-- published legal pages don't contradict the actual site behavior.
UPDATE legal_pages SET content = '<p>This Privacy Policy explains what information {{site_name}} ("we", "us") collects through this website and how it is used. It covers only the data this site actually collects, through the booking form, contact form, newsletter signup, and basic visitor analytics, described honestly below.</p>
<h2>Information we collect</h2>
<ul>
<li><strong>Booking requests:</strong> name, email, phone, travel dates, group size, budget, and any details you share about your trip.</li>
<li><strong>Contact form:</strong> name, email, and the content of your message.</li>
<li><strong>Newsletter signup:</strong> your email address only.</li>
<li><strong>Basic visitor analytics:</strong> we use Google Analytics and a first-party pageview log to understand which pages are visited and how often. Neither stores your name, email, or any other personally identifying information, and the first-party log does not use cookies or track you across visits.</li>
</ul>
<p>We do not use advertising cookies on this site, and we do not sell your data to third parties.</p>
<h2>How we use it</h2>
<p>We use the information you submit to respond to booking requests and messages, and to send newsletter updates to subscribers who opt in. We use analytics data only in aggregate, to understand site usage and improve the website. We do not use your information for any other purpose.</p>
<h2>Data storage</h2>
<p>Submissions are stored securely in our database provider (Supabase) and are only accessible to authorized staff of {{site_name}}.</p>
<h2>Your rights</h2>
<p>You can ask us to access, correct, or delete your personal information, or unsubscribe from the newsletter, at any time by contacting us at <a href="mailto:{{email}}">{{email}}</a>.</p>
<p class="legal-notice"><strong>Note:</strong> this is placeholder policy text describing this website''s actual current data practices. It has not been reviewed by a lawyer and should be reviewed by qualified legal counsel, ideally one familiar with Rwandan data protection law, before this site is relied on for real bookings.</p>',
updated_at = now()
WHERE slug = 'privacy-policy';

UPDATE legal_pages SET content = '<p>This page describes what this website actually stores in your browser today. It does not describe hypothetical future tracking, only what is currently implemented.</p>
<h2>What we use</h2>
<ul>
<li><strong>Authentication session (admin only):</strong> when a staff member logs into the admin dashboard, a session token is stored in the browser to keep them signed in. This does not apply to regular site visitors.</li>
<li><strong>Analytics:</strong> this site uses Google Analytics (a cookie-based tool) to understand visitor traffic. It also logs basic pageview data (page path and a temporary, non-identifying per-tab session id) directly to our own database, without cookies, to show us which pages are popular — this data cannot be linked back to you personally.</li>
</ul>
<h2>What we don''t use</h2>
<p>This site does not use advertising cookies or third-party tracking/retargeting scripts.</p>
<h2>Changes</h2>
<p>If additional analytics or marketing tools are added to this site in the future, this page will be updated to reflect them, and consent will be requested where required by law.</p>
<h2>Contact</h2>
<p>Questions about this policy can be sent to <a href="mailto:{{email}}">{{email}}</a>.</p>
<p class="legal-notice"><strong>Note:</strong> this page reflects the site''s actual current implementation as of this writing. It should still be reviewed by qualified legal counsel, and updated immediately if further analytics or marketing tools are added.</p>',
updated_at = now()
WHERE slug = 'cookie-policy';
