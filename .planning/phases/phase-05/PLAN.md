# Phase 5 Plan: Services and Pricing Management

> **Goal:** Build full Admin CRUD for Services (`/admin/services`) and Pricing Packages (`/admin/pricing`) — reusing Phase 4's WebP upload & safe storage cleanup pipeline, enforcing `requireAdmin()` + session RLS on every action, using `bn`/`en` dictionaries with Bengali/English toasts and delete confirmations, and updating public `/services`, `/pricing`, and `/` immediately.

## Scope

### In Scope
- **Admin i18n Dictionaries (`src/lib/i18n/dictionaries/bn.ts` & `en.ts`):**
  - Add `services` and `pricing` keys for all labels, placeholders, validation errors, confirm dialogs, loading states, and server-action toasts.
- **Admin Sidebar Update (`src/components/admin/admin-shell.tsx`):**
  - Enable `সেবা / Services` (`/admin/services`) and `মূল্য তালিকা / Pricing` (`/admin/pricing`) links.
- **Admin Services CRUD (`/admin/services`):**
  - `src/lib/queries/admin-services.ts` (`requireAdmin()`).
  - `src/app/admin/services/actions.ts` (`requireAdmin()` + Zod + `createClient()` + `getAdminT()`): create, update, toggle active, reorder (up/down), and delete (with `cleanupUnusedMediaFile()`).
  - Fields: `title`, auto-suggested English `slug`, `description`, optional `starting_price` (BDT), optional `related_category_id`, optional WebP image/thumbnail upload (reusing `compressImageToWebpPair` + `/api/admin/media/upload`), `is_active`, `sort_order`.
  - `src/components/admin/service-manager.tsx`: list, create/edit form, active toggle, up/down reorder, delete with `window.confirm`, loading states & toasts.
- **Admin Pricing Packages CRUD (`/admin/pricing`):**
  - `src/lib/queries/admin-pricing.ts` (`requireAdmin()`).
  - `src/app/admin/pricing/actions.ts` (`requireAdmin()` + Zod + `createClient()` + `getAdminT()`): create, update, toggle active, toggle featured (warns if inactive), reorder (up/down), and delete (with `cleanupUnusedMediaFile()`).
  - Fields: `name`, `price_bdt` (BDT `৳`), `short_description`, dynamic `features` list (add/remove rows), `revisions`, `delivery_time`, optional WebP image/thumbnail upload, `is_featured`, `is_active`, `sort_order`.
  - `src/components/admin/pricing-manager.tsx`: list, create/edit form, active/featured toggles, up/down reorder, delete with `window.confirm`, loading states & toasts.
- **Public Sync (`/`, `/services`, `/pricing`):**
  - Every mutation revalidates `/`, `/services`, `/pricing`, and the respective admin route.
  - Public `/services` shows optional linked category link; public `/pricing` & `/` show active packages with equal-height headers, featured Yale Blue header, BDT (`৳`), features, revisions, delivery time, and optional image.

### Out of Scope (Deferred)
- View counter increment (24h dedup), dynamic ratings, comments, Turnstile → **Phase 6**.
- Testimonials CRUD & Contact form DB submission → **Phase 7**.
- Full Media Library (`/admin/media`), Website Settings & Theme Colors editor, Professional Titles manager → **Phase 8**.

## Database Notes
- No new SQL migration required: `public.services` and `public.pricing_packages` tables, indexes, and RLS policies (`public.is_admin()`) are already in `0001_schema.sql` and `0002_rls.sql`.

## Planned Tasks
1. Extend `bn.ts` and `en.ts` dictionaries with `services` and `pricing` keys.
2. Create `src/lib/queries/admin-services.ts` and `src/lib/queries/admin-pricing.ts`.
3. Create `src/app/admin/services/actions.ts` and `src/app/admin/pricing/actions.ts`.
4. Build reusable `src/components/admin/single-image-picker.tsx` (reusing `compressImageToWebpPair` + `/api/admin/media/upload` so Services & Pricing don't duplicate upload logic!).
5. Build `src/components/admin/service-manager.tsx` + `/admin/services/page.tsx`.
6. Build `src/components/admin/pricing-manager.tsx` + `/admin/pricing/page.tsx`.
7. Activate `/admin/services` and `/admin/pricing` in `AdminShell`, and refine public `/services` & `/pricing` display if needed.
8. **Verify & Phase 5 Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build`.
   - Verify `requireAdmin()` on every action, zero service-role writes, zero hardcoded hex in TSX, zero dev mentions on public pages.
   - Verify unauthenticated `/admin/services` and `/admin/pricing` redirect to `/admin/login`.
   - Commit Phase 5 and **stop for user approval** before Phase 6.
