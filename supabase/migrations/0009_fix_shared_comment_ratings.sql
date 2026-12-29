-- 0009_fix_shared_comment_ratings.sql
-- Ensure every comment with a rating owns its own dedicated project_ratings row
-- (splits any legacy rows from 0007 that shared a rating_id) and enforces 1:1
-- ownership via a partial unique index on project_comments(rating_id).

DO $$
DECLARE
  rec record;
  v_new_rating_id uuid;
BEGIN
  -- Keep the oldest comment on the original rating_id; clone dedicated
  -- project_ratings rows for any additional comments that shared it.
  FOR rec IN
    SELECT
      pc.id AS comment_id,
      pr.project_id,
      pr.rating,
      pr.visitor_hash,
      pr.status,
      pr.created_at
    FROM (
      SELECT
        id,
        rating_id,
        row_number() OVER (PARTITION BY rating_id ORDER BY created_at ASC, id ASC) AS rn
      FROM public.project_comments
      WHERE rating_id IS NOT NULL
    ) pc
    JOIN public.project_ratings pr ON pr.id = pc.rating_id
    WHERE pc.rn > 1
  LOOP
    INSERT INTO public.project_ratings (
      project_id, rating, visitor_hash, status, is_comment_rating, created_at
    )
    VALUES (
      rec.project_id, rec.rating, rec.visitor_hash, rec.status, true, rec.created_at
    )
    RETURNING id INTO v_new_rating_id;

    UPDATE public.project_comments
    SET rating_id = v_new_rating_id
    WHERE id = rec.comment_id;
  END LOOP;
END;
$$;

DROP INDEX IF EXISTS public.uq_project_comments_rating_id;
CREATE UNIQUE INDEX uq_project_comments_rating_id
  ON public.project_comments (rating_id)
  WHERE rating_id IS NOT NULL;
