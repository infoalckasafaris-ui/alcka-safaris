/*
# Add optional SEO override fields

## Why
The public site already has a working per-page SEO system (src/lib/seo.ts,
useMeta/useJsonLd) that computes a title/description from each record's
existing content (tagline, short description, excerpt). That's a reasonable
default, but a content admin has no way to override it for a specific tour,
destination, or post without editing code — e.g. writing a search-optimized
title that differs from the on-page heading. This adds nullable override
columns so the CMS can offer that control without changing the fallback
behavior for any existing content that doesn't set them.

## Scope
- tours, destinations, blog_posts: seo_title, seo_description (nullable —
  existing rows are unaffected, the frontend already computes a sensible
  default when these are null).
- settings: default_seo_title, default_seo_description, for pages that have
  no dedicated record of their own (e.g. About, Contact).

Purely additive: no existing column is changed, no data is touched, no
table is created or dropped.
*/

ALTER TABLE tours
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text;

ALTER TABLE destinations
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text;

ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text;

ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS default_seo_title text,
  ADD COLUMN IF NOT EXISTS default_seo_description text;
