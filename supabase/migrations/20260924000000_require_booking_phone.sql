/*
# Require a phone number on bookings

## Why
The client wants phone number to be a required field when a customer
submits a booking inquiry, so the sales team always has a way to reach
them by phone in addition to email. The application layer (src/pages/
Booking.tsx, src/lib/types.ts BookingInsert) now enforces this too - this
migration backs it with a real database constraint so it holds regardless
of which client inserts a row.

## Safety
Checked the live `bookings` table before writing this: it currently has
zero rows, so adding NOT NULL cannot violate any existing record. If that
were not the case, existing rows would need a backfill (or the constraint
would need to be skipped) before this could run safely.
*/

ALTER TABLE bookings ALTER COLUMN phone SET NOT NULL;
