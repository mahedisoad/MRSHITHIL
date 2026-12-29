# Phase 8 Plan: Complete Admin Dashboard

> **Goal:** Complete the remaining `/admin` modules — live Dashboard metrics (separating initial vs. real visitor data), full Website Settings editor (including theme colors with contrast warning and Reset to default), Professional Titles manager (atomic reorder), Media Library (upload, view, reuse/copy URL, delete only if unused), and Admin Account password change — reusing all Phase 4–7 patterns (`requireAdmin()`, `bn`/`en` dictionaries, toasts, keyed edit forms, edit-session guards, session `createClient()` RLS).

## Scope

### In Scope
- **New Migration (`supabase/migrations/0011_titles_reorder_and_phase8_constraints.sql`):**
  - `public.admin_reorder_professional_titles(ordered_ids uuid[])`: `SECURITY DEFINER`, fixed `search_path = public`, enforces `public.is_admin()`, validates every title ID appears exactly once, atomic `sort_order` update; `REVOKE ALL` from `PUBLIC, anon`, `GRANT EXECUTE` to `authenticated, service_role`.
  - Add max-length `CHECK` constraints (`NOT VALID`, followed by separate `VALIDATE CONSTRAINT` statements) on `professional_titles` (`title_bn <= 120`, `title_en <= 120`) and core `site_settings` text/URL fields as needed.
- **Admin i18n (`src/lib/i18n/dictionaries/bn.ts` & `en.ts`) & `AdminShell`:**
  - Extend `dashboard` keys with all real vs. initial metric labels.
  - Add `settings`, `titles`, `media`, and `account` dictionary sections (full `bn`/`en` parity).
  - Activate `/admin/titles`, `/admin/media`, `/admin/settings`, and `/admin/account` links in `AdminShell` (remove all remaining `readyInPhase: 8`).
- **1. Live Admin Dashboard (`/admin`):**
  - `src/lib/queries/admin-dashboard.ts` (`requireAdmin()`, throws/surfaces errors instead of silently returning zeros):
    - Total projects, published projects (and draft count).
    - **Views separated:** sum of `initial_view_count` vs. sum of `actual_view_count` (and combined total).
    - Comments: total comments, pending comments.
    - **Ratings separated:** approved ratings count + real approved average vs. baseline `initial_rating` (`4.75`) / projects still using baseline.
    - Services count (active / total), Pricing packages count (active / total), Unread (new) messages count.
  - Update `src/app/admin/page.tsx` with clear KPI cards and quick links to pending comments and unread messages.
- **2. Website Settings (`/admin/settings`):**
  - `src/lib/queries/admin-settings.ts` (`requireAdmin()`, reads `site_settings` row `id = 1`).
  - `src/app/admin/settings/actions.ts` (`requireAdmin()`, Zod validation, hex regex `/^#[0-9a-fA-F]{6}$/` for `theme_colors`, `safeExternalUrl` validation for external URLs, `createClient()` RLS, `cleanupUnusedMediaFile()` when `logo_url`, `favicon_url`, `hero_image_url`, or `profile_image_url` changes, `revalidatePath("/", "layout")` and public pages).
  - `src/components/admin/settings-form.tsx` + `/admin/settings/page.tsx`:
    - Loads all existing `site_settings` values (controlled/keyed state so failed saves keep user input).
    - Grouped sections: Brand & Identity (`site_name`, `owner_name`, `logo_url`, `favicon_url`), Hero (`hero_heading`, `hero_description`, `hero_image_url`, `experience_text`, `headline`), About (`about_bio`, `about_background`, `about_approach`, `skills`, `location`, `availability`, `profile_image_url`), Contact & Social (`email`, `phone`, `whatsapp_number`, `behance_url`, `fiverr_url`, dynamic `social_links` list), Navigation Labels (`nav_labels`), Homepage Section Toggles (`homepage_sections`), Footer & Copyright (`footer_text`, `copyright_text`), SEO (`seo_title`, `seo_description`), and **Theme Colors** (`primary`, `accent`, `dark`, `muted` reusing `DEFAULT_THEME_COLORS` from `src/lib/format.ts`).
    - WCAG relative luminance contrast warning (e.g., white text on `primary`/`accent`/`dark`, `dark` text on white/`muted`, and `accent` text on `muted`) + **"Reset to default"** button.
    - Disables Save while any `<SingleImagePicker>` is uploading.
