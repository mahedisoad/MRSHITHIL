# Phase 6 Plan: View Counter, Dynamic Ratings, and Comment System

> **Goal:** Implement the anonymous 24-hour deduplicated project view counter (starting at `100`, atomic SQL increment, salted hashes only), dynamic rating system (`4.75` initial until approved visitor ratings exist; star-only auto-approved; text+star pending until approved), anonymous Bengali comment/review submission (no login/email/OTP; honeypot + Cloudflare Turnstile + DB rate limiting), and Admin comment/rating moderation (`/admin/comments`, `bn`/`en` dictionaries, toasts).

## Scope

### In Scope
- **New Migration (`supabase/migrations/0007_views_and_reviews.sql`):**
  - `public.record_project_view(p_project_id uuid, p_visitor_hash text)` (`SECURITY DEFINER`, fixed `search_path = public`, transaction advisory lock on project+visitor to prevent race double-counts, 24h dedup on `project_views`, atomic `actual_view_count + 1` on `projects`).
  - `REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; `GRANT EXECUTE` strictly to `service_role`.
- **Security & Privacy Helpers (`src/lib/security/`):**
  - `visitor-hash.ts` — salted HMAC-SHA256 hash of request IP / anonymous cookie (`pf_vid`). **No raw IPs stored anywhere.**
  - `turnstile.ts` — server-side verification against `https://challenges.cloudflare.com/turnstile/v0/siteverify` using `TURNSTILE_SECRET_KEY`.
  - `rate-limit.ts` — DB-backed sliding-window limiter on `rate_limit_events` via `createAdminClient()` (`SUPABASE_SECRET_KEY`, server-only).
- **Public Server API Routes (only server writes; `anon` has zero write privileges):**
  - `POST /api/projects/[slug]/view` — validates published project, computes salted `visitor_hash`, calls `record_project_view`, sets `pf_vid` cookie if missing, returns `{ counted, totalViews }`.
  - `POST /api/projects/[slug]/reviews` — Zod validation, honeypot check, Turnstile verification, rate limit check:
    - **Star-only** (`1–5`, no text): inserts `project_ratings` with `status = 'approved'`.
    - **Text comment** (optional `author_name` defaulting to `'অজ্ঞাত দর্শক'`, optional `1–5` stars): inserts `project_ratings` (if stars provided) with `status = 'pending'`, then inserts `project_comments` with `status = 'pending'` and `rating_id` linked.
- **Dynamic Rating & Comment Reads (`src/lib/queries/public.ts`):**
  - Compute approved rating average & count for published projects: show `initial_rating` (`4.75`) when `approvedCount === 0`, otherwise real `sum / approvedCount`.
  - Fetch `approved` comments for `/projects/[slug]` (never exposing `visitor_hash`).
- **Public Project Details UI (`/projects/[slug]`):**
  - `ProjectViewTracker` — records view once on mount and updates view count display.
  - `TurnstileWidget` — Cloudflare Turnstile client widget (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`).
  - `ProjectReviewsSection` — displays dynamic rating (`X.XX / ৫`), rating count, approved comments, and simple Bengali review form (optional name, star selector, comment textarea, honeypot, Turnstile, loading state, clear Bengali feedback).
- **Admin Moderation (`/admin/comments`):**
  - Extend `bn.ts` and `en.ts` with `comments` dictionary keys.
  - Activate `মন্তব্য / Comments` in `AdminShell`.
  - `src/lib/queries/admin-comments.ts` (`requireAdmin()`).
  - `src/app/admin/comments/actions.ts` (`requireAdmin()` + `createClient()` RLS): `approveCommentAction`, `hideCommentAction`, `deleteCommentAction` — synchronizing linked `project_ratings.status` (`rating_id`) so comment ratings count **only after approval**.
  - `src/components/admin/comment-moderator.tsx` + `/admin/comments/page.tsx`: filter by project & status (`pending | approved | hidden | all`), approve, hide, delete with confirmation, loading states & toasts.

### Out of Scope (Deferred)
- Testimonials CRUD & Contact inquiry form + WhatsApp settings → **Phase 7**.
- Full Admin Overview KPIs (distinguishing initial vs. actual views/ratings), Website Settings, Theme Colors, Professional Titles, Media Library → **Phase 8**.

## Planned Tasks
1. Create `supabase/migrations/0007_views_and_reviews.sql` and update `docs/SUPABASE_SETUP.md`.
2. Build `src/lib/security/{visitor-hash,turnstile,rate-limit}.ts`.
3. Build `POST /api/projects/[slug]/view` and `POST /api/projects/[slug]/reviews`.
4. Update `src/lib/queries/public.ts` for dynamic approved ratings & approved comments.
5. Build `TurnstileWidget`, `ProjectViewTracker`, and `ProjectReviewsSection` and wire into `/projects/[slug]`.
6. Extend `bn.ts`/`en.ts`, enable `/admin/comments` in `AdminShell`, and build `admin-comments.ts`, `comments/actions.ts`, `CommentModerator`, and `/admin/comments/page.tsx`.
7. **Verify & Phase 6 Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build`.
   - Verify `anon` still has zero write privileges, no raw IPs stored, Turnstile + honeypot + rate limit enforced on public routes, and `requireAdmin()` on all moderation actions.
   - Give user the `0007_views_and_reviews.sql` SQL to run in Supabase SQL Editor and **stop for approval** before Phase 7.
