-- 0012_reconcile_comment_rating_status.sql
-- Reconcile comment-linked project_ratings statuses with their owning
-- project_comments row so no pending/hidden comment rating is ever counted as approved.

UPDATE public.project_ratings AS pr
SET status = pc.status
FROM public.project_comments AS pc
WHERE pc.rating_id = pr.id
  AND pr.is_comment_rating = true
  AND pr.status IS DISTINCT FROM pc.status;