- **3. Professional Titles (`/admin/titles`):**
  - `src/lib/queries/admin-titles.ts` (`requireAdmin()`, throws on DB error).
  - `src/app/admin/titles/actions.ts` (`requireAdmin()`, Zod, `createClient()` RLS): create, update, toggle visibility (`is_visible`), atomic reorder via `admin_reorder_professional_titles`, delete.
  - `src/components/admin/titles-manager.tsx` + `/admin/titles/page.tsx`: keyed edit form loading existing values (`title_bn`, `title_en`, `is_visible`, `sort_order`), edit-session guard for async save/delete, optimistic reorder with rollback + `catch`, reconcile `is_visible`/`sort_order` when editing, delete with `window.confirm`, `bn`/`en` toasts.
- **4. Media Library (`/admin/media`):**
  - `src/lib/queries/admin-media.ts` (`requireAdmin()`, lists `media_files` newest first with usage counts across `project_images`, `projects`, `services`, `pricing_packages`, `testimonials`, and `site_settings` — failing closed if any check errors).
  - `src/app/admin/media/actions.ts` (`requireAdmin()`, `createClient()` RLS): `deleteMediaAction(id)` refuses deletion when in use or when any reference check errors; removes Storage objects (`storage_path`, `thumb_path`) before deleting the `media_files` row.
  - `src/components/admin/media-library.tsx` + `/admin/media/page.tsx`: multi/single upload reusing `/api/admin/media/upload` + WebP compression, preview grid (dimensions, file size, in-use badge), copy URL button for reuse, delete button (disabled when in use, `window.confirm` before delete), `bn`/`en` toasts.
  - **Reuse in existing pickers (minimal):** add optional "Choose from Media Library" modal/drawer or reuse URL copy flow cleanly — plan to provide a reusable `<MediaPickerModal>` or keep `<SingleImagePicker>` minimal while exposing copy-URL + browse-and-select where helpful.
- **5. Admin Account (`/admin/account`):**
  - `src/app/admin/account/actions.ts` (`requireAdmin()`, Zod requiring `newPassword` min length + matching `confirmPassword`, `supabase.auth.updateUser({ password })` using the logged-in session client).
  - `src/components/admin/account-form.tsx` + `/admin/account/page.tsx`: shows current admin email (read-only), change-password form (clears password fields on success, keeps clear error feedback on failure), explicit note confirming **public signup remains disabled** in Supabase Auth.

### Out of Scope (Deferred)
- Full RLS audit, penetration/XSS testing, `sitemap.xml`/`robots.txt`, responsive QA across all viewports → **Phase 9**.
- Deployment docs, env var reference, database/media backup & export guide → **Phase 10**.
- Email change / multi-admin user management (public signup stays disabled).

## Planned Tasks
1. Create `supabase/migrations/0011_titles_reorder_and_phase8_constraints.sql` and update `docs/SUPABASE_SETUP.md`.
2. Add `dashboard` expansions plus `settings`, `titles`, `media`, and `account` keys to `bn.ts` and `en.ts`; enable all 4 remaining links in `AdminShell`.
3. Build **Dashboard** (`src/lib/queries/admin-dashboard.ts` + update `src/app/admin/page.tsx`).
4. Build **Website Settings** (`admin-settings.ts`, `settings/actions.ts`, `SettingsForm` with contrast helper + reset button, `/admin/settings/page.tsx`).
5. Build **Professional Titles** (`admin-titles.ts`, `titles/actions.ts`, `TitlesManager`, `/admin/titles/page.tsx`).
6. Build **Media Library** (`admin-media.ts`, `media/actions.ts`, `MediaLibrary`, `/admin/media/page.tsx`).
7. Build **Admin Account** (`account/actions.ts`, `AccountForm`, `/admin/account/page.tsx`).
8. **Verify & Phase 8 Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build`.
   - Security scan: `requireAdmin()` on every Phase 8 action/query, zero `createAdminClient` / service-role usage in Phase 8 admin actions, zero hardcoded hex in `.tsx` (theme color defaults stay in `src/lib/format.ts`), media delete blocks in-use items and fails closed.
   - Provide the full `0011` SQL to run in Supabase SQL Editor and **stop for approval** before Phase 9.
