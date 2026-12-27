-- 0001_schema.sql
-- Complete relational schema for the Bengali Architecture Portfolio.
-- Privacy note: No raw visitor IPs are stored anywhere. visitor_hash and key_hash
-- hold salted SHA-256 hashes computed on the server.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared trigger helper for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. profiles (linked to Supabase auth.users)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Prevent non-admin users from escalating or modifying their own role
CREATE OR REPLACE FUNCTION public.prevent_role_self_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF auth.role() = 'service_role' THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Changing user role is not permitted via client request.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_prevent_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_change();

-- Auto-create a profile row (role = 'user') when a new auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. site_settings (singleton row, id = 1)
CREATE TABLE public.site_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_name text NOT NULL DEFAULT 'আর্কিটেকচার পোর্টফোলিও',
  owner_name text NOT NULL DEFAULT 'MR. shithel',
  logo_url text,
  favicon_url text,
  profile_image_url text,
  hero_heading text NOT NULL DEFAULT 'আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন',
  hero_description text NOT NULL DEFAULT '',
  hero_image_url text,
  experience_text text NOT NULL DEFAULT '৫+ বছরের অভিজ্ঞতা',
  headline text NOT NULL DEFAULT 'ARCHITECT, VISUALIZER, AND RENDER EXPERT',
  about_bio text NOT NULL DEFAULT '',
  about_background text NOT NULL DEFAULT '',
  about_approach text NOT NULL DEFAULT '',
  skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  location text NOT NULL DEFAULT 'বাংলাদেশ',
  availability text NOT NULL DEFAULT 'ফ্রিল্যান্স ও ফুল-টাইম',
  email text,
  phone text,
  whatsapp_number text,
  behance_url text,
  fiverr_url text,
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  nav_labels jsonb NOT NULL DEFAULT '{}'::jsonb,
  homepage_sections jsonb NOT NULL DEFAULT '[
    {"key":"hero","enabled":true},
    {"key":"projects","enabled":true},
    {"key":"services","enabled":true},
    {"key":"pricing","enabled":true},
    {"key":"about","enabled":true},
    {"key":"testimonials","enabled":true},
    {"key":"contact_cta","enabled":true}
  ]'::jsonb,
  theme_colors jsonb NOT NULL DEFAULT '{
    "primary":"#284b63",
    "accent":"#3c6e71",
    "dark":"#353535",
    "muted":"#d9d9d9"
  }'::jsonb CHECK (
    jsonb_typeof(theme_colors) = 'object'
    AND (theme_colors ->> 'primary') ~ '^#[0-9a-fA-F]{6}$'
    AND (theme_colors ->> 'accent')  ~ '^#[0-9a-fA-F]{6}$'
    AND (theme_colors ->> 'dark')    ~ '^#[0-9a-fA-F]{6}$'
    AND (theme_colors ->> 'muted')   ~ '^#[0-9a-fA-F]{6}$'
  ),
  footer_text text NOT NULL DEFAULT '',
  copyright_text text NOT NULL DEFAULT '',
  seo_title text NOT NULL DEFAULT 'আর্কিটেকচার পোর্টফোলিও',
  seo_description text NOT NULL DEFAULT 'আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন পোর্টফোলিও।',
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. professional_titles (ADDENDUM: fully admin CRUD, never hardcoded)
CREATE TABLE public.professional_titles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_bn text NOT NULL,
  title_en text,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_professional_titles_visible_order
  ON public.professional_titles (is_visible, sort_order);

CREATE TRIGGER trg_professional_titles_updated_at
  BEFORE UPDATE ON public.professional_titles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. pages (optional CMS-editable page content overrides)
CREATE TABLE public.pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  seo_title text,
  seo_description text,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. media_files (WebP max 2000px + thumbnail metadata)
CREATE TABLE public.media_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_path text NOT NULL UNIQUE,
  thumb_path text,
  public_url text NOT NULL,
  thumb_url text,
  file_name text NOT NULL,
  mime_type text NOT NULL CHECK (mime_type IN ('image/webp', 'image/jpeg', 'image/png')),
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  size_bytes integer CHECK (size_bytes IS NULL OR size_bytes >= 0),
  alt_text text NOT NULL DEFAULT '',
  uploaded_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_media_files_created_at ON public.media_files (created_at DESC);

