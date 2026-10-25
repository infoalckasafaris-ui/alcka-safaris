/*
# Add a storage bucket for uploaded videos (hero background video)

## Why
The admin needs to upload a hero background video file directly rather
than only pasting an externally-hosted URL. Following the exact pattern
used for every other asset bucket (tour-images, gallery, blog-images,
company-logo, destination-images, site-content): public read, admin-only
write via public.is_admin(), with server-side size/type limits enforced
by the Storage engine itself (not just client-side checks).

50MB is generous for a short, compressed hero clip - admins should still
compress footage before uploading; this is a ceiling, not a target.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('site-videos', 'site-videos', true, 52428800, ARRAY['video/mp4', 'video/webm'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public_read_site_videos" ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'site-videos');

CREATE POLICY "admin_insert_site_videos" ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'site-videos' AND public.is_admin());

CREATE POLICY "admin_update_site_videos" ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'site-videos' AND public.is_admin())
  WITH CHECK (bucket_id = 'site-videos' AND public.is_admin());

CREATE POLICY "admin_delete_site_videos" ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'site-videos' AND public.is_admin());
