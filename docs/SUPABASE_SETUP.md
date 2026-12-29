# Supabase Setup Guide (Phase 2)

Follow these steps once in your Supabase project dashboard before logging in to `/admin`.

## 1. Environment Variables (`.env.local`)
Make sure `.env.local` defines these variable names (never commit `.env.local`):
- `NEXT_PUBLIC_SUPABASE_URL` — Project Settings → API → Project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Project Settings → API Keys → Publishable key
- `SUPABASE_SECRET_KEY` — Project Settings → API Keys → Secret key (**server-only; never expose in client code**)

## 2. Run SQL Migrations (in order)
Open **Supabase Dashboard → SQL Editor** and run each file in this exact order:
1. `supabase/migrations/0001_schema.sql`
2. `supabase/migrations/0002_rls.sql`
3. `supabase/migrations/0003_storage.sql`
4. `supabase/migrations/0004_fix_role_trigger.sql` (allows role promotion from SQL Editor & `service_role` while still blocking `anon`/`authenticated` API requests)
5. `supabase/migrations/0005_admin_atomic_rpcs.sql` (atomic admin-only RPCs for pricing reorder and featured swap)
6. `supabase/migrations/0006_grant_is_admin_anon.sql` (allows `anon` to evaluate `public.is_admin()` in public-read RLS predicates)
7. `supabase/migrations/0007_views_and_reviews.sql` (unique rating per visitor per project + atomic 24h view counter RPC)
8. `supabase/migrations/0008_atomic_reviews_and_moderation.sql` (per-comment rating contract + atomic rate-limit, review, summary, and moderation RPCs)
9. `supabase/migrations/0009_fix_shared_comment_ratings.sql` (splits any shared comment rating_id rows and enforces 1:1 ownership)
10. `supabase/migrations/0010_testimonials_and_contact_constraints.sql` (max-length DB constraints + atomic testimonials reorder RPC)
11. `supabase/migrations/0011_titles_reorder_and_phase8_constraints.sql` (atomic professional titles reorder RPC + max-length DB constraints)
12. `supabase/seed.sql` (minimal `site_settings` defaults only — no fake projects)

## 3. Disable Public Signup
1. Go to **Authentication → Providers → Email** (or **Authentication → Sign In / Up**).
2. Turn **OFF** **"Allow new users to sign up"** / **"Enable Signup"**.
3. Save changes.

## 4. Create the First Admin User
1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email and a strong password, and check **Auto Confirm User**.
3. In **SQL Editor**, promote that user to `admin`:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com'
);
```

Verify it:
```sql
SELECT id, full_name, role FROM public.profiles;
```

## 5. Test Admin Access
1. Visit `http://localhost:3000/admin` while logged out — it should redirect to `/admin/login`.
2. Log in with your admin email and password — you should land on `/admin`.
3. Click **লগআউট** in the sidebar to verify sign-out works.
