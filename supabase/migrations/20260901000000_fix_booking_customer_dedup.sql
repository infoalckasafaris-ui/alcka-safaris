/*
# Fix customer de-duplication on booking submission

## Problem
`createBooking()` (src/lib/api/bookings.ts) tried to look up an existing
`customers` row by email before deciding whether to insert a new one, so
repeat visitors wouldn't get a duplicate customer record. But that lookup
runs as the anonymous public role, and `customers` has no anon SELECT policy
(intentionally — it holds name/phone/country and should not be publicly
readable). RLS silently returns zero rows rather than erroring, so the
lookup ALWAYS came back empty and a new customer row was inserted on every
single booking, regardless of whether that email had booked before. This
directly inflated the "Customers" stat on the admin dashboard, which counts
rows in this table.

## Fix
Move the dedup logic server-side, where it belongs (it's a data-integrity
concern, not a UI concern) via a SECURITY DEFINER trigger that runs with
elevated privileges and can actually see existing rows regardless of the
caller's RLS grants:
1. A unique constraint on customers.email so "the same person" has one
   canonical row.
2. A BEFORE INSERT trigger on bookings that resolves (or creates) the
   matching customers row and sets NEW.customer_id — the frontend no longer
   needs to manage this at all.
*/

-- Existing rows may already contain duplicates from the broken client-side
-- logic; keep the earliest row per email and drop the rest before adding
-- the constraint, so this migration is safe to run against a live project.
DELETE FROM customers a USING customers b
  WHERE a.email = b.email AND a.created_at > b.created_at;

ALTER TABLE customers ADD CONSTRAINT customers_email_key UNIQUE (email);

CREATE OR REPLACE FUNCTION public.link_booking_customer()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  existing_id uuid;
BEGIN
  IF NEW.customer_id IS NOT NULL THEN
    RETURN NEW;
  END IF;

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

DROP TRIGGER IF EXISTS link_booking_customer_trigger ON bookings;
CREATE TRIGGER link_booking_customer_trigger
  BEFORE INSERT ON bookings
  FOR EACH ROW EXECUTE FUNCTION public.link_booking_customer();
