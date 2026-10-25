-- Fixes a pre-existing gap found while adding the Museum & Heritage Sites
-- draft tour: the `tours` table's only SELECT policy
-- (public_read_active_tours) is scoped to is_active = true for BOTH anon
-- and authenticated roles — there was no admin-specific policy letting a
-- signed-in admin see inactive tours at all. In practice this meant the
-- "Active (visible on site)" checkbox in Admin -> Tours was a one-way
-- trip: once a tour was deactivated and saved, it vanished from the
-- admin's own tour list/counts too, with no way to find it again to
-- re-activate it — confirmed live (Admin Dashboard's "Total Tours" count
-- only reflected active tours, not all of them).
--
-- Same fix already applied to page_heroes/services earlier in this round:
-- an additional admin-only SELECT policy, OR'd with the existing public
-- one by Postgres RLS, so admins see everything while the public site is
-- unaffected.
--
-- Safety: purely additive (DROP POLICY IF EXISTS + CREATE POLICY, same
-- idempotent pattern as every other migration in this project). Does not
-- alter the existing public_read_active_tours policy or any other table.

DROP POLICY IF EXISTS "admin_read_all_tours" ON tours;
CREATE POLICY "admin_read_all_tours" ON tours FOR SELECT
  TO authenticated USING (public.is_admin());

-- tour_images has the identical gap (its SELECT policy only shows images
-- belonging to an is_active = true tour), which would otherwise stop an
-- admin from managing photos on a draft/inactive tour like Museum &
-- Heritage Sites once any are uploaded.
DROP POLICY IF EXISTS "admin_read_all_tour_images" ON tour_images;
CREATE POLICY "admin_read_all_tour_images" ON tour_images FOR SELECT
  TO authenticated USING (public.is_admin());
