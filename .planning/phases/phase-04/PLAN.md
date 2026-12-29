# Phase 4 Plan: Project Management and Image Gallery

> **Goal:** Build full Admin CRUD for project categories and projects (English slugs, publish/feature, multi-image WebP compression up to 2000px + thumbnails, cover selection, reorder, delete) and public `/projects` (filter + search) and `/projects/[slug]` detail pages with an accessible lightbox gallery. Every admin action and upload route calls `requireAdmin()` on the server.

## Scope

### In Scope
- **Server Auth Enforcement:** Every Admin Server Action and API route handler (`/api/admin/media/upload`) calls `await requireAdmin()` first and validates inputs with Zod.
- **Image Compression & Upload Pipeline (`src/lib/media/webp.ts` + `src/app/api/admin/media/upload/route.ts`):**
  - Client-side `<canvas>` compression converts JPEG/PNG/WebP to **WebP (max 2000px wide)** + **thumbnail (max 600px wide)** — 100% compatible with Cloudflare/Netlify runtimes (no native C++ `sharp` binary dependency).
  - Server route calls `requireAdmin()`, enforces MIME allowlist (`image/webp`, `image/jpeg`, `image/png` — **no SVG**) and max 5 MB per file, uploads both main & thumb to Supabase Storage `media` bucket, and inserts into `public.media_files`.
- **Admin Categories CRUD (`/admin/categories`):**
  - List, create, edit, and delete categories (`name`, English `slug` `/^[a-z0-9-]+$/`, `description`, `sort_order`).
- **Admin Projects CRUD (`/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]`):**
  - List all projects (draft + published) with category, status badge, featured badge, view count (`initial_view_count + actual_view_count`), quick publish/unpublish & feature/unfeature toggles, and delete.
  - Create/edit project form: `title`, English `slug`, `category_id`, `short_description`, `description`, `location`, `design_type`, `completion_date`, `details` (JSON key-value pairs), `status`, `is_featured`, `sort_order`, `seo_title`, `seo_description`.
  - Multi-image gallery manager: upload multiple images, set cover (`is_cover` + syncs `projects.cover_image_url` & `cover_thumb_url`), reorder (`sort_order` up/down), edit `alt_text`, and remove image.
- **Admin Sidebar Update (`src/components/admin/admin-shell.tsx`):**
  - Enable `প্রজেক্ট` (`/admin/projects`) and `ক্যাটাগরি` (`/admin/categories`) links.
- **Public Projects Gallery (`/projects`) & Detail Page (`/projects/[slug]`):**
  - `/projects`: Category filter + search input (by title, short description, location, category).
  - `/projects/[slug]`: Dynamic `generateMetadata()` (SEO title/desc + OG cover image), project metadata, description, `details`, view count (`initial_view_count + actual_view_count`), initial rating display (`4.75`), and interactive **Lightbox** gallery (prev/next, keyboard `Escape`/`ArrowLeft`/`ArrowRight`, touch-friendly close).

### Out of Scope (Deferred)
- Services & Pricing Admin CRUD → **Phase 5**.
- Live view count increment (24h dedup), star rating submission, comments & Turnstile → **Phase 6**.
- Testimonials CRUD & Contact form submission → **Phase 7**.
- Full Media Library browser (`/admin/media`) & Website Settings editor → **Phase 8**.

## Planned Tasks
1. **Media & Slug Utilities:**
   - `src/lib/utils/slug.ts` (`isValidEnglishSlug`, `toEnglishSlug`).
   - `src/lib/media/webp.ts` (browser `<canvas>` WebP compressor: main max 2000px + thumb max 600px).
   - `src/app/api/admin/media/upload/route.ts` (`requireAdmin()`, MIME & size validation, Storage upload, `media_files` insert).
2. **Admin Queries & Actions:**
   - `src/lib/queries/admin-projects.ts` (server-side queries gated by `requireAdmin()`).
   - `src/app/admin/categories/actions.ts` (`requireAdmin()` + Zod CRUD).
   - `src/app/admin/projects/actions.ts` (`requireAdmin()` + Zod CRUD, publish/feature toggles, gallery cover/reorder/delete).
3. **Admin UI Pages & Components:**
   - Update `AdminShell` to activate `/admin/projects` and `/admin/categories`.
   - `/admin/categories/page.tsx` + category manager component.
   - `/admin/projects/page.tsx` (table/cards with quick toggles + delete).
   - `/admin/projects/new/page.tsx` & `/admin/projects/[id]/page.tsx` + `ProjectForm` + `ProjectGalleryManager`.
4. **Public Projects & Lightbox:**
   - Add `getPublishedProjectBySlug(slug)` and `getProjectImages(projectId)` to `src/lib/queries/public.ts`.
   - Upgrade `/projects/page.tsx` with category filter & search.
   - Create `/projects/[slug]/page.tsx` and `src/components/public/project-lightbox.tsx`.
5. **Verification & Phase 4 Exit Gate:**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build` (or route checks).
   - Verify every admin action & upload route calls `requireAdmin()`.
   - Verify zero hardcoded hex in TSX, zero developer mentions on public pages.
   - Commit Phase 4 and **stop for user approval** before Phase 5.
