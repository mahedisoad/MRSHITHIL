# Requirements

Derived from [PROMPT.md](file:///d:/Desktop/portfolio/PROMPT.md). **ADDENDUM rules override any conflicting body text.**

## 1. Public Website & Localization
- [ ] **REQ-LANG-01:** Public website and error/success/form messages entirely in Bengali (`Hind Siliguri` / `Noto Sans Bengali`).
- [ ] **REQ-LANG-02:** Admin Dashboard (including `/admin/login`) provides a `বাংলা | English` switch stored in `admin_locale` cookie (default `bn`), with all labels, buttons, validation, confirm dialogs, and server action toasts sourced from `bn.ts` / `en.ts` dictionaries. Public website stays Bengali-only.
- [ ] **REQ-RESP-01:** Mobile-first responsive design across desktop, laptop, tablet, and mobile with no horizontal overflow.
- [ ] **REQ-HOME-01:** Dynamic homepage sections in order: Hero, Projects (white), Services (Dust Grey light opacity), Pricing (white, featured Yale Blue header), About (Dust Grey light opacity), Testimonials (white), Contact CTA (Yale Blue, white text), Footer (Graphite, white text).
- [ ] **REQ-DESIGN-01:** Color system strictly via CSS variables in `globals.css` (`#ffffff`, `#353535` Graphite, `#284b63` Yale Blue, `#3c6e71` Stormy Teal, `#d9d9d9` Dust Grey) with no hardcoded hex in components and no small Stormy Teal text on Dust Grey.
- [ ] **REQ-DESIGN-02 (ADDENDUM):** Admin can change theme colors (`primary`, `accent`, `dark`, `muted`) in Website Settings, stored in `site_settings` (`theme_colors` JSONB), applied as CSS variables, with hex validation, low-contrast warnings, and a "Reset to default" button.
- [ ] **REQ-NAV-01:** Menu order: হোম, প্রজেক্ট, সেবা, মূল্য তালিকা, আমার সম্পর্কে, যোগাযোগ.
- [ ] **REQ-HOME-02:** Admin can enable/disable individual homepage sections and edit their content.
- [ ] **REQ-ABOUT-01:** Dedicated About page (bio, experience, skills/specializations, background, work approach, social links, profile image) — fully Admin-editable.
- [ ] **REQ-TITLES-01 (ADDENDUM):** Experience, headline, and professional titles are database-driven. Admin can add, edit, hide, reorder, and delete titles. Never hardcoded.
- [ ] **REQ-PORT-01:** Projects gallery page with category filtering, search, cover image, title, category, short description, view count, and detail link.
- [ ] **REQ-PORT-02 (ADDENDUM):** Individual project details page uses **English URL slugs** (`/projects/[slug]`).
- [ ] **REQ-PORT-03:** Project details page displays cover image, multi-image gallery with lightbox/fullscreen preview, description, category, location, design type, completion date, metadata, view count, avg rating, rating count, visitor comments, and review/comment form.
- [ ] **REQ-SERV-01:** Dedicated Services page (title, description, image/icon, optional starting price, relevant projects, contact button).
- [ ] **REQ-PRICE-01:** Dedicated Pricing page (name, BDT `৳` price, description, features list, revisions, delivery time, optional image, active/inactive, featured).
- [ ] **REQ-CONTACT-01:** Contact page with DB-backed inquiry form (name, email, optional phone, subject, message), social/Fiverr links.
- [ ] **REQ-WA-01 (ADDENDUM):** WhatsApp contact button with phone number editable in Admin.

## 2. View Counter, Ratings & Comments
- [ ] **REQ-VIEW-01 (ADDENDUM):** Every new project starts with an initial view count of `100` (flagged as starting count, not actual verified visitors).
- [ ] **REQ-VIEW-02:** Opening a project details page increments view count using anonymous visitor/session dedup over a 24-hour window; persists in DB across refreshes/restarts.
- [ ] **REQ-RATE-01 (ADDENDUM):** Projects with zero approved visitor ratings display `4.75 / 5`. Once approved ratings exist, display actual dynamic average (`sum / count`) and total count. Admin clearly distinguishes initial vs. actual.
- [ ] **REQ-RATE-02 (ADDENDUM):** Star-only ratings (1–5) are **auto-approved** with anonymous session/browser dedup and server-side rate limiting.
- [ ] **REQ-CMT-01:** No login, account, email, or OTP required to comment or rate. Optional name defaults to `অজ্ঞাত দর্শক`.
- [ ] **REQ-CMT-02 (ADDENDUM):** Text comments default to `pending` status and appear publicly only after Admin approval.
- [ ] **REQ-CMT-03:** Combined comment + rating submission links cleanly to the project as one review record (or synchronized submission); comment remains `pending` until moderated.
- [ ] **REQ-SPAM-01 (ADDENDUM):** Honeypot field + **Cloudflare Turnstile** + server-side rate limiting on public forms (comments, ratings, contact).

## 3. Admin Dashboard (`/admin`)
- [ ] **REQ-ADM-01:** Overview metrics: total/published projects, total views, total/pending comments, total approved ratings, average rating, total services, total pricing packages, new contact inquiries.
- [ ] **REQ-ADM-02:** Website Settings (name, logo, favicon, hero, about, experience, headline, contact info, WhatsApp number, email, phone, social links, footer, copyright, nav labels, SEO title/desc, homepage section toggles).
- [ ] **REQ-ADM-03:** Professional Titles manager (add, edit, hide, reorder, delete).
- [ ] **REQ-ADM-04:** Project & Category management (CRUD, publish/unpublish, feature/unfeature, English slug, multiple images, cover selection, drag/order gallery, metadata, view/rating/comment stats).
- [ ] **REQ-ADM-05:** Service management (CRUD, image, enable/disable, display order).
- [ ] **REQ-ADM-06:** Pricing package management (CRUD, BDT `৳`, features, revisions, delivery time, enable/disable, feature).
- [ ] **REQ-ADM-07:** Comment moderation (list all, filter by project/status, approve, hide, delete).
- [ ] **REQ-ADM-08:** Testimonial management (CRUD, publish/unpublish, optional designation/image/rating).
- [ ] **REQ-ADM-09:** Contact inquiry management (view, mark read/unread, archive, delete).
- [ ] **REQ-ADM-10:** Media library (upload, browse, reuse, delete unused media).
- [ ] **REQ-ADM-11:** Admin account management (secure Supabase Auth).

## 4. Media, Security, SEO & Operations
- [ ] **REQ-MEDIA-01 (ADDENDUM):** Compress uploaded images to **WebP (max 2000px wide)** and generate **thumbnails** before/during upload to Supabase Storage.
- [ ] **REQ-MEDIA-02:** Validate file types and file sizes server-side/client-side.
- [ ] **REQ-SEC-01 (ADDENDUM):** Disable public signup in Supabase Auth.
- [ ] **REQ-SEC-02 (ADDENDUM):** All admin RLS policies explicitly check an admin role (`profiles.role = 'admin'`).
- [ ] **REQ-SEC-03:** Public read access only for published/approved content. Never expose `SUPABASE_SECRET_KEY` to client code.
- [ ] **REQ-SEC-04:** Server-side input validation (e.g. Zod), XSS protection, and rate limiting.
- [ ] **REQ-SEO-01:** Dynamic page titles, meta descriptions (per-project SEO fields), Open Graph metadata, `sitemap.xml`, `robots.txt`, structured data, lazy loading, semantic HTML.
- [ ] **REQ-DEPLOY-01 (ADDENDUM):** Deploy on **Cloudflare** or **Netlify** (not Vercel Hobby).
- [ ] **REQ-BACKUP-01 (ADDENDUM):** Database and media backup/export guide included in final deliverables.

## 5. Process & Constraints
- [ ] **REQ-PROC-01 (ADDENDUM):** Stop after each phase, list what was tested, and wait for user approval.
- [ ] **REQ-PROC-02 (ADDENDUM):** Do not scrape/rely on Behance or Fiverr links; use owner-provided content and editable placeholders.
- [ ] **REQ-PROC-03:** Never invent credentials, project names, client names, awards, qualifications, or social URLs.
