# Phase 2 Plan: Database Schema, Supabase Configuration, and Authentication

> **Goal:** Create the reproducible PostgreSQL schema (all 16 tables), role-based RLS policies (`public.is_admin()`), Storage bucket policies, Supabase SSR clients (using the new API key names), and protected `/admin` authentication with public signup disabled.

## Scope

### In Scope
- Install `@supabase/supabase-js`, `@supabase/ssr`, `zod`, and `server-only`.
- Supabase helpers in `src/lib/supabase/`:
  - `client.ts` (browser client with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
  - `server.ts` (SSR server client with cookies + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
  - `admin.ts` (strictly server-only client with `SUPABASE_SECRET_KEY`)
  - `middleware.ts` (session refresh + `/admin` protection)
- Auth helpers in `src/lib/auth.ts` (`getSessionUser()`, `requireAdmin()`).
- Reproducible SQL migrations in `supabase/migrations/`:
  - `0001_schema.sql` — 16 tables, PKs, FKs, CHECK constraints, indexes, `updated_at` triggers, `auth.users` → `profiles` trigger. **No raw visitor IPs stored anywhere**; visitor dedup and rate limiting store **salted hashes** (`visitor_hash`, `key_hash`) only.
  - `0002_rls.sql` — `public.is_admin()` helper (`SECURITY DEFINER`, fixed `SET search_path = public`), RLS enabled on all 16 tables, self-role-change prevention on `profiles` (trigger/check + policy so users can never escalate their own `role`), and **explicit least-privilege `GRANT`/`REVOKE` statements** for `anon`, `authenticated`, and `service_role` on every table.
  - `0003_storage.sql` — `media` bucket allowing **JPEG, PNG, and WebP only (explicitly no SVG)** with file size limit + public read / admin-only write policies.
- Minimal `supabase/seed.sql` — singleton `site_settings` row (including `theme_colors` defaults and exact homepage section order). **Zero fake projects, clients, or testimonials.**
- TypeScript types in `src/types/database.ts`.
- `/admin/login` page (Bengali UI, email/password, **no public signup**), root `src/middleware.ts` (Next.js 15.5.31 route-protection convention; `proxy.ts` is Next.js 16+), and working Sign Out button in `AdminShell`.
- Setup guide in `docs/SUPABASE_SETUP.md` (run migrations, disable public signup, create first admin user, set `role = 'admin'`).

### Out of Scope (Deferred)
- Dynamic public homepage & `site_settings` rendering → **Phase 3**.
- Projects CRUD, WebP compression, upload UI, lightbox → **Phase 4**.
- Services & pricing CRUD → **Phase 5**.
- View counter endpoint, ratings, comments, Turnstile, honeypot → **Phase 6**.
- Testimonials & contact form persistence → **Phase 7**.
- Full Settings & Theme Color editor UI → **Phase 8**.

## Key Database Notes (from PROMPT.md + ADDENDUM)
- `site_settings.theme_colors` (JSONB): `{ "primary": "#284b63", "accent": "#3c6e71", "dark": "#353535", "muted": "#d9d9d9" }`.
- `site_settings.homepage_sections` (JSONB): ordered `hero`, `projects`, `services`, `pricing`, `about`, `testimonials`, `contact_cta` with `enabled: true`.
- `professional_titles`: `title_bn`, `title_en`, `is_visible`, `sort_order` (admin CRUD, never hardcoded).
- `projects`: unique English `slug`, `initial_view_count DEFAULT 100`, `actual_view_count DEFAULT 0`, `initial_rating NUMERIC(3,2) DEFAULT 4.75`.
- `project_comments`: `author_name DEFAULT 'অজ্ঞাত দর্শক'`, `status DEFAULT 'pending'`.
- `project_ratings`: `rating BETWEEN 1 AND 5`, star-only ratings auto-approved via validated server route in Phase 6.
- `profiles.role`: `'admin' | 'user'` (default `'user'`). Every admin RLS policy checks `public.is_admin()`.
- **Least-Privilege `GRANT` / `REVOKE` Matrix (in `0002_rls.sql`):**
  - Start by revoking default `ALL` from `anon` and `authenticated` on all tables in `public`.
  - **`anon`:** `SELECT` only on public-facing tables (`site_settings`, `professional_titles`, `pages`, `project_categories`, `projects`, `project_images`, `project_ratings`, `project_comments`, `services`, `pricing_packages`, `testimonials`, `media_files`) — filtered by RLS to published/visible/active/approved rows only. **Zero privileges** (no `SELECT`/`INSERT`/`UPDATE`/`DELETE`) on `profiles`, `contact_messages`, `project_views`, and `rate_limit_events`. **No `INSERT`/`UPDATE`/`DELETE` on any table**, so nobody can self-approve or tamper with content.
  - **`authenticated`:** Same `SELECT` access plus admin-only mutations guarded by `public.is_admin()`. On `profiles`, `authenticated` users may read/update only their own non-role fields; changing `role` is blocked by policy/trigger so users can **never** change their own role.
  - **`service_role`:** Explicit `GRANT ALL` on all 16 tables (and sequences/functions) for validated server-only operations (`SUPABASE_SECRET_KEY`).
- **Public submissions:** Comments, ratings, views, and contact inquiries go **exclusively through validated server code** (Route Handlers / Server Actions using `SUPABASE_SECRET_KEY`). Never directly from the browser as `anon`.
- **`public.is_admin()`:** `SECURITY DEFINER` with fixed `SET search_path = public` (and `REVOKE EXECUTE FROM anon` if desired, or callable safely for policy evaluation).
- **Privacy (no raw IPs):** `project_views.visitor_hash` and `rate_limit_events.key_hash` store **salted SHA-256 hashes** only (server-side salt from env / derived key). Raw IP addresses are never persisted.
- **Storage allowlist:** `media` bucket restricts `allowed_mime_types` to `ARRAY['image/jpeg', 'image/png', 'image/webp']` — **no `image/svg+xml`**.
- **Next.js convention:** Installed version is Next.js `15.5.31`, so route protection uses **`src/middleware.ts`** (not `proxy.ts`).

## Planned Tasks
1. **Install dependencies:** `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `server-only`.
2. **Create SQL migrations & seed:** `0001_schema.sql`, `0002_rls.sql`, `0003_storage.sql`, and `seed.sql`.
3. **Create TypeScript types:** `src/types/database.ts`.
4. **Create Supabase & Auth helpers:** `src/lib/supabase/{client,server,admin,middleware}.ts` and `src/lib/auth.ts`.
5. **Protect `/admin` & build `/admin/login`:**
   - Root `src/middleware.ts` (Next.js 15.5.31 convention) matching `/admin/:path*`.
   - `/admin/login` rendered outside the `AdminShell` sidebar (or cleanly conditionally wrapped in `AdminShell` / route group so login is a calm centered card on Graphite/white).
   - Server action for `signIn` (Zod-validated, verifies `profiles.role === 'admin'`, signs out immediately if not admin) and `signOut`.
   - Sign Out button in `AdminShell`.
6. **Write `docs/SUPABASE_SETUP.md`:** clear step-by-step instructions for running migrations, disabling public signup, and promoting the first admin account.
7. **Verification & Phase 2 Exit Gate:**
   - Confirm `typecheck`, `lint`, and `build` pass.
   - Verify no secret key (`SUPABASE_SECRET_KEY`) is referenced in any client component.
   - Verify `.env.local` contains required variable **names** (never print values).
   - Verify unauthenticated access to `/admin` redirects to `/admin/login`.
   - List exact manual Supabase dashboard steps still needed from the user (running migrations, disabling signup, creating admin user) and **stop for approval** before Phase 3.
