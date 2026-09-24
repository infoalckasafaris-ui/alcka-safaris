/*
# Storage bucket for destination gallery images

Mirrors the existing tour-images / gallery / blog-images buckets
(supabase/migrations/20260724214902_create_storage_policies.sql and
20260831000100_harden_storage_buckets.sql): public read, admin-only write via
is_admin(), and the same real server-side JPEG/PNG/WEBP + 8MB enforcement —
not just a frontend file-picker hint.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('destination-images', 'destination-images', true, 8388608, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "public_read_destination_images_bucket" ON storage.objects;
CREATE POLICY "public_read_destination_images_bucket" ON storage.objects FOR SELECT
  TO anon, authenticated USING (bucket_id = 'destination-images');

DROP POLICY IF EXISTS "admin_insert_destination_images_bucket" ON storage.objects;
CREATE POLICY "admin_insert_destination_images_bucket" ON storage.objects FOR INSERT
  TO authenticated WITH CHECK (bucket_id = 'destination-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_destination_images_bucket" ON storage.objects;
CREATE POLICY "admin_update_destination_images_bucket" ON storage.objects FOR UPDATE
  TO authenticated USING (bucket_id = 'destination-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'destination-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_destination_images_bucket" ON storage.objects;
CREATE POLICY "admin_delete_destination_images_bucket" ON storage.objects FOR DELETE
  TO authenticated USING (bucket_id = 'destination-images' AND public.is_admin());
