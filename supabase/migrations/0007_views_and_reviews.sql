-- 0007_views_and_reviews.sql
-- 1. Enforce one rating per visitor per project (unique constraint).
-- 2. Atomic 24-hour deduplicated project view counter RPC (service_role only).

-- Remove any duplicate (project_id, visitor_hash) rows before adding constraint
DELETE FROM public.project_ratings a
USING public.project_ratings b
WHERE a.ctid < b.ctid
  AND a.project_id = b.project_id
  AND a.visitor_hash = b.visitor_hash;

ALTER TABLE public.project_ratings
  DROP CONSTRAINT IF EXISTS uq_project_ratings_project_visitor;

ALTER TABLE public.project_ratings
  ADD CONSTRAINT uq_project_ratings_project_visitor
  UNIQUE (project_id, visitor_hash);

-- Atomic 24-hour deduplicated view counter RPC
CREATE OR REPLACE FUNCTION public.record_project_view(
  p_project_id uuid,
  p_visitor_hash text
)
RETURNS TABLE (counted boolean, total_views integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_initial integer;
  v_actual integer;
  v_recent_exists boolean;
BEGIN
  IF p_visitor_hash IS NULL OR char_length(p_visitor_hash) < 32 THEN
    RAISE EXCEPTION 'Invalid visitor hash.';
  END IF;

  -- Advisory lock per (project, visitor) inside this transaction prevents
  -- concurrent refreshes from double-counting within the 24h window.
  PERFORM pg_advisory_xact_lock(
    hashtext(p_project_id::text || ':' || p_visitor_hash)
  );

  SELECT initial_view_count, actual_view_count
  INTO v_initial, v_actual
  FROM public.projects
  WHERE id = p_project_id
    AND status = 'published'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Published project not found.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.project_views
    WHERE project_id = p_project_id
      AND visitor_hash = p_visitor_hash
      AND viewed_at > timezone('utc', now()) - interval '24 hours'
  )
  INTO v_recent_exists;

  IF v_recent_exists THEN
    RETURN QUERY SELECT false, (v_initial + v_actual);
    RETURN;
  END IF;

  INSERT INTO public.project_views (project_id, visitor_hash)
  VALUES (p_project_id, p_visitor_hash);

  UPDATE public.projects
  SET actual_view_count = actual_view_count + 1
  WHERE id = p_project_id
  RETURNING (initial_view_count + actual_view_count) INTO v_actual;

  RETURN QUERY SELECT true, v_actual;
END;
$$;

REVOKE ALL ON FUNCTION public.record_project_view(uuid, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_project_view(uuid, text)
  TO service_role;
