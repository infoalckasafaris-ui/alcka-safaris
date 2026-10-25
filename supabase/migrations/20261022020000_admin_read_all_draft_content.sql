-- Full-codebase audit for the same bug fixed for tours/tour_images in
-- 20261022010000: a table has an is_active/is_published column, a public
-- SELECT policy gated on it, but no separate admin SELECT policy — so a
-- signed-in admin can only ever see published/active rows, same as an
-- anonymous visitor. Any row an admin deactivates (or a draft that starts
-- out inactive) becomes permanently invisible to the admin UI itself: not
-- in the list, not editable, not reactivatable, not deletable through the
-- app.
--
-- Audited every table in the public schema for an is_active/is_published/
-- status-style column (information_schema.columns) and cross-referenced
-- every gated public SELECT policy (pg_policies) against whether an
-- admin-only SELECT policy already exists alongside it. Confirmed already
-- correct and left untouched: tours, tour_images (fixed in the previous
-- migration), services, team_members, testimonials, destinations,
-- blog_posts, blog_post_images. Confirmed not applicable (no visibility
-- gate on these): gallery (is_featured is a curation flag, not a
-- draft/publish gate — its own SELECT policy is unconditional),
-- tour_itinerary (unconditional SELECT, no per-row draft state).
--
-- Found missing the admin policy (fixed here): about_values, faqs,
-- home_features, home_stats (all is_active), and destination_images (the
-- same parent-gated-child pattern as tour_images, gated on
-- destinations.is_active).
--
-- Safety: purely additive (DROP POLICY IF EXISTS + CREATE POLICY, same
-- idempotent pattern used throughout this project). Does not alter any
-- existing public-read policy, so public/anonymous visibility is
-- completely unchanged — this only adds visibility for authenticated
-- admins. Does not touch INSERT/UPDATE/DELETE policies, which were
-- already correctly scoped to is_admin() with no active-only restriction
-- on every one of these tables (an admin could already edit/delete an
-- inactive row if they could find it — this migration is what lets them
-- find it).

DROP POLICY IF EXISTS "admin_read_all_about_values" ON about_values;
CREATE POLICY "admin_read_all_about_values" ON about_values FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_read_all_faqs" ON faqs;
CREATE POLICY "admin_read_all_faqs" ON faqs FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_read_all_home_features" ON home_features;
CREATE POLICY "admin_read_all_home_features" ON home_features FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_read_all_home_stats" ON home_stats;
CREATE POLICY "admin_read_all_home_stats" ON home_stats FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_read_all_destination_images" ON destination_images;
CREATE POLICY "admin_read_all_destination_images" ON destination_images FOR SELECT
  TO authenticated USING (public.is_admin());
