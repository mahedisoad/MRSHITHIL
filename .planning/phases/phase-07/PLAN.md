# Phase 7 Plan: Testimonials and Contact Inquiry Management

> **Goal:** Implement Admin Testimonials CRUD (`/admin/testimonials`), the public DB-backed Contact Form (`POST /api/contact` + `/contact`) with Turnstile + honeypot + rate-limit-before-Turnstile, DB-driven contact/social/Fiverr/WhatsApp links, and the Admin Inquiry Inbox (`/admin/messages`) with read/unread/archive/delete and pagination — reusing all Phase 4–6 security, i18n, and form-state patterns.

## Scope

### In Scope
- **New Migration (`supabase/migrations/0010_testimonials_and_contact_constraints.sql`):**
  - `public.admin_reorder_testimonials(ordered_ids uuid[])` (`SECURITY DEFINER`, fixed `search_path = public`, enforces `public.is_admin()`, validates every ID appears once, atomic `sort_order` update).
  - `REVOKE ALL` from `PUBLIC`, `anon`; `GRANT EXECUTE` to `authenticated`, `service_role`.
- **Admin i18n (`src/lib/i18n/dictionaries/bn.ts` & `en.ts`) & `AdminShell`:**
  - Add `testimonials` and `messages` dictionary sections (full `bn`/`en` parity).
  - Activate `/admin/testimonials` and `/admin/messages` links in `AdminShell`.
- **Admin Testimonials CRUD (`/admin/testimonials`):**
  - `src/lib/queries/admin-testimonials.ts` (`requireAdmin()`, throws on DB error).
  - `src/app/admin/testimonials/actions.ts` (`requireAdmin()`, Zod, `createClient()` RLS, `cleanupUnusedMediaFile()` on image change/delete): create, update, toggle publish, atomic reorder, delete.
  - `src/components/admin/testimonial-manager.tsx` + `/admin/testimonials/page.tsx`: keyed `<TestimonialForm>` (`onSubmit` + `useTransition`, loads existing values including optional image & rating, disables Save while uploading), `<SingleImagePicker />`, optimistic reorder with rollback, publish/unpublish, delete with `window.confirm`, `bn`/`en` toasts. **No fake testimonials.**
- **Public Contact Form & Info (`/contact` + `POST /api/contact`):**
  - `src/app/api/contact/route.ts`: Zod validation (`name`, `email`, optional `phone`, `subject`, `message`), honeypot check, `resolveVisitorIdentity()` (trusted IP / fail-closed), `checkAndRecordRateLimit()` **before** `verifyTurnstileToken()`, server-only insert into `contact_messages` via `createAdminClient()` (`anon` keeps zero privileges on `contact_messages`).
  - `src/components/public/contact-form.tsx`: Bengali form, hidden honeypot, `<TurnstileWidget>` (resets on every submit), loading state, clear Bengali feedback.
  - `src/app/(public)/contact/page.tsx`: renders `<ContactForm />` + DB-driven `email`, `phone`, `location`, `behance_url`, `fiverr_url`, `social_links`, and direct WhatsApp link from `site_settings` (alongside the floating `WhatsAppButton`).
- **Admin Inquiry Inbox (`/admin/messages`):**
  - `src/lib/queries/admin-messages.ts` (`requireAdmin()`, throws on DB error, server-side status filter + pagination, clamps out-of-range pages).
  - `src/app/admin/messages/actions.ts` (`requireAdmin()`, `createClient()` RLS): mark read/unread, archive, delete.
  - `src/components/admin/messages-inbox.tsx` + `/admin/messages/page.tsx`: safe `searchParams` array unwrapping, status filter tabs, `busyIds` per row, delete with `window.confirm`, pagination controls, `bn`/`en` toasts.

### Out of Scope (Deferred)
- Full Admin Overview KPIs (distinguishing initial vs. actual views/ratings), Website Settings & Theme Colors editor, Professional Titles manager, Media Library browser, Admin Account settings → **Phase 8**.
- Final security audit, SEO `sitemap.xml`/`robots.txt`, responsive QA → **Phase 9**.
- Deployment & backup/export guide → **Phase 10**.

## Planned Tasks
1. Create `supabase/migrations/0010_testimonials_and_contact_constraints.sql` and update `docs/SUPABASE_SETUP.md`.
2. Extend `bn.ts` and `en.ts` with `testimonials` and `messages` keys; enable links in `AdminShell`.
3. Build Testimonials CRUD: `admin-testimonials.ts`, `testimonials/actions.ts`, `TestimonialManager`, `/admin/testimonials/page.tsx`.
4. Build Public Contact: `POST /api/contact`, `ContactForm`, and update `/contact/page.tsx`.
5. Build Admin Inquiry Inbox: `admin-messages.ts`, `messages/actions.ts`, `MessagesInbox`, `/admin/messages/page.tsx`.
6. **Verify & Phase 7 Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build`.
   - Verify `requireAdmin()` on all testimonial & message actions, `anon` has zero access to `contact_messages`, rate-limit runs before Turnstile, and zero hardcoded hex / developer mentions on public pages.
   - Give user the `0010` SQL to run and **stop for approval** before Phase 8.
