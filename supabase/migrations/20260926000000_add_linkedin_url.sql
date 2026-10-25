/*
# Add LinkedIn to social links

## Why
Client asked for a LinkedIn button alongside the existing Facebook/
Instagram/Twitter/YouTube fields, following the exact same nullable,
optional pattern - unset by default, shown only once an admin adds a real
URL.
*/

ALTER TABLE settings ADD COLUMN IF NOT EXISTS linkedin_url text;
