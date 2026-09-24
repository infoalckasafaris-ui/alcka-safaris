/*
# Add optional hero background video field

## Why
The client wants the homepage hero to support a background video instead
of (or alongside) the static hero image. Following the existing pattern
for every other home_content field, this is a plain admin-editable column
rather than a hardcoded asset. It is nullable and defaults to unset -
until an admin pastes a real hosted video URL in Admin -> Home -> Hero,
the site keeps rendering the existing hero image exactly as before.
*/

ALTER TABLE home_content ADD COLUMN IF NOT EXISTS hero_video_url text;
