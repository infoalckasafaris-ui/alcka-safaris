/*
# Harden storage buckets: real server-side file type + size limits

## Problem
The only upload restriction previously in place was a frontend file-picker
accept hint on <input type="file"> elements. That is a UI hint only — it does not
stop a request made directly against the Supabase Storage API with a
different Content-Type or a large payload. Bucket-level policies
(20260724214902_create_storage_policies.sql) correctly restrict *who* can
upload (authenticated admins only, via is_admin()), but placed no restriction
on *what* they can upload.

## Fix
Supabase Storage enforces `allowed_mime_types` and `file_size_limit` on
storage.buckets at the storage engine itself — this is genuine server-side
enforcement, independent of any frontend code, and applies even to a raw API
call carrying a valid admin session.

- tour-images / gallery / blog-images: JPEG/PNG/WEBP only, 8MB max
  (real photography needs headroom; SVG is deliberately excluded — an SVG can
  carry embedded scripts, and there is no legitimate need for vector uploads
  in a photo gallery/blog/tour context).
- company-logo: JPEG/PNG/WEBP only, 2MB max (a logo has no reason to be large).

Buckets are assumed to already exist (created via the Supabase dashboard per
the original storage-policies migration's header comment); the INSERT ...
ON CONFLICT DO NOTHING guards are just so this migration doesn't fail if run
against a fresh project where they don't exist yet.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('tour-images', 'tour-images', true),
  ('gallery', 'gallery', true),
  ('blog-images', 'blog-images', true),
  ('company-logo', 'company-logo', true)
ON CONFLICT (id) DO NOTHING;

UPDATE storage.buckets
SET file_size_limit = 8388608, -- 8MB
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id IN ('tour-images', 'gallery', 'blog-images');

UPDATE storage.buckets
SET file_size_limit = 2097152, -- 2MB
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
WHERE id = 'company-logo';
