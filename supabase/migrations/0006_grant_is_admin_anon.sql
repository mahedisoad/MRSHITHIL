-- 0006_grant_is_admin_anon.sql
-- Grant EXECUTE on public.is_admin() to anon so public-read RLS predicates
-- (`... OR public.is_admin()`) can evaluate without permission errors.
-- public.is_admin() checks auth.uid(), which is NULL for anon, so it safely
-- returns false for anonymous callers.

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
