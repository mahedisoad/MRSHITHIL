# Project: Architecture Portfolio (MR. shithel)

## Overview
A complete, dynamic, database-driven **Bengali** architecture and 3D visualization portfolio website with a secure Admin Dashboard (`/admin`) for **MR. shithel** (Bangladesh).

Every public section, project, gallery image, category, service, pricing package, testimonial, professional title, headline, experience stat, WhatsApp number, and SEO setting is managed from the Admin Dashboard without writing code.

## Core Decisions & Constraints (including ADDENDUM overrides)
- **Language:** Bengali primary language for the public site and Admin labels where practical. Font: `Hind Siliguri` (with `Noto Sans Bengali` fallback).
- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, RLS), Cloudflare Turnstile.
- **Hosting:** Cloudflare (Pages/Workers) or Netlify — **not** Vercel Hobby.
- **No fabricated content:** Do not invent project names, client names, awards, qualifications, or social URLs. Do not scrape/rely on Behance or Fiverr links; use editable placeholders until the owner provides content.
- **Owner reference info (all editable in Admin):**
  - Name: `MR. shithel`
  - Location: Bangladesh
  - Availability: Freelance and Full-time
  - Main Service: Home Design Solution
  - Experience: `5+ years` (editable)
  - Professional titles (Civil Engineer, Architect, 3D Visualizer and Render Expert, Junior Architect and Engineer) & headline: **CRUD-editable** in Admin (add, edit, hide, reorder, delete — never hardcoded).
  - Reference links (editable placeholders): Behance (`https://www.behance.net/mrshithel111`), Fiverr (`https://www.fiverr.com/architect01?up_rollout=true`).
- **URL slugs:** English slugs for project URLs (e.g. `/projects/modern-duplex-villa`).
- **Initial metrics:**
  - New projects start with an initial view count of `100` (tracked as starting count, not verified visitors; anonymous 24h dedup prevents refresh spam).
  - Projects with no approved visitor ratings display `4.75 / 5`; once approved ratings exist, display actual dynamic average and total count, clearly distinguishing initial vs. actual in Admin.
- **Anonymous visitor feedback:** No login, email, OTP, or registration required for ratings or comments. Empty commenter name displays as `অজ্ঞাত দর্শক`.
- **Moderation rules (ADDENDUM):**
  - **Star-only ratings** are **auto-approved** (rate limited).
  - **Text comments** remain **pending** by default until Admin approves.
- **Spam protection:** Honeypot field + Cloudflare Turnstile + server-side rate limiting.
- **Media processing:** Compress uploads to **WebP (max 2000px wide)** and generate **thumbnails**.
- **WhatsApp:** Floating/inline WhatsApp contact button with number editable in Admin.
- **Auth & Security:** Public signup disabled in Supabase Auth. All admin RLS policies explicitly verify an admin role. No service-role key exposed to the client.
- **Workflow gate (ADDENDUM):** Stop after **each phase**, list what was tested, and wait for user approval before starting the next phase.
- **Deliverables:** Include a database and media backup/export guide in Phase 10.
- **Color System (CSS variables in `globals.css`, no hardcoded hex in components):**
  - `#ffffff` (main page background, cards, text on dark areas)
  - `#353535` Graphite (body text, headings, footer background, admin sidebar)
  - `#284b63` Yale Blue (primary buttons, links, active menu item, CTA band)
  - `#3c6e71` Stormy Teal (hover states, category badges, icons, small accents)
  - `#d9d9d9` Dust Grey (alternate section backgrounds, borders, dividers, skeletons)
  - Contrast rule: never use small Stormy Teal text on Dust Grey.
- **Menu & Homepage Order:** হোম, প্রজেক্ট, সেবা, মূল্য তালিকা, আমার সম্পর্কে, যোগাযোগ (Testimonials sit just before যোগাযোগ).
- **Section Surfaces:** Header (white, Dust Grey bottom border) → Hero (image with Graphite overlay, white text, Yale Blue button) → Projects (white) → Services (Dust Grey light opacity) → Pricing (white, featured package Yale Blue header) → About (Dust Grey light opacity) → Testimonials (white) → Contact CTA (Yale Blue, white text) → Footer (Graphite, white text).
- **Admin-Editable Theme Colors:** Admin can edit `primary`, `accent`, `dark`, and `muted` theme colors in Website Settings. Stored in `site_settings` (`theme_colors` JSONB), applied as CSS variables, hex-validated, low-contrast warned, with a **Reset to default** option.
- **Admin বাংলা / English Switch:** Admin panel only (including `/admin/login`) supports `বাংলা | English` via `admin_locale` cookie (default `bn`). All admin UI, validation, confirm dialogs, and server-action toasts must use `src/lib/i18n/dictionaries/bn.ts` and `en.ts`. Public site remains Bengali-only.
