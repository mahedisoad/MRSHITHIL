-- 0008_atomic_reviews_and_moderation.sql
-- 1. Separate star-only ratings from per-comment ratings so each comment owns
--    its own rating row and approving one never publishes another's stars.
-- 2. Atomic RPCs for rate limiting, review submission, rating aggregation,
--    star-only rating upsert, and admin comment+rating moderation.

-- Track whether a rating belongs to a text comment
ALTER TABLE public.project_ratings
  ADD COLUMN IF NOT EXISTS is_comment_rating boolean NOT NULL DEFAULT false;

-- Mark any existing rows referenced by project_comments as comment ratings
UPDATE public.project_ratings pr
SET is_comment_rating = true
WHERE EXISTS (
  SELECT 1 FROM public.project_comments pc WHERE pc.rating_id = pr.id
);

-- Drop blanket unique constraint from 0007 and replace with partial unique
-- index ONLY for star-only ratings (is_comment_rating = false).
ALTER TABLE public.project_ratings
  DROP CONSTRAINT IF EXISTS uq_project_ratings_project_visitor;

DELETE FROM public.project_ratings a
USING public.project_ratings b
WHERE a.ctid < b.ctid
  AND a.is_comment_rating = false
  AND b.is_comment_rating = false
  AND a.project_id = b.project_id
  AND a.visitor_hash = b.visitor_hash;

DROP INDEX IF EXISTS public.uq_project_ratings_star_only;
CREATE UNIQUE INDEX uq_project_ratings_star_only
  ON public.project_ratings (project_id, visitor_hash)
  WHERE is_comment_rating = false;

