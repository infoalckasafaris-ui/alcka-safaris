/*
# Remove automatic admin escalation on signup

## Problem
`handle_new_admin()` was a SECURITY DEFINER trigger on auth.users that inserted
every new signup into `admins`, and `is_admin()` (used by nearly every RLS
policy) trusts membership in that table. Because the frontend previously
exposed a public /admin/register page — and because the anon key is public by
design, so anyone could call the Supabase signup API directly regardless of
what the frontend exposes — this meant ANY visitor could grant themselves full
admin access to every table and storage bucket with zero approval step.

## Fix
1. Drop the trigger and its function so new auth signups no longer become
   admins automatically. Admin accounts are now created manually: create the
   user in the Supabase Auth dashboard, then insert a matching row into
   `admins` yourself via the SQL editor (see below).
2. Defensively re-assert the correct bookings RLS policies by name, in case
   the earlier "public demo" migration (20260724182033_create_bookings_table)
   is what actually ended up live on this project. Safe to re-run either way.

## Manual step after running this migration
For each admin account you want, in the Supabase SQL editor:

  insert into public.admins (id, full_name, email)
  values ('<auth-user-uuid-from-dashboard>', 'Jane Doe', 'jane@example.com');

Also recommended (Supabase dashboard, not SQL): Authentication > Settings >
disable "Allow new users to sign up" if this project has no other legitimate
use for public signup, since the anon key allows calling the signup API
directly regardless of any frontend route.
*/

-- ============ REMOVE AUTO-ADMIN TRIGGER ============
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_admin();

-- ============ RE-ASSERT CORRECT BOOKINGS POLICIES ============
-- Defensive: drop the old "public demo" policies by name in case they are
-- still live from the very first migration, then re-create the admin-only
-- read/update/delete policies from the full schema migration.
DROP POLICY IF EXISTS "anon_select_bookings" ON bookings;
DROP POLICY IF EXISTS "anon_update_bookings" ON bookings;
DROP POLICY IF EXISTS "anon_delete_bookings" ON bookings;

DROP POLICY IF EXISTS "anon_insert_bookings" ON bookings;
CREATE POLICY "anon_insert_bookings" ON bookings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_bookings" ON bookings;
CREATE POLICY "admin_read_bookings" ON bookings FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_update_bookings" ON bookings;
CREATE POLICY "admin_update_bookings" ON bookings FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_bookings" ON bookings;
CREATE POLICY "admin_delete_bookings" ON bookings FOR DELETE
  TO authenticated USING (public.is_admin());
