/*
# Harden existing SECURITY DEFINER functions

## Problem 1: unpinned search_path
Neither `public.is_admin()` nor `public.link_booking_customer()` set an
explicit `search_path`. Both are SECURITY DEFINER, meaning they execute with
the privileges of the function's owner regardless of who calls them. Every
object reference inside both functions is already schema-qualified
(`public.admins`, `public.customers`), so there is no exploitable hijack
today — but an unpinned search_path on a privilege-elevating function is
exactly the setup that turns a future, innocuous edit (an unqualified table
or column reference) into a privilege-escalation bug. This is also what
Supabase's own security advisor flags as "Function Search Path Mutable."
Fixing it now costs nothing and removes the footgun permanently.

## Problem 2: client-controllable customer_id on bookings
`link_booking_customer()` only resolves `customer_id` server-side
`IF NEW.customer_id IS NOT NULL` — i.e. it trusts a pre-set value instead of
always deriving it from the submitted email. The frontend never sends this
field (see src/lib/api/bookings.ts), but nothing at the database layer stops
a request made directly against the REST API from setting an arbitrary
customer_id, misattributing a booking to someone else's customer record. No
current admin flow legitimately needs to pre-set it, so this branch has no
real caller and is pure attack surface. The fix removes the early return so
the server always derives the correct link, ignoring whatever the client
sent.

## What this migration does NOT do
- Does not touch or drop any table, row, or existing data.
- Does not alter RLS policies (unchanged: anon insert-only, admin-only
  read/update/delete on bookings and customers).
- Does not duplicate or re-run any already-applied migration — it only
  redefines two functions in place via CREATE OR REPLACE, which is safe to
  run any number of times.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.link_booking_customer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  existing_id uuid;
BEGIN
  -- Always derive customer_id server-side from the submitted email — never
  -- trust a client-supplied value, since no legitimate caller pre-sets it
  -- and honoring one would let a request misattribute a booking to an
  -- arbitrary customer record.
  INSERT INTO public.customers (full_name, email, phone, country)
  VALUES (NEW.full_name, NEW.email, NEW.phone, NEW.country)
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO existing_id;

  IF existing_id IS NULL THEN
    SELECT id INTO existing_id FROM public.customers WHERE email = NEW.email;
  END IF;

  NEW.customer_id := existing_id;
  RETURN NEW;
END;
$$;
