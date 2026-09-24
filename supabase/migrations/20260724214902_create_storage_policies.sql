/*
# Storage policies for image uploads

## Buckets (already created)
- tour-images (public)
- gallery (public)
- blog-images (public)
- company-logo (public)

## Policies
- Public can read (SELECT) all bucket objects
- Authenticated admins can create/update/delete objects in all buckets
  (membership checked via is_admin())
*/

-- Tour images bucket
DROP POLICY IF EXISTS "public_read_tour_images_bucket" ON storage.objects;
CREATE POLICY "public_read_tour_images_bucket" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'tour-images');

DROP POLICY IF EXISTS "admin_upload_tour_images" ON storage.objects;
CREATE POLICY "admin_upload_tour_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'tour-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_tour_images" ON storage.objects;
CREATE POLICY "admin_update_tour_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'tour-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'tour-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_tour_images" ON storage.objects;
CREATE POLICY "admin_delete_tour_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'tour-images' AND public.is_admin());

-- Gallery bucket
DROP POLICY IF EXISTS "public_read_gallery_bucket" ON storage.objects;
CREATE POLICY "public_read_gallery_bucket" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'gallery');

DROP POLICY IF EXISTS "admin_upload_gallery" ON storage.objects;
CREATE POLICY "admin_upload_gallery" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'gallery' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_gallery" ON storage.objects;
CREATE POLICY "admin_update_gallery" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'gallery' AND public.is_admin())
  WITH CHECK (bucket_id = 'gallery' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_gallery" ON storage.objects;
CREATE POLICY "admin_delete_gallery" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'gallery' AND public.is_admin());

-- Blog images bucket
DROP POLICY IF EXISTS "public_read_blog_images" ON storage.objects;
CREATE POLICY "public_read_blog_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'blog-images');

DROP POLICY IF EXISTS "admin_upload_blog_images" ON storage.objects;
CREATE POLICY "admin_upload_blog_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'blog-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_blog_images" ON storage.objects;
CREATE POLICY "admin_update_blog_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'blog-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'blog-images' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_blog_images" ON storage.objects;
CREATE POLICY "admin_delete_blog_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'blog-images' AND public.is_admin());

-- Company logo bucket
DROP POLICY IF EXISTS "public_read_logo" ON storage.objects;
CREATE POLICY "public_read_logo" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'company-logo');

DROP POLICY IF EXISTS "admin_upload_logo" ON storage.objects;
CREATE POLICY "admin_upload_logo" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'company-logo' AND public.is_admin());

DROP POLICY IF EXISTS "admin_update_logo" ON storage.objects;
CREATE POLICY "admin_update_logo" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'company-logo' AND public.is_admin())
  WITH CHECK (bucket_id = 'company-logo' AND public.is_admin());

DROP POLICY IF EXISTS "admin_delete_logo" ON storage.objects;
CREATE POLICY "admin_delete_logo" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'company-logo' AND public.is_admin());
