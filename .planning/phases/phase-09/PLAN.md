# Phase 9 Plan: Security, Validation, Responsive Testing, and Bug Fixing

> **Goal:** Perform a thorough security, RLS/grants, validation, SEO foundation, and responsive QA audit across the live Supabase database and running Next.js app. Fix bugs and gaps only (**no new features**). Report all findings ordered by severity (**Critical → High → Medium → Low → Info**).

## Scope

### 1. Live Database RLS, Grants & RPC Audit
- Run automated tests against the **live Supabase project** using the **publishable key** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, never printing any key values):
  - **As `anon`:** verify zero SELECT access to `contact_messages`, `profiles`, `project_views`, `rate_limit_events`, pending/hidden `project_comments`, pending/hidden `project_ratings`, and `draft` `projects`.
  - **As `anon`:** verify zero `INSERT`/`UPDATE`/`DELETE` privileges on all tables (no self-approval, no contact insert bypassing server).
  - **As `anon`:** verify `EXECUTE` is revoked on all admin/internal RPCs (`admin_reorder_pricing`, `admin_set_featured_pricing`, `admin_reorder_testimonials`, `admin_reorder_professional_titles`, `admin_moderate_comment`, `admin_delete_comment`, `check_and_record_rate_limit`, `increment_project_view_24h`, `submit_project_review`).
  - **As a non-admin authenticated user** (temporary `E2E-` user if signup is re-checked, or note if signup disabled — clean up only `E2E-` test data): verify RLS blocks reading `contact_messages`, `project_views`, drafts, pending comments, writing any CMS table, modifying own `profiles.role`, and calling any `admin_*` RPC.
  - Confirm **public signup is disabled** in Supabase Auth (`signup` endpoint returns disabled/rejected).

### 2. Server-Side Auth, Secrets & Bundle Audit
- Verify every Server Action file under `src/app/admin/**/actions.ts` and every route handler under `src/app/api/admin/**/route.ts` calls `requireAdmin()` before any DB/storage work.
- Verify zero `SUPABASE_SECRET_KEY` or `createAdminClient` imports in any client component, admin action, or `NEXT_PUBLIC_*` variable.
- Scan the built client bundle (`.next/static/**`) and `git log` history for leaked secrets, real keys, or `.env.local` commits.
- Check `npm audit` (summarize advisories by severity; fix safe non-breaking ones or note upstream risk).

### 3. Upload, Rate Limit, XSS & Security Headers Audit
- **Uploads (`/api/admin/media/upload`):** verify magic-byte validation, allowed MIME types (JPEG/PNG/WebP only, no SVG), and max file size enforcement on the server.
- **Rate limits & Turnstile:** verify `checkAndRecordRateLimit()` runs *before* `verifyTurnstileToken()` on both `POST /api/contact` and `POST /api/projects/[slug]/reviews`, and fails closed when secrets/salt are missing.
- **XSS audit:** verify zero unsafe `dangerouslySetInnerHTML`, `innerHTML`, or unvalidated `href`/`src` (strict `safeExternalUrl` / `https:` check). Test `<script>alert(1)</script>` and `javascript:` payloads in `E2E-` comments and contact messages to confirm they render as escaped plain text.
- **Security headers (`next.config.ts`):** add `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a safe Content-Security-Policy (allowing Supabase Storage, Turnstile, Google Fonts) plus `Strict-Transport-Security` (HSTS). Verify headers on live responses.

### 4. Friendly Bengali Error Pages & Minimal SEO Files
- Add **`src/app/not-found.tsx`**: friendly Bengali 404 page using the site palette (no hardcoded hex), with link back to `/`.
- Add **`src/app/error.tsx`**: friendly Bengali error boundary with retry button and link back to `/` (no raw stack traces exposed).
- *(Optional existing roadmap item)* Add `src/app/robots.ts` (disallow `/admin` and `/api`) and `src/app/sitemap.ts` (public pages + published project slugs).

### 5. Playwright E2E & Responsive Testing (375, 768, 1024, 1440px)
- Run Playwright checks across all 4 viewports (`375×812`, `768×1024`, `1024×768`, `1440×900`):
  - **Public pages:** `/`, `/projects`, `/services`, `/pricing`, `/about`, `/contact`, and a nonexistent URL (`/does-not-exist-e2e` → Bengali 404).
  - **Admin pages (logged in):** `/admin`, `/admin/projects`, `/admin/services`, `/admin/pricing`, `/admin/comments`, `/admin/testimonials`, `/admin/messages`, `/admin/titles`, `/admin/media`, `/admin/settings`, `/admin/account`.
  - Assert **zero horizontal overflow** (`scrollWidth <= clientWidth`), mobile/admin menus open and close cleanly, zero console errors / uncaught exceptions, and key flows work in both **`bn`** and **`en`** admin locales.
  - Use **`E2E-`** prefixed test data only and delete only that `E2E-` data afterwards (never touch real data).

### 6. Bug Fixes & Severity Report
- Fix all valid **Critical / High / Medium** issues discovered (any SQL changes go in a **new migration `0012_*.sql`** — never edit old migrations).
- Run `npm run typecheck`, `npm run lint`, and `npm run build`.
- Deliver a concise **Findings Report grouped by severity** (Critical, High, Medium, Low, Info), what was fixed, what remains manual, and commit Phase 9.

## Out of Scope
- Any new product features or visual redesigns.
- Hosting/deployment setup, env var guide, and backup/export docs → **Phase 10**.

## Planned Tasks
1. Run live Supabase RLS/grant/RPC/signup audit script (using publishable key only; no secrets printed).
2. Run static security scan: `requireAdmin()` coverage, secret/bundle/git-history scan, upload/rate-limit/XSS review, `npm audit`.
3. Add security headers in `next.config.ts`, Bengali `src/app/not-found.tsx` and `src/app/error.tsx` (plus `robots.ts` / `sitemap.ts`).
4. Run Playwright responsive + functional checks at 375, 768, 1024, 1440px in `bn` and `en` using `E2E-` data, then clean up only `E2E-` rows.
5. Fix all verified bugs, re-run `typecheck`, `lint`, `build`, commit, and present the severity-ordered findings report.
6. **Phase 9 Exit Gate:** Stop and wait for user approval before Phase 10.
