-- 0004_fix_role_trigger.sql
-- Fix prevent_role_self_change() so it allows role updates from the Supabase
-- SQL Editor / direct DB connections (where JWT role is NULL) and service_role,
-- while still blocking role changes from PostgREST API requests as anon or
-- authenticated users.
--
-- Why this works inside SECURITY DEFINER:
-- Unlike current_user (which becomes the function owner inside SECURITY DEFINER),
-- PostgREST sets the transaction-local JWT settings `request.jwt.claim.role` and
-- `request.jwt.claims`. Those reliably identify the API caller's role:
--   - 'anon' / 'authenticated' -> API client request -> BLOCK role change
--   - 'service_role'           -> server-only secret key -> ALLOW
--   - NULL / empty             -> SQL Editor / postgres / migration -> ALLOW

CREATE OR REPLACE FUNCTION public.prevent_role_self_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_jwt_role text;
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    v_jwt_role := COALESCE(
      NULLIF(current_setting('request.jwt.claim.role', true), ''),
      NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );

    IF v_jwt_role IN ('anon', 'authenticated') THEN
      RAISE EXCEPTION 'Changing user role is not permitted via API request.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
