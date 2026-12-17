-- Banner row for the new standalone "Our Services" page (/services), so it
-- is editable under Admin -> Page Heroes like the other banner-only pages.
-- The services list itself stays in the existing `services` table.
--
-- Safety: purely additive, fixed id, ON CONFLICT DO NOTHING. Safe to rerun.
INSERT INTO page_heroes (id, slug, hero_eyebrow, hero_title, hero_subtitle, hero_image_alt)
VALUES (
  '00000000-0000-0000-0000-000000000708',
  'services',
  'Our Services',
  'Everything you need for your Rwanda trip',
  'From airport pickup to private guides and transport — one trusted local team takes care of every detail.',
  'Safari vehicle on a Rwandan road'
)
ON CONFLICT (id) DO NOTHING;
