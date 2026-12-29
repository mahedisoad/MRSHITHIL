-- 0005_admin_atomic_rpcs.sql
-- Atomic admin-only RPCs for pricing_packages reorder and featured swap.
-- Enforces public.is_admin() inside SECURITY DEFINER with fixed search_path.

CREATE OR REPLACE FUNCTION public.admin_reorder_pricing_packages(ordered_ids uuid[])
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

  SELECT count(*) INTO v_total_count FROM public.pricing_packages;

  SELECT count(DISTINCT id)
  INTO v_distinct_count
  FROM unnest(ordered_ids) AS id;

  IF COALESCE(array_length(ordered_ids, 1), 0) <> v_total_count
     OR v_distinct_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids must contain every pricing package ID exactly once.';
  END IF;

  SELECT count(*)
  INTO v_matched_count
  FROM public.pricing_packages p
  JOIN unnest(ordered_ids) AS u(id) ON u.id = p.id;

  IF v_matched_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids contains unknown pricing package IDs.';
  END IF;

  UPDATE public.pricing_packages AS p
  SET sort_order = ord.idx - 1
  FROM unnest(ordered_ids) WITH ORDINALITY AS ord(id, idx)
  WHERE p.id = ord.id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reorder_pricing_packages(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reorder_pricing_packages(uuid[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_set_featured_pricing_package(target_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_active boolean;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required.' USING ERRCODE = '42501';
  END IF;

  SELECT is_active
  INTO v_is_active
  FROM public.pricing_packages
  WHERE id = target_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pricing package not found.';
  END IF;

  UPDATE public.pricing_packages
  SET is_featured = (id = target_id)
  WHERE is_featured = true OR id = target_id;

  RETURN v_is_active;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_featured_pricing_package(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_featured_pricing_package(uuid) TO authenticated, service_role;
