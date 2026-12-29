-- 0010_testimonials_and_contact_constraints.sql
-- 1. Enforce database-level max lengths on testimonials and contact_messages.
-- 2. Atomic admin-only RPC for reordering testimonials.

ALTER TABLE public.testimonials
  DROP CONSTRAINT IF EXISTS chk_testimonials_client_name_len,
  DROP CONSTRAINT IF EXISTS chk_testimonials_designation_len,
  DROP CONSTRAINT IF EXISTS chk_testimonials_content_len,
  DROP CONSTRAINT IF EXISTS chk_testimonials_image_url_len;

ALTER TABLE public.testimonials
  ADD CONSTRAINT chk_testimonials_client_name_len
    CHECK (char_length(client_name) <= 120),
  ADD CONSTRAINT chk_testimonials_designation_len
    CHECK (client_designation IS NULL OR char_length(client_designation) <= 120),
  ADD CONSTRAINT chk_testimonials_content_len
    CHECK (char_length(content) <= 2000),
  ADD CONSTRAINT chk_testimonials_image_url_len
    CHECK (client_image_url IS NULL OR char_length(client_image_url) <= 1000);

ALTER TABLE public.contact_messages
  DROP CONSTRAINT IF EXISTS chk_contact_messages_name_len,
  DROP CONSTRAINT IF EXISTS chk_contact_messages_email_len,
  DROP CONSTRAINT IF EXISTS chk_contact_messages_phone_len,
  DROP CONSTRAINT IF EXISTS chk_contact_messages_subject_len,
  DROP CONSTRAINT IF EXISTS chk_contact_messages_message_len;

ALTER TABLE public.contact_messages
  ADD CONSTRAINT chk_contact_messages_name_len
    CHECK (char_length(name) <= 100),
  ADD CONSTRAINT chk_contact_messages_email_len
    CHECK (char_length(email) <= 160),
  ADD CONSTRAINT chk_contact_messages_phone_len
    CHECK (phone IS NULL OR char_length(phone) <= 30),
  ADD CONSTRAINT chk_contact_messages_subject_len
    CHECK (char_length(subject) <= 200),
  ADD CONSTRAINT chk_contact_messages_message_len
    CHECK (char_length(message) <= 3000);

CREATE OR REPLACE FUNCTION public.admin_reorder_testimonials(ordered_ids uuid[])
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

  SELECT count(*) INTO v_total_count FROM public.testimonials;

  SELECT count(DISTINCT id)
  INTO v_distinct_count
  FROM unnest(ordered_ids) AS id;

  IF COALESCE(array_length(ordered_ids, 1), 0) <> v_total_count
     OR v_distinct_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids must contain every testimonial ID exactly once.';
  END IF;

  SELECT count(*)
  INTO v_matched_count
  FROM public.testimonials t
  JOIN unnest(ordered_ids) AS u(id) ON u.id = t.id;

  IF v_matched_count <> v_total_count THEN
    RAISE EXCEPTION 'ordered_ids contains unknown testimonial IDs.';
  END IF;

  UPDATE public.testimonials AS t
  SET sort_order = ord.idx - 1
  FROM unnest(ordered_ids) WITH ORDINALITY AS ord(id, idx)
  WHERE t.id = ord.id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_reorder_testimonials(uuid[])
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reorder_testimonials(uuid[])
  TO authenticated, service_role;