-- 6. project_categories
CREATE TABLE public.project_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  description text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_project_categories_order ON public.project_categories (sort_order);

-- 7. projects (English slugs, initial_view_count = 100, initial_rating = 4.75)
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  category_id uuid REFERENCES public.project_categories (id) ON DELETE SET NULL,
  short_description text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  location text,
  design_type text,
  completion_date date,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  cover_image_url text,
  cover_thumb_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_featured boolean NOT NULL DEFAULT false,
  initial_view_count integer NOT NULL DEFAULT 100 CHECK (initial_view_count >= 0),
  actual_view_count integer NOT NULL DEFAULT 0 CHECK (actual_view_count >= 0),
  initial_rating numeric(3, 2) NOT NULL DEFAULT 4.75 CHECK (initial_rating >= 1.00 AND initial_rating <= 5.00),
  seo_title text,
  seo_description text,
  sort_order integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_projects_status_featured_order
  ON public.projects (status, is_featured, sort_order, created_at DESC);
CREATE INDEX idx_projects_category ON public.projects (category_id);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. project_images
CREATE TABLE public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  media_file_id uuid REFERENCES public.media_files (id) ON DELETE SET NULL,
  image_url text NOT NULL,
  thumb_url text,
  alt_text text NOT NULL DEFAULT '',
  is_cover boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_project_images_project_order
  ON public.project_images (project_id, sort_order);

-- 9. project_views (salted hash only, 24h dedup window checked on server)
CREATE TABLE public.project_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  visitor_hash text NOT NULL CHECK (char_length(visitor_hash) >= 32),
  viewed_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_project_views_dedup
  ON public.project_views (project_id, visitor_hash, viewed_at DESC);

-- 10. project_ratings (1-5 stars; star-only auto-approved via server route)
CREATE TABLE public.project_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  visitor_hash text NOT NULL CHECK (char_length(visitor_hash) >= 32),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_project_ratings_project_status
  ON public.project_ratings (project_id, status);
CREATE INDEX idx_project_ratings_visitor
  ON public.project_ratings (project_id, visitor_hash, created_at DESC);

-- 11. project_comments (no email/login; defaults to 'অজ্ঞাত দর্শক' & 'pending')
CREATE TABLE public.project_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  rating_id uuid REFERENCES public.project_ratings (id) ON DELETE SET NULL,
  author_name text NOT NULL DEFAULT 'অজ্ঞাত দর্শক',
  comment text NOT NULL CHECK (char_length(trim(comment)) > 0),
  visitor_hash text NOT NULL CHECK (char_length(visitor_hash) >= 32),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_project_comments_project_status
  ON public.project_comments (project_id, status, created_at DESC);

CREATE TRIGGER trg_project_comments_updated_at
  BEFORE UPDATE ON public.project_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 12. services
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  description text NOT NULL DEFAULT '',
  image_url text,
  thumb_url text,
  icon text,
  starting_price numeric(12, 2) CHECK (starting_price IS NULL OR starting_price >= 0),
  related_category_id uuid REFERENCES public.project_categories (id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_services_active_order ON public.services (is_active, sort_order);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 13. pricing_packages (BDT ৳)
CREATE TABLE public.pricing_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price_bdt numeric(12, 2) NOT NULL CHECK (price_bdt >= 0),
  short_description text NOT NULL DEFAULT '',
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  revisions text NOT NULL DEFAULT '',
  delivery_time text NOT NULL DEFAULT '',
  image_url text,
  thumb_url text,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_pricing_packages_active_order
  ON public.pricing_packages (is_active, is_featured, sort_order);

CREATE TRIGGER trg_pricing_packages_updated_at
  BEFORE UPDATE ON public.pricing_packages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. testimonials
CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_designation text,
  content text NOT NULL,
  client_image_url text,
  rating smallint CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  is_published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_testimonials_published_order
  ON public.testimonials (is_published, sort_order, created_at DESC);

CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 15. contact_messages (strictly private; written only via validated server route)
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_contact_messages_status_created
  ON public.contact_messages (status, created_at DESC);

-- 16. rate_limit_events (salted hash keys only; no raw IP stored)
CREATE TABLE public.rate_limit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  key_hash text NOT NULL CHECK (char_length(key_hash) >= 32),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_rate_limit_events_lookup
  ON public.rate_limit_events (action, key_hash, created_at DESC);
