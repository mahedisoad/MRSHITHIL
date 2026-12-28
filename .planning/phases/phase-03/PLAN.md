# Phase 3 Plan: Public Website and Dynamic Homepage

> **Goal:** Connect the public layout shell, dynamic homepage, About page, and read-only public views (`/projects`, `/services`, `/pricing`, `/contact`) to Supabase PostgreSQL via RLS-safe server queries — strictly obeying the 5-color CSS variable system, section order, theme color injection, and zero fabricated content.

## Scope

### In Scope
- **Public DB Query Layer (`src/lib/queries/public.ts`):** Server-side reads using `src/lib/supabase/server.ts` (publishable key, RLS-enforced):
  - `getSiteSettings()` (singleton `site_settings`, `id = 1`)
  - `getVisibleProfessionalTitles()` (`is_visible = true`, ordered by `sort_order`)
  - `getFeaturedProjects()` (published + featured, with category name & cover image)
  - `getPublishedProjects()` & `getProjectCategories()` (read-only list for `/projects`)
  - `getActiveServices()` (ordered by `sort_order`)
  - `getActivePricingPackages()` (ordered by `is_featured DESC, sort_order ASC`)
  - `getPublishedTestimonials()` (ordered by `sort_order`)
- **Formatting & Safety Helpers (`src/lib/format.ts`):**
  - `resolveThemeColors(raw)` — validates `#RRGGBB` values from `site_settings.theme_colors`, falling back to defaults (`#284b63`, `#3c6e71`, `#353535`, `#d9d9d9`).
  - `formatBdt(amount)` — clean Bangladeshi Taka (`৳`) formatting.
  - `safeExternalUrl(url)` — allows only `http:` / `https:` URLs (XSS protection).
- **Dynamic Public Layout (`src/app/(public)/layout.tsx`):**
  - Injects validated `theme_colors` CSS variables (`--color-yale-blue`, `--color-stormy-teal`, `--color-graphite`, `--color-dust-grey`) onto the public wrapper — **zero hardcoded hex in components**.
  - Passes DB-driven `site_name`, `logo_url`, `nav_labels` to `PublicHeader` (keeping exact menu order: হোম, প্রজেক্ট, সেবা, মূল্য তালিকা, আমার সম্পর্কে, যোগাযোগ).
  - Passes DB-driven `footer_text`, `copyright_text`, contact info, and configured social links to `PublicFooter`.
  - Passes `whatsapp_number` to `WhatsAppButton` (hidden when empty).
  - Dynamic `generateMetadata()` using `seo_title`, `seo_description`, and Open Graph tags.
- **Dynamic Homepage (`src/app/(public)/page.tsx`):**
  - Respects `site_settings.homepage_sections` enabled/disabled toggles.
  - Preserves exact color system & section order:
    1. **Hero** — Image (when set) with Graphite overlay, white text, `owner_name`, `hero_heading`, `headline`, `hero_description`, visible `professional_titles`, Yale Blue button.
    2. **Projects** — White background, `<Card interactive>`, image zoom `1.05`, category badge, view count (`initial_view_count + actual_view_count`), link to `/projects/[slug]`.
    3. **Services** — Dust Grey light opacity (`bg-surface-muted`), `<Card interactive>`, no small Stormy Teal text on Dust Grey.
    4. **Pricing** — White background, `<Card interactive>`, equal-height headers, featured package with Yale Blue header, BDT (`৳`) price.
    5. **About** — Dust Grey light opacity (`bg-surface-muted`), `about_bio` preview, `experience_text` (DB-driven), visible `professional_titles` chips.
    6. **Testimonials** — White background (just before Contact CTA).
    7. **Contact CTA** — Yale Blue (`bg-yale-blue`), white text.
  - Clean neutral Bengali empty states whenever a content table has 0 rows (never invent projects, clients, awards, or reviews).
- **Dynamic About Page (`src/app/(public)/about/page.tsx`):**
  - Full DB-driven profile: `owner_name`, `headline`, `experience_text`, `location`, `availability`, visible `professional_titles`, `profile_image_url`, `about_bio`, `about_background`, `about_approach`, `skills`, and configured links (`behance_url`, `fiverr_url`, `social_links`).
- **Read-Only DB Wiring on `/projects`, `/services`, `/pricing`, `/contact`:**
  - `/projects` renders published projects from DB (search/filter & `/projects/[slug]` details/lightbox arrive in Phase 4).
  - `/services` renders active services from DB (Admin CRUD in Phase 5).
  - `/pricing` renders active packages from DB with equal headers & featured Yale Blue header (Admin CRUD in Phase 5).
  - `/contact` displays DB-driven contact details & links (form submission + Turnstile + DB save arrive in Phase 7).

### Out of Scope (Deferred)
- Admin CRUD for Projects, Categories, WebP compression, Gallery reorder, Lightbox, `/projects/[slug]` → **Phase 4**.
- Admin CRUD for Services & Pricing → **Phase 5**.
- View counter increment, dynamic ratings, comments, Turnstile, honeypot → **Phase 6**.
- Testimonials CRUD & Contact form DB submission → **Phase 7**.
- Admin Website Settings editor (incl. Theme Color picker, contrast warning, Reset to default) & Professional Titles manager → **Phase 8**.

## Planned Tasks
1. Create `src/lib/format.ts` (`resolveThemeColors`, `formatBdt`, `safeExternalUrl`).
2. Create `src/lib/queries/public.ts` with RLS-safe typed server queries (`dynamic = "force-dynamic"` or `revalidate = 60` on public pages so Admin edits reflect automatically).
3. Update `PublicHeader`, `PublicFooter`, and `src/app/(public)/layout.tsx` to load `site_settings`, apply validated CSS variable theme overrides, and emit dynamic SEO metadata.
4. Update `src/app/(public)/page.tsx` to render all 7 homepage sections dynamically from DB, honoring section visibility toggles, color system, interactive card effect, equal pricing headers, and clean Bengali empty states.
5. Update `/about`, `/projects`, `/services`, `/pricing`, and `/contact` to read real DB data with neutral Bengali empty states and zero developer mentions (`ফেজ`, `অ্যাডমিন`, `ডাটাবেজ`).
6. **Verify & Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and check live HTTP 200 across all public routes against real Supabase.
   - Verify zero hardcoded hex in TSX, zero `ফেজ`/`অ্যাডমিন`/`ডাটাবেজ` in public pages, zero `SUPABASE_SECRET_KEY` imports in public/client files.
   - Confirm clean empty states work gracefully while tables have 0 rows.
   - Commit Phase 3 cleanly and **stop for user approval** before Phase 4.
