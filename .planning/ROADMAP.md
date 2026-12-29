# Roadmap

Preserves the exact **10 phases from PROMPT.md Section 17**.

> **Gate rule (ADDENDUM):** Stop after each phase, report what was implemented and tested, and wait for explicit user approval before starting the next phase.

| Phase | Name | Focus & Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **1** | Project setup, design system, and responsive layout | Next.js + TypeScript + Tailwind setup, Bengali font (`Hind Siliguri` / `Noto Sans Bengali`), design tokens, responsive public shell (Header, Footer, WhatsApp button placeholder) & `/admin` layout shell, mobile/desktop overflow checks | Complete |
| **2** | Database schema, Supabase configuration, and authentication | SQL migrations for all tables (incl. `professional_titles`, `site_settings.theme_colors`), indexes, constraints, RLS policies checking `admin` role, Supabase Storage bucket policies, disabled public signup config guide, Auth middleware & `/admin/login` | Complete |
| **3** | Public website and dynamic homepage | DB-driven `site_settings` (incl. runtime `theme_colors` CSS variables), `professional_titles`, homepage sections (toggleable on/off, exact order & palette), About page, read-only `/projects`, `/services`, `/pricing`, `/contact`, SEO metadata foundation | Complete |
| **4** | Project management and image gallery | Categories & Projects CRUD (English slugs, `requireAdmin()` on every action), multi-image WebP compression (max 2000px) + thumbnail generator, Supabase Storage upload, cover selection, gallery reordering, public `/projects` (filter + search) & `/projects/[slug]` with lightbox | Complete |
| **5** | Services and pricing management | Services & Pricing Packages CRUD in Admin (`requireAdmin()`, `bn`/`en` dictionaries, toasts, WebP image upload, BDT `৳`, features, revisions, delivery time, active/featured, ordering), immediate sync to `/`, `/services`, `/pricing` | Complete |
| **6** | View counter, dynamic ratings, and comment system | Initial `100` views + atomic 24h salted-hash dedup; `4.75` initial rating until approved ratings exist; star-only auto-approved; text comments pending (linked rating counts only after approval); honeypot + Turnstile + rate limiting; `/admin/comments` moderation (`bn`/`en`, toasts) | Complete (awaiting SQL & approval) |
| **7** | Testimonials and contact inquiry management | Testimonials CRUD (publish/unpublish) & public display; Contact form (honeypot + Turnstile + rate limit) saving to DB; editable WhatsApp button; Admin inquiry inbox (read/unread/archive/delete) | Pending |
| **8** | Complete Admin Dashboard | Overview metrics cards (real vs. initial rating/view distinction), Website Settings editor (incl. logo/favicon/nav/footer/SEO/sections/experience/headline/**theme colors with hex validation, contrast warning & Reset to default**), Professional Titles manager, Media library (browse/reuse/delete unused), Admin account page | Pending |
| **9** | Security, validation, responsive testing, and bug fixing | RLS policy audit, auth & unauthorized access tests, Zod validation & XSS checks, Turnstile/rate-limit verification, responsive testing across viewports, SEO (`sitemap.xml`, `robots.txt`, OG tags, structured data), bug fixes | Pending |
| **10** | Deployment and documentation | Cloudflare Pages or Netlify deployment setup, env var docs, free-tier limits, Admin setup & non-technical owner usage guide, **database & media backup/export guide**, final tested feature checklist | Pending |
