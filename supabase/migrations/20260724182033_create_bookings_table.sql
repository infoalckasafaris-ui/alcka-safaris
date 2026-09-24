/*
# Create bookings table for tour inquiries

1. New Tables
- `bookings`
  - `id` (uuid, primary key)
  - `full_name` (text, not null) — visitor's full name
  - `email` (text, not null) — visitor's email
  - `phone` (text) — phone number
  - `country` (text) — country of residence
  - `arrival_date` (date) — planned arrival
  - `departure_date` (date) — planned departure
  - `adults` (int, default 1) — number of adult travelers
  - `children` (int, default 0) — number of child travelers
  - `preferred_tour` (text) — selected tour package
  - `budget_range` (text) — selected budget tier
  - `accommodation` (text) — accommodation preference
  - `transportation` (text) — transportation preference
  - `special_requests` (text) — free-form notes
  - `status` (text, default 'pending') — inquiry status
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `bookings`.
- This is a single-tenant, no-auth app: the booking form is public.
- Allow anon + authenticated INSERT (anyone can submit an inquiry).
- Allow anon + authenticated SELECT/UPDATE/DELETE so a future admin tool can manage inquiries.
- Documenting that data is intentionally shared/public for this demo tour site.
*/

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  country text,
  arrival_date date,
  departure_date date,
  adults int NOT NULL DEFAULT 1,
  children int NOT NULL DEFAULT 0,
  preferred_tour text,
  budget_range text,
  accommodation text,
  transportation text,
  special_requests text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_bookings" ON bookings;
CREATE POLICY "anon_select_bookings" ON bookings FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_bookings" ON bookings;
CREATE POLICY "anon_insert_bookings" ON bookings FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_bookings" ON bookings;
CREATE POLICY "anon_update_bookings" ON bookings FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_bookings" ON bookings;
CREATE POLICY "anon_delete_bookings" ON bookings FOR DELETE
TO anon, authenticated USING (true);
