# Architecture Plan (PROMPT.md Section 17)

Pre-implementation architecture covering the 8 planning items required before Phase 1.

## 1. Project Architecture
- **Frontend & Server:** Next.js (App Router) with TypeScript and Tailwind CSS. Server Components for SEO-friendly public pages; Server Actions / Route Handlers for mutations, view tracking, ratings, comments, contact submissions, and Turnstile verification.
- **Database, Auth & Storage:** Supabase (PostgreSQL with RLS, Supabase Auth for Admin only with public signup disabled, Supabase Storage for WebP images and thumbnails).
- **Spam Protection:** Hidden honeypot field + Cloudflare Turnstile verification (server-side) + rate limiting (DB-backed sliding window keyed by hashed IP/session fingerprint so no raw PII is stored).
- **Hosting:** Cloudflare (Pages/Workers) or Netlify (free tier, compatible with Next.js).

## 2. Planned Folder Structure
```
src/
├── app/
│   ├── (public)/               # /, /about, /projects, /projects/[slug], /services, /pricing, /contact
│   ├── admin/                  # /admin/login, /admin (dashboard), projects, categories, services,
│   │                           # pricing, comments, testimonials, messages, titles, media, settings, account
│   ├── api/                    # /api/views, /api/reviews, /api/contact, /api/media/upload
│   ├── layout.tsx              # Bengali fonts, global metadata
│   ├── sitemap.ts              # Dynamic sitemap.xml
│   └── robots.ts               # robots.txt
├── components/
│   ├── ui/                     # Reusable buttons, inputs, cards, modals, badges, star rating
│   ├── public/                 # Header, Footer, WhatsAppButton, ProjectCard, Lightbox, CommentForm
│   └── admin/                  # Sidebar, DataTable, ImageUploader (WebP+thumb), SectionToggle
├── lib/
│   ├── supabase/               # client.ts, server.ts, admin.ts (server-only), middleware.ts
│   ├── validation/             # Zod schemas
│   ├── security/               # turnstile.ts, rate-limit.ts, sanitize.ts, visitor-token.ts
│   ├── media/                  # webp-compress.ts (max 2000px + thumbnail)
│   └── utils/                  # slugify (English), formatters (BDT ৳, Bengali digits if desired)
└── types/                      # database.ts, domain types
supabase/
├── migrations/                 # Reproducible SQL migrations + RLS policies
└── seed.sql                    # Optional minimal structural defaults (settings row, no fake projects)
```

## 3. Database Schema (Supabase PostgreSQL)
1. **`profiles`** — `id` (PK, FK `auth.users`), `full_name`, `role` (`'admin' | 'user'`, default `'user'`), `created_at`, `updated_at`.
2. **`site_settings`** — Singleton row (`id = 1`): `site_name`, `owner_name`, `logo_url`, `favicon_url`, `profile_image_url`, `hero_heading`, `hero_description`, `hero_image_url`, `experience_text`, `headline`, `about_bio`, `about_background`, `about_approach`, `skills` (jsonb), `location`, `availability`, `email`, `phone`, `whatsapp_number`, `behance_url`, `fiverr_url`, `social_links` (jsonb), `nav_labels` (jsonb), `homepage_sections` (jsonb toggles/order), `theme_colors` (jsonb: `{ primary, accent, dark, muted }`, hex-validated with default `#284b63`, `#3c6e71`, `#353535`, `#d9d9d9`), `footer_text`, `copyright_text`, `seo_title`, `seo_description`, `updated_at`.
3. **`professional_titles`** *(ADDENDUM)* — `id`, `title_bn`, `title_en`, `is_visible` (bool), `sort_order` (int), `created_at`, `updated_at`.
4. **`pages`** — Optional CMS-editable static/section copy overrides (`slug` unique, `title`, `content` jsonb, `seo_title`, `seo_description`, `is_published`, `updated_at`).
5. **`project_categories`** — `id`, `name`, `slug` (unique, English), `description`, `sort_order`, `created_at`.
6. **`projects`** — `id`, `title`, `slug` (unique, English), `category_id` (FK), `short_description`, `description`, `location`, `design_type`, `completion_date`, `details` (jsonb), `cover_image_url`, `cover_thumb_url`, `status` (`'draft' | 'published'`), `is_featured` (bool), `initial_view_count` (int, default `100`), `actual_view_count` (int, default `0`), `initial_rating` (numeric(3,2), default `4.75`), `seo_title`, `seo_description`, `sort_order`, `published_at`, `created_at`, `updated_at`.
7. **`project_images`** — `id`, `project_id` (FK cascade), `media_file_id` (FK nullable), `image_url`, `thumb_url`, `alt_text`, `is_cover` (bool), `sort_order` (int), `created_at`.
8. **`project_views`** — `id`, `project_id` (FK cascade), `visitor_hash` (text, hashed anonymous cookie/token), `viewed_at` (timestamptz). Unique/indexed for 24h window checks.
9. **`project_ratings`** — `id`, `project_id` (FK cascade), `rating` (int 1–5 CHECK), `visitor_hash` (text), `status` (`'approved' | 'pending' | 'hidden'`), `created_at`. Star-only submissions auto-set `'approved'` (rate limited).
10. **`project_comments`** — `id`, `project_id` (FK cascade), `rating_id` (FK nullable, links combined review), `author_name` (text, default `'অজ্ঞাত দর্শক'`), `comment` (text), `visitor_hash` (text), `status` (`'pending' | 'approved' | 'hidden'`), `created_at`, `updated_at`. Text comments always start `'pending'`.
11. **`services`** — `id`, `title`, `slug`, `description`, `image_url`, `thumb_url`, `icon`, `starting_price` (numeric nullable), `related_category_id` (FK nullable), `is_active` (bool), `sort_order` (int), `created_at`, `updated_at`.
12. **`pricing_packages`** — `id`, `name`, `price_bdt` (numeric), `short_description`, `features` (jsonb array), `revisions` (text), `delivery_time` (text), `image_url`, `thumb_url`, `is_featured` (bool), `is_active` (bool), `sort_order` (int), `created_at`, `updated_at`.
13. **`testimonials`** — `id`, `client_name`, `client_designation`, `content`, `client_image_url`, `rating` (int 1–5 nullable), `is_published` (bool), `sort_order` (int), `created_at`, `updated_at`.
14. **`contact_messages`** — `id`, `name`, `email`, `phone` (nullable), `subject`, `message`, `status` (`'unread' | 'read' | 'archived'`), `created_at`.
15. **`media_files`** — `id`, `storage_path`, `thumb_path`, `public_url`, `thumb_url`, `file_name`, `mime_type` (`image/webp`), `width`, `height`, `size_bytes`, `alt_text`, `uploaded_by` (FK `profiles`), `created_at`.
16. **`rate_limit_events`** — `id`, `action` (text), `key_hash` (text), `created_at` (for DB-backed rate limiting without external Redis).

