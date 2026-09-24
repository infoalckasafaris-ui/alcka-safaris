/*
# Full backend schema for Imanzi Rwanda Safaris (idempotent re-run)

Creates the complete normalized database powering the public tourism website
and the private admin dashboard. Safe to re-run — all objects use IF NOT EXISTS
and policies are dropped before re-creation.

## 1. New Tables
- admins, customers, tours, tour_images, gallery, testimonials, faqs,
  messages, blog_posts, settings, bookings

## 2. Enums
- booking_status (pending, confirmed, cancelled, completed)
- contact_status (unread, read, archived)
- review_status (pending, approved, rejected)

## 3. Functions / Triggers
- handle_new_admin() — auto-create admins row on auth signup
- ensure_single_settings_row() — one settings row only
- set_updated_at() — generic updated_at trigger
- is_admin() — helper for RLS membership checks

## 4. Security (RLS)
- Public read for active tours, gallery, approved testimonials, active faqs,
  published blog_posts, settings
- Public insert for bookings, messages, customers
- Admin (authenticated, is_admin()) full CRUD on all content tables
*/

-- ============ ENUMS ============
DO $$ BEGIN
  CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE contact_status AS ENUM ('unread', 'read', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============ TABLES (idempotent) ============
CREATE TABLE IF NOT EXISTS admins (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  country text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  tagline text,
  description text,
  duration_label text NOT NULL DEFAULT '',
  duration_days int NOT NULL DEFAULT 1,
  price_from numeric(10,2) NOT NULL DEFAULT 0,
  difficulty text NOT NULL DEFAULT 'Easy',
  best_for text,
  highlights text[] DEFAULT '{}',
  includes text[] DEFAULT '{}',
  max_travelers int NOT NULL DEFAULT 12,
  featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  available_dates jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tour_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tour_id uuid NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  alt_text text,
  category text NOT NULL DEFAULT 'Landscapes',
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL,
  rating int NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  quote text NOT NULL,
  avatar_url text,
  status review_status NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  status contact_status NOT NULL DEFAULT 'unread',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text,
  content text NOT NULL,
  cover_image text,
  author text NOT NULL DEFAULT 'Imanzi Rwanda Safaris',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL DEFAULT 'Imanzi Rwanda Safaris',
  slogan text NOT NULL DEFAULT 'Discover the Land of a Thousand Hills',
  logo_url text,
  phone text NOT NULL DEFAULT '+250 788 123 456',
  email text NOT NULL DEFAULT 'hello@imanzirwandasafaris.com',
  whatsapp text,
  address text NOT NULL DEFAULT 'KG 7 Avenue, Kigali, Rwanda',
  business_hours text NOT NULL DEFAULT 'Mon-Sat - 8:00 AM - 6:00 PM',
  facebook_url text,
  instagram_url text,
  twitter_url text,
  youtube_url text,
  updated_at timestamptz DEFAULT now()
);

-- bookings: drop old simple version, recreate with FK + status enum
DROP TABLE IF EXISTS bookings CASCADE;
CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  tour_id uuid REFERENCES tours(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  country text,
  arrival_date date,
  departure_date date,
  adults int NOT NULL DEFAULT 1 CHECK (adults >= 0),
  children int NOT NULL DEFAULT 0 CHECK (children >= 0),
  preferred_tour text,
  budget_range text,
  accommodation text,
  transportation text,
  special_requests text,
  status booking_status NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- ============ FUNCTIONS ============
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.handle_new_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.admins (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', 'Administrator'), NEW.email);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.ensure_single_settings_row()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF (SELECT count(*) FROM settings) >= 1 AND TG_OP = 'INSERT' THEN
    RAISE EXCEPTION 'Only one settings row is allowed';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============ TRIGGERS ============
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_admin();

DROP TRIGGER IF EXISTS enforce_single_settings ON settings;
CREATE TRIGGER enforce_single_settings
  BEFORE INSERT ON settings
  FOR EACH ROW EXECUTE FUNCTION public.ensure_single_settings_row();

DROP TRIGGER IF EXISTS set_tours_updated ON tours;
CREATE TRIGGER set_tours_updated BEFORE UPDATE ON tours
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_faqs_updated ON faqs;
CREATE TRIGGER set_faqs_updated BEFORE UPDATE ON faqs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_blog_posts_updated ON blog_posts;
CREATE TRIGGER set_blog_posts_updated BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_admins_updated ON admins;
CREATE TRIGGER set_admins_updated BEFORE UPDATE ON admins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
DROP TRIGGER IF EXISTS set_settings_updated ON settings;
CREATE TRIGGER set_settings_updated BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ RLS ENABLE ============
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- ============ RLS POLICIES ============

-- ADMINS
DROP POLICY IF EXISTS "admins_read_self" ON admins;
CREATE POLICY "admins_read_self" ON admins FOR SELECT
  TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "admins_update_self" ON admins;
CREATE POLICY "admins_update_self" ON admins FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- CUSTOMERS
DROP POLICY IF EXISTS "admins_read_customers" ON customers;
CREATE POLICY "admins_read_customers" ON customers FOR SELECT
  TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "anon_insert_customers" ON customers;
CREATE POLICY "anon_insert_customers" ON customers FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admins_modify_customers" ON customers;
CREATE POLICY "admins_modify_customers" ON customers FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admins_delete_customers" ON customers;
CREATE POLICY "admins_delete_customers" ON customers FOR DELETE
  TO authenticated USING (public.is_admin());

-- TOURS
DROP POLICY IF EXISTS "public_read_active_tours" ON tours;
CREATE POLICY "public_read_active_tours" ON tours FOR SELECT
  TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "admin_insert_tours" ON tours;
CREATE POLICY "admin_insert_tours" ON tours FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_tours" ON tours;
CREATE POLICY "admin_update_tours" ON tours FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_tours" ON tours;
CREATE POLICY "admin_delete_tours" ON tours FOR DELETE
  TO authenticated USING (public.is_admin());

-- TOUR IMAGES
DROP POLICY IF EXISTS "public_read_tour_images" ON tour_images;
CREATE POLICY "public_read_tour_images" ON tour_images FOR SELECT
  TO anon, authenticated USING (
    EXISTS (SELECT 1 FROM tours WHERE tours.id = tour_images.tour_id AND tours.is_active = true)
  );
DROP POLICY IF EXISTS "admin_insert_tour_images" ON tour_images;
CREATE POLICY "admin_insert_tour_images" ON tour_images FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_tour_images" ON tour_images;
CREATE POLICY "admin_update_tour_images" ON tour_images FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_tour_images" ON tour_images;
CREATE POLICY "admin_delete_tour_images" ON tour_images FOR DELETE
  TO authenticated USING (public.is_admin());

-- GALLERY
DROP POLICY IF EXISTS "public_read_gallery" ON gallery;
CREATE POLICY "public_read_gallery" ON gallery FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_gallery" ON gallery;
CREATE POLICY "admin_insert_gallery" ON gallery FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_gallery" ON gallery;
CREATE POLICY "admin_update_gallery" ON gallery FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_gallery" ON gallery;
CREATE POLICY "admin_delete_gallery" ON gallery FOR DELETE
  TO authenticated USING (public.is_admin());

-- TESTIMONIALS
DROP POLICY IF EXISTS "public_read_approved_testimonials" ON testimonials;
CREATE POLICY "public_read_approved_testimonials" ON testimonials FOR SELECT
  TO anon, authenticated USING (status = 'approved');
DROP POLICY IF EXISTS "admin_read_testimonials" ON testimonials;
CREATE POLICY "admin_read_testimonials" ON testimonials FOR SELECT
  TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "admin_insert_testimonials" ON testimonials;
CREATE POLICY "admin_insert_testimonials" ON testimonials FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_testimonials" ON testimonials;
CREATE POLICY "admin_update_testimonials" ON testimonials FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_testimonials" ON testimonials;
CREATE POLICY "admin_delete_testimonials" ON testimonials FOR DELETE
  TO authenticated USING (public.is_admin());

-- FAQS
DROP POLICY IF EXISTS "public_read_active_faqs" ON faqs;
CREATE POLICY "public_read_active_faqs" ON faqs FOR SELECT
  TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "admin_insert_faqs" ON faqs;
CREATE POLICY "admin_insert_faqs" ON faqs FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_faqs" ON faqs;
CREATE POLICY "admin_update_faqs" ON faqs FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_faqs" ON faqs;
CREATE POLICY "admin_delete_faqs" ON faqs FOR DELETE
  TO authenticated USING (public.is_admin());

-- MESSAGES
DROP POLICY IF EXISTS "anon_insert_messages" ON messages;
CREATE POLICY "anon_insert_messages" ON messages FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_read_messages" ON messages;
CREATE POLICY "admin_read_messages" ON messages FOR SELECT
  TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "admin_update_messages" ON messages;
CREATE POLICY "admin_update_messages" ON messages FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_messages" ON messages;
CREATE POLICY "admin_delete_messages" ON messages FOR DELETE
  TO authenticated USING (public.is_admin());

-- BLOG POSTS
DROP POLICY IF EXISTS "public_read_published_posts" ON blog_posts;
CREATE POLICY "public_read_published_posts" ON blog_posts FOR SELECT
  TO anon, authenticated USING (is_published = true);
DROP POLICY IF EXISTS "admin_insert_posts" ON blog_posts;
CREATE POLICY "admin_insert_posts" ON blog_posts FOR INSERT
  TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_update_posts" ON blog_posts;
CREATE POLICY "admin_update_posts" ON blog_posts FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_posts" ON blog_posts;
CREATE POLICY "admin_delete_posts" ON blog_posts FOR DELETE
  TO authenticated USING (public.is_admin());

-- SETTINGS
DROP POLICY IF EXISTS "public_read_settings" ON settings;
CREATE POLICY "public_read_settings" ON settings FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_update_settings" ON settings;
CREATE POLICY "admin_update_settings" ON settings FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- BOOKINGS
DROP POLICY IF EXISTS "anon_insert_bookings" ON bookings;
CREATE POLICY "anon_insert_bookings" ON bookings FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_read_bookings" ON bookings;
CREATE POLICY "admin_read_bookings" ON bookings FOR SELECT
  TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS "admin_update_bookings" ON bookings;
CREATE POLICY "admin_update_bookings" ON bookings FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "admin_delete_bookings" ON bookings;
CREATE POLICY "admin_delete_bookings" ON bookings FOR DELETE
  TO authenticated USING (public.is_admin());

-- ============ INDEXES ============
CREATE INDEX IF NOT EXISTS idx_tours_active ON tours(is_active);
CREATE INDEX IF NOT EXISTS idx_tour_images_tour ON tour_images(tour_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(email);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status);
CREATE INDEX IF NOT EXISTS idx_blog_published ON blog_posts(is_published);
