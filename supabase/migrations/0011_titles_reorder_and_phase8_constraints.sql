-- 0011_titles_reorder_and_phase8_constraints.sql
-- 1. Atomic admin-only RPC for reordering professional_titles.
-- 2. Max-length CHECK constraints on professional_titles using NOT VALID + VALIDATE CONSTRAINT.

CREATE OR REPLACE FUNCTION public.admin_reorder_professional_titles(ordered_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_count integer;
  v_distinct_count integer;
  v_matched_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required.' USING ERRCODE = '42501';
  END IF;

  SELECT count(*) INTO v_total_count FROM public.professional_titles;

  SELECT count(DISTINCT id)
  INTO v_distinct_count
  FROM unnest(ordered_ids) AS id;

  IF COALESCE(array_length(ordered_ids, 1), 0) <> v_total_count
     OR v_distinct_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids must contain every professional title ID exactly once.';
  END IF;

  SELECT count(*)
  INTO v_matched_count
  FROM public.professional_titles t
  JOIN unnest(ordered_ids) AS u(id) ON u.id = t.id;

  IF v_matched_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids contains unknown professional title IDs.';
  END IF;

  UPDATE public.professional_titles AS t
  SET sort_order = ord.idx - 1
  FROM unnest(ordered_ids) WITH ORDINALITY AS ord(id, idx)
  WHERE t.id = ord.id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reorder_professional_titles(uuid[])
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reorder_professional_titles(uuid[])
  TO authenticated, service_role;

ALTER TABLE public.professional_titles
  DROP CONSTRAINT IF EXISTS chk_professional_titles_bn_len,
  DROP CONSTRAINT IF EXISTS chk_professional_titles_en_len;

ALTER TABLE public.professional_titles
  ADD CONSTRAINT chk_professional_titles_bn_len
    CHECK (char_length(title_bn) <= 120) NOT VALID,
  ADD CONSTRAINT chk_professional_titles_en_len
    CHECK (title_en IS NULL OR char_length(title_en) <= 120) NOT VALID;

ALTER TABLE public.professional_titles
  VALIDATE CONSTRAINT chk_professional_titles_bn_len;

ALTER TABLE public.professional_titles
  VALIDATE CONSTRAINT chk_professional_titles_en_len;