## 4. Key Relationships
- `project_categories` 1 → N `projects`
- `projects` 1 → N `project_images`, `project_views`, `project_ratings`, `project_comments`
- `project_ratings` 1 ↔ 0..1 `project_comments` (when submitted together)
- `media_files` 0..1 → N `project_images` (safe delete checks references across projects, services, pricing, testimonials, settings)
- `profiles` (admin) manages all content; anonymous visitors interact only via constrained public endpoints/RPCs.

## 5. Public Page Structure
- Menu order: হোম, প্রজেক্ট, সেবা, মূল্য তালিকা, আমার সম্পর্কে, যোগাযোগ
- `/` — Dynamic Homepage in order: Hero (Graphite overlay, white text, Yale Blue button), Featured Projects (white), Services Overview (Dust Grey light opacity), Pricing Overview (white, featured Yale Blue header), About Preview (Dust Grey light opacity), Testimonials (white), Contact CTA (Yale Blue, white text)
- `/projects` — Gallery with category filter & search
- `/projects/[slug]` — English slug details, multi-image gallery + lightbox, view count, rating summary & star submission, comment list & form
- `/services` — Active services with optional starting price & linked examples
- `/pricing` — Active BDT (`৳`) packages with featured highlight
- `/about` — Biography, experience, professional titles, skills, work approach, social links
- `/contact` — DB-backed inquiry form + social/Fiverr + WhatsApp button

## 6. Admin Dashboard Structure (`/admin`)
- **Admin i18n:** `admin_locale` cookie (`'bn' | 'en'`, default `'bn'`) toggled via `AdminLanguageSwitch` (including `/admin/login`). All labels, validation, confirms, and server action/upload messages live in `src/lib/i18n/dictionaries/{bn,en}.ts` and are read via `getAdminT()` (server) / `useAdminI18n()` (client).
- `/admin/login` — Email/password login (no public signup)
- `/admin` — Overview KPIs (explicitly separating initial vs. actual views & ratings)
- `/admin/projects` & `/admin/projects/[id]` — CRUD, English slug, gallery upload/reorder/cover
- `/admin/categories` — Project categories CRUD
- `/admin/services` — Services CRUD + ordering
- `/admin/pricing` — Pricing packages CRUD + featured/active toggles
- `/admin/comments` — Comment moderation queue (filter by project/status)
- `/admin/testimonials` — Testimonials CRUD
- `/admin/messages` — Contact inquiries inbox
- `/admin/titles` — Professional titles CRUD + hide + reorder
- `/admin/media` — Media library + unused file deletion
- `/admin/settings` — Site settings, hero, about, WhatsApp, social, nav labels, homepage section toggles, SEO
- `/admin/account` — Password update / session info

## 7. Authentication & Security Strategy
- **Supabase Auth:** Disable public signup in Supabase dashboard. Create admin user manually and set `profiles.role = 'admin'`.
- **Helper SQL function:** `public.is_admin()` checks `EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')`.
- **RLS policies:** Every admin write/read policy requires `public.is_admin()`. Public `SELECT` limited to published/active/approved rows only.
- **Public mutations:** Performed via validated server routes/actions (honeypot + Turnstile + rate limiting + Zod). `SUPABASE_SECRET_KEY` is strictly server-only (`import 'server-only'`).
- **Uploads:** Restrict MIME types and size; convert to WebP (max 2000px wide) + thumbnail before storing in Supabase Storage.

## 8. Deployment Plan
- **Target:** Cloudflare (Pages / Workers via OpenNext) or Netlify (free tier), **not** Vercel Hobby.
- **Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
- **Backup/Export:** Documented SQL (`pg_dump` / Supabase dashboard export) + Storage bucket export/sync process in Phase 10.