-- 1. Atomic sliding-window rate limiter (service_role only)
CREATE OR REPLACE FUNCTION public.check_and_record_rate_limit(
  p_action text,
  p_key_hash text,
  p_max_requests integer,
  p_window_minutes integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_window_start timestamptz;
BEGIN
  IF p_key_hash IS NULL OR char_length(p_key_hash) < 32 THEN
    RETURN false;
  END IF;

  PERFORM pg_advisory_xact_lock(
    hashtext(p_action || ':' || p_key_hash)
  );

  v_window_start := timezone('utc', now()) - make_interval(mins => p_window_minutes);

  SELECT count(*)::integer
  INTO v_count
  FROM public.rate_limit_events
  WHERE action = p_action
    AND key_hash = p_key_hash
    AND created_at >= v_window_start;

  IF v_count >= p_max_requests THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limit_events (action, key_hash)
  VALUES (p_action, p_key_hash);

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_record_rate_limit(text, text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_record_rate_limit(text, text, integer, integer)
  TO service_role;

-- 2. Database-level rating aggregate (uses ALL approved rows)
CREATE OR REPLACE FUNCTION public.get_project_rating_summary(p_project_id uuid)
RETURNS TABLE (
  average_rating numeric(4, 2),
  total_ratings integer,
  has_real_ratings boolean
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_initial numeric(3, 2);
  v_count integer;
  v_avg numeric(4, 2);
BEGIN
  SELECT initial_rating
  INTO v_initial
  FROM public.projects
  WHERE id = p_project_id
    AND status = 'published';

  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT count(*)::integer, round(avg(rating)::numeric, 2)
  INTO v_count, v_avg
  FROM public.project_ratings
  WHERE project_id = p_project_id
    AND status = 'approved';

  IF v_count > 0 THEN
    RETURN QUERY SELECT v_avg, v_count, true;
  ELSE
    RETURN QUERY SELECT COALESCE(v_initial, 4.75)::numeric(4, 2), 0, false;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.get_project_rating_summary(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_project_rating_summary(uuid)
  TO anon, authenticated, service_role;

-- 3. Atomic star-only rating upsert + full aggregate (service_role only)
CREATE OR REPLACE FUNCTION public.upsert_star_only_rating(
  p_project_id uuid,
  p_visitor_hash text,
  p_rating smallint
)
RETURNS TABLE (
  average_rating numeric(4, 2),
  total_ratings integer,
  has_real_ratings boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_rating < 1 OR p_rating > 5 THEN
    RAISE EXCEPTION 'Invalid rating value.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.projects
    WHERE id = p_project_id AND status = 'published'
  ) THEN
    RAISE EXCEPTION 'Published project not found.';
  END IF;

  INSERT INTO public.project_ratings (
    project_id, visitor_hash, rating, status, is_comment_rating
  )
  VALUES (
    p_project_id, p_visitor_hash, p_rating, 'approved', false
  )
  ON CONFLICT (project_id, visitor_hash) WHERE is_comment_rating = false
  DO UPDATE SET
    rating = EXCLUDED.rating,
    status = 'approved';

  RETURN QUERY
  SELECT s.average_rating, s.total_ratings, s.has_real_ratings
  FROM public.get_project_rating_summary(p_project_id) AS s;
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_star_only_rating(uuid, text, smallint)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_star_only_rating(uuid, text, smallint)
  TO service_role;

-- 4. Atomic text comment + optional per-comment rating submission (service_role only)
CREATE OR REPLACE FUNCTION public.submit_project_comment_review(
  p_project_id uuid,
  p_visitor_hash text,
  p_author_name text,
  p_comment text,
  p_rating smallint DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rating_id uuid := NULL;
  v_comment_id uuid;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.projects
    WHERE id = p_project_id AND status = 'published'
  ) THEN
    RAISE EXCEPTION 'Published project not found.';
  END IF;

  IF p_rating IS NOT NULL THEN
    IF p_rating < 1 OR p_rating > 5 THEN
      RAISE EXCEPTION 'Invalid rating value.';
    END IF;

    INSERT INTO public.project_ratings (
      project_id, visitor_hash, rating, status, is_comment_rating
    )
    VALUES (
      p_project_id, p_visitor_hash, p_rating, 'pending', true
    )
    RETURNING id INTO v_rating_id;
  END IF;

  INSERT INTO public.project_comments (
    project_id, rating_id, author_name, comment, visitor_hash, status
  )
  VALUES (
    p_project_id,
    v_rating_id,
    COALESCE(NULLIF(trim(p_author_name), ''), 'অজ্ঞাত দর্শক'),
    trim(p_comment),
    p_visitor_hash,
    'pending'
  )
  RETURNING id INTO v_comment_id;

  RETURN v_comment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_project_comment_review(uuid, text, text, text, smallint)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_project_comment_review(uuid, text, text, text, smallint)
  TO service_role;

-- 5. Atomic admin comment + linked rating moderation (admin only)
CREATE OR REPLACE FUNCTION public.admin_moderate_comment(
  p_comment_id uuid,
  p_action text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rating_id uuid;
  v_project_slug text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required.' USING ERRCODE = '42501';
  END IF;

  IF p_action NOT IN ('approve', 'hide', 'delete') THEN
    RAISE EXCEPTION 'Invalid moderation action.';
  END IF;

  SELECT pc.rating_id, p.slug
  INTO v_rating_id, v_project_slug
  FROM public.project_comments pc
  JOIN public.projects p ON p.id = pc.project_id
  WHERE pc.id = p_comment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Comment not found.' USING ERRCODE = 'P0002';
  END IF;

  IF p_action = 'approve' THEN
    UPDATE public.project_comments SET status = 'approved' WHERE id = p_comment_id;
    IF v_rating_id IS NOT NULL THEN
      UPDATE public.project_ratings SET status = 'approved' WHERE id = v_rating_id;
    END IF;
  ELSIF p_action = 'hide' THEN
    UPDATE public.project_comments SET status = 'hidden' WHERE id = p_comment_id;
    IF v_rating_id IS NOT NULL THEN
      UPDATE public.project_ratings SET status = 'hidden' WHERE id = v_rating_id;
    END IF;
  ELSIF p_action = 'delete' THEN
    DELETE FROM public.project_comments WHERE id = p_comment_id;
    IF v_rating_id IS NOT NULL THEN
      DELETE FROM public.project_ratings WHERE id = v_rating_id;
    END IF;
  END IF;

  RETURN v_project_slug;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_moderate_comment(uuid, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_moderate_comment(uuid, text)
  TO authenticated, service_role;
