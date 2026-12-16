-- Package pricing + richer day-by-day itinerary (Wayfarer-style layout).
--
-- tours:
--   price_from already exists (numeric, default 0) but was never shown.
--   It still holds placeholder values from the original template seed, so
--   prices stay HIDDEN until an admin enters the real price and ticks
--   "Show price on website" (show_price) for that tour.
--   sale_price   - optional discounted price; when set and lower than
--                  price_from the site shows a "Sale!" badge and strikes
--                  through the original price.
--   what_to_pack - bullet list, same shape as highlights/includes.
--   best_time    - free text "Best time to visit" section.
--
-- tour_itinerary (per day):
--   subtitle   - short bold line under the day title.
--   highlights - bullet list for that day.
--   overnight  - "Overnight:" line (lodge / hotel / "End of tour").
--
-- Safety: purely additive (ADD COLUMN IF NOT EXISTS). Safe to run twice.

ALTER TABLE tours
  ADD COLUMN IF NOT EXISTS sale_price numeric(10,2),
  ADD COLUMN IF NOT EXISTS show_price boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS what_to_pack text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS best_time text;

ALTER TABLE tour_itinerary
  ADD COLUMN IF NOT EXISTS subtitle text,
  ADD COLUMN IF NOT EXISTS highlights text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS overnight text;

-- Terms & Conditions said "We do not publish fixed prices on this site",
-- which is no longer true. Swap only that sentence, and only if the admin
-- has not already rewritten it (replace() is a no-op when it's absent).
UPDATE legal_pages
SET content = replace(content, '<p>We do not publish fixed prices on this site. Every trip is quoted individually based on group size, season, and the itinerary you agree on with our team.</p>', '<p>Prices shown on this site are in US dollars, per person, and are a guide: the final price may change with group size, season, accommodation choice, and permit availability. Tours shown as "Price on request" are quoted individually. Your price is confirmed in writing by our team before any payment is made.</p>'),
    updated_at = now()
WHERE slug = 'terms-conditions'
  AND position('<p>We do not publish fixed prices on this site. Every trip is quoted individually based on group size, season, and the itinerary you agree on with our team.</p>' in content) > 0;
