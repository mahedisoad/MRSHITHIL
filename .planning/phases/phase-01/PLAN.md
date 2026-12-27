# Phase 1 Plan: Project Setup, Design System, and Responsive Layout

> **Goal:** Establish the Next.js + TypeScript + Tailwind foundation, Bengali typography, architectural design tokens, reusable UI primitives, and responsive public + admin layout shells — with zero hardcoded fake portfolio data and zero backend logic yet.

## Scope

### In Scope
- Next.js (App Router) + TypeScript + Tailwind CSS setup in `d:\Desktop\portfolio` (preserving `PROMPT.md`, `README.md`, `TASKS.md`, `.env.example`, `.gitignore`, and `.planning/`).
- Minimal dependencies only: `lucide-react` (icons) and standard Next.js/Tailwind tooling.
- Bengali typography via `next/font/google`: `Hind_Siliguri` (primary) + `Noto_Sans_Bengali` (fallback), `<html lang="bn">`.
- Architectural design system in `src/app/globals.css` (warm off-white canvas, stone/concrete hairlines, deep charcoal text, restrained bronze/slate accent, generous Bengali line-heights).
- Reusable UI primitives in `src/components/ui/`.
- Responsive Public shell (`Header`, mobile drawer, `Footer`, `WhatsAppButton` shell) and structural placeholder pages for `/`, `/about`, `/projects`, `/services`, `/pricing`, `/contact`.
- Responsive Admin shell (desktop sidebar, mobile drawer, top bar) and structural placeholder `/admin/page.tsx`.
- Clean scripts in `package.json`: `dev`, `build`, `start`, `lint`, `typecheck`.

### Out of Scope (Deferred)
- Supabase client, schema, migrations, storage, and Auth middleware → **Phase 2**.
- Database-driven `site_settings`, `professional_titles`, and dynamic homepage content → **Phase 3**.
- Projects CRUD, English slugs, WebP + thumbnail upload pipeline, lightbox → **Phase 4**.
- Services & pricing CRUD → **Phase 5**.
- View counter (initial `100`), ratings (initial `4.75`), comments, Turnstile, honeypot → **Phase 6**.
- Testimonials & contact form persistence → **Phase 7**.

## Planned Tasks

1. **Bootstrap Next.js + TypeScript + Tailwind**
   - Create `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, and ESLint config (no overwrite of existing docs/git files).
   - Install dependencies (`next`, `react`, `react-dom`, `lucide-react`, TypeScript, Tailwind CSS, ESLint).
   - Configure `images: { unoptimized: true }` or Cloudflare/Netlify-compatible image settings ready for later phases.

2. **Typography & Design System**
   - Configure `src/app/layout.tsx` with `Hind_Siliguri` and `Noto_Sans_Bengali` CSS variables and `<html lang="bn">`.
   - Define architectural color, spacing, radius, shadow, and typography tokens in `src/app/globals.css` with accessible contrast and smooth subtle transitions.
   - Add Bengali-safe line-heights (`1.6–1.75` for body, `1.25–1.35` for headings) to prevent matra clipping.

3. **Core UI Primitives (`src/components/ui/`)**
   - `button.tsx` (variants: `primary`, `secondary`, `outline`, `ghost`; sizes: `sm`, `md`, `lg`; touch-friendly min heights).
   - `card.tsx` (clean bordered architectural surface).
   - `badge.tsx` (neutral/accent status pills).
   - `container.tsx` (centered responsive max-width wrapper with consistent horizontal padding).
   - `section-header.tsx` (eyebrow, Bengali title, optional subtitle & action slot).
   - `input.tsx` & `textarea.tsx` (accessible focus rings, error message slot).

4. **Public Layout Shell (`src/components/public/` & `src/app/(public)/`)**
   - `header.tsx`: Brand mark slot, desktop nav links (হোম, আমার সম্পর্কে, প্রজেক্ট, সেবা, মূল্য তালিকা, যোগাযোগ), mobile hamburger + slide-down/drawer menu, focus & Escape-key handling.
   - `footer.tsx`: Navigation column, editable contact/social placeholder column, copyright line.
   - `whatsapp-button.tsx`: Floating accessible WhatsApp CTA that renders only when a valid phone number prop is supplied (no hardcoded personal number).
   - `src/app/(public)/layout.tsx` wrapping all public routes.
   - Structural placeholder pages for `/`, `/about`, `/projects`, `/services`, `/pricing`, and `/contact` using neutral Bengali layout labels (no invented project names, clients, awards, or URLs).

5. **Admin Layout Shell (`src/components/admin/` & `src/app/admin/`)**
   - `admin-shell.tsx`: Persistent sidebar on `lg+`, slide-over drawer on mobile/tablet, active route highlight, top bar with page title & public-site link.
   - Bengali navigation items matching [ARCHITECTURE.md](file:///d:/Desktop/portfolio/.planning/ARCHITECTURE.md): ড্যাশবোর্ড, প্রজেক্ট, ক্যাটাগরি, সেবা, মূল্য তালিকা, মন্তব্য, টেস্টিমোনিয়াল, বার্তা, পদবি, মিডিয়া, সেটিংস, অ্যাকাউন্ট.
   - `src/app/admin/layout.tsx` and placeholder `src/app/admin/page.tsx` showing empty KPI card skeletons (clearly indicating DB connection arrives in Phase 2).

6. **Verification & Phase 1 Exit Gate**
   - Run `npm run typecheck`, `npm run lint`, and `npm run build` — all must exit `0`.
   - Start dev server and inspect key viewports (`1440×900`, `1024×768`, `768×1024`, `375×812`) for:
     - Zero horizontal overflow (`scrollWidth <= innerWidth`).
     - Bengali font loading and clean spacing/clipping check.
     - Working public mobile nav drawer and admin mobile sidebar drawer.
     - No broken navigation links on public routes.
   - Commit Phase 1 cleanly and **stop for user approval** before Phase 2.

## Expected Files Created
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`
- `src/app/globals.css`, `src/app/layout.tsx`
- `src/components/ui/{button,card,badge,container,section-header,input,textarea}.tsx`
- `src/components/public/{header,footer,whatsapp-button}.tsx`
- `src/components/admin/admin-shell.tsx`
- `src/app/(public)/layout.tsx`
- `src/app/(public)/page.tsx`, `about/page.tsx`, `projects/page.tsx`, `services/page.tsx`, `pricing/page.tsx`, `contact/page.tsx`
- `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`

## Acceptance Criteria
- [ ] App compiles, lints, typechecks, and builds cleanly.
- [ ] Bengali typography (`Hind Siliguri` / `Noto Sans Bengali`) renders cleanly across headings and body text.
- [ ] Minimal architectural design system is consistent across public and admin shells.
- [ ] Mobile, tablet, laptop, and desktop layouts have no horizontal overflow.
- [ ] Zero fake project names, client names, awards, qualifications, or secret keys.
- [ ] Ready for user approval to proceed to Phase 2.
