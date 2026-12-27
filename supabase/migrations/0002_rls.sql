-- 0002_rls.sql
-- Security-hardened Row Level Security and explicit least-privilege GRANTs.
-- Every admin policy verifies public.is_admin() (SECURITY DEFINER, fixed search_path).
-- anon has ZERO write privileges and ZERO access to profiles, contact_messages,
-- project_views, or rate_limit_events.

-- Admin helper function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- Enable RLS on all 16 tables
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_titles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_views        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_ratings      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_comments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_packages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_events    ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- EXPLICIT LEAST-PRIVILEGE GRANTS / REVOKES
-- =========================================================================
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, anon, authenticated;

-- service_role: full server-side access (SUPABASE_SECRET_KEY only)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- anon: SELECT ONLY on public-facing tables (RLS filters rows strictly).
-- NO privileges at all on profiles, contact_messages, project_views, rate_limit_events.
GRANT SELECT ON
  public.site_settings,
  public.professional_titles,
  public.pages,
  public.media_files,
  public.project_categories,
  public.projects,
  public.project_images,
  public.project_ratings,
  public.project_comments,
  public.services,
  public.pricing_packages,
  public.testimonials
TO anon;

-- authenticated: SELECT on public-facing tables + self-profile read/update (role locked)
-- Admin writes are enforced by RLS policies using public.is_admin().
GRANT SELECT, UPDATE (full_name) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.site_settings,
  public.professional_titles,
  public.pages,
  public.media_files,
  public.project_categories,
  public.projects,
  public.project_images,
  public.project_ratings,
  public.project_comments,
  public.services,
  public.pricing_packages,
  public.testimonials
TO authenticated;

GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT SELECT, DELETE ON public.project_views TO authenticated;
-- rate_limit_events stays server-only (service_role)

-- =========================================================================
-- RLS POLICIES
-- =========================================================================

-- 1. profiles
CREATE POLICY profiles_select_own_or_admin
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY profiles_update_own_non_role
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 2. site_settings (public read singleton; admin write)
CREATE POLICY site_settings_public_read
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY site_settings_admin_all
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. professional_titles (public read visible; admin full control)
CREATE POLICY professional_titles_public_read
  ON public.professional_titles FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY professional_titles_admin_all
  ON public.professional_titles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 4. pages
CREATE POLICY pages_public_read
  ON public.pages FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY pages_admin_all
  ON public.pages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 5. media_files
CREATE POLICY media_files_public_read
  ON public.media_files FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY media_files_admin_all
  ON public.media_files FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 6. project_categories
CREATE POLICY project_categories_public_read
  ON public.project_categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY project_categories_admin_all
  ON public.project_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. projects (public reads only published)
CREATE POLICY projects_public_read
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

CREATE POLICY projects_admin_all
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 8. project_images (public reads only images of published projects)
CREATE POLICY project_images_public_read
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_images.project_id
        AND (p.status = 'published' OR public.is_admin())
    )
  );

CREATE POLICY project_images_admin_all
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 9. project_views (admin read/delete only; server inserts via service_role)
CREATE POLICY project_views_admin_select
  ON public.project_views FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY project_views_admin_delete
  ON public.project_views FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 10. project_ratings (public reads only approved ratings of published projects;
--     server handles inserts via service_role)
CREATE POLICY project_ratings_public_read
  ON public.project_ratings FOR SELECT
  TO anon, authenticated
  USING (
    (
      status = 'approved'
      AND EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_ratings.project_id
          AND p.status = 'published'
      )
    )
    OR public.is_admin()
  );

CREATE POLICY project_ratings_admin_all
  ON public.project_ratings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 11. project_comments (public reads only approved comments of published projects;
--     server handles inserts via service_role with status='pending')
CREATE POLICY project_comments_public_read
  ON public.project_comments FOR SELECT
  TO anon, authenticated
  USING (
    (
      status = 'approved'
      AND EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_comments.project_id
          AND p.status = 'published'
      )
    )
    OR public.is_admin()
  );

CREATE POLICY project_comments_admin_all
  ON public.project_comments FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 12. services
CREATE POLICY services_public_read
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY services_admin_all
  ON public.services FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 13. pricing_packages
CREATE POLICY pricing_packages_public_read
  ON public.pricing_packages FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY pricing_packages_admin_all
  ON public.pricing_packages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 14. testimonials
CREATE POLICY testimonials_public_read
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY testimonials_admin_all
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 15. contact_messages (admin only; public submits through server route)
CREATE POLICY contact_messages_admin_select
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY contact_messages_admin_update
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY contact_messages_admin_delete
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 16. rate_limit_events (no policies for anon/authenticated; service_role only)
