-- Fix one live testimonial row still mentioning the old "Imanzi" brand
-- name. This was seeded by the original 20260724214834 migration before
-- the Alcka Safaris rebrand and was never updated since - it is real,
-- currently-displayed public content (the Home page testimonials section),
-- not a historical record, so it needs to change even though the original
-- seed migration itself is left untouched.
--
-- Safety: a single targeted UPDATE keyed on the exact existing quote text,
-- so it only ever touches this one row and is a no-op if already fixed or
-- if the admin has since rewritten this testimonial some other way.

UPDATE testimonials
SET quote = 'Beautiful people, incredible landscapes, unforgettable memories. Alcka Safaris turned our dream Rwanda trip into a flawless reality.'
WHERE name = 'Sarah'
  AND quote = 'Beautiful people, incredible landscapes, unforgettable memories. Imanzi turned our dream Rwanda trip into a flawless reality.';
