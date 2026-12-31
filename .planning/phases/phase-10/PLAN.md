# Phase 10 Plan: Deployment and Documentation (Netlify)

> **Goal:** Prepare the repository and documentation for production deployment on **Netlify** (with Next.js `16.5.3`), including a pre-push secret scan of git history, `netlify.toml`, env var checklist (names only), Netlify trusted IP header, `NEXT_PUBLIC_SITE_URL`, Turnstile & Supabase Auth production setup, a non-technical **Bengali owner usage guide**, a **database & media backup/restore guide**, and **free-tier limits** (including Supabase pausing).

## Scope

### 1. Pre-Push Git History Secret Scan & Private GitHub Repo Setup
- Scan the full git history for leaked secrets, API keys (`sb_secret_`, `eyJ...` JWTs, Turnstile secrets), and `.env.local` commits before pushing (report pass/fail only — never print secret values).
- Provide exact commands to add the user's **private GitHub repo** remote and push `main` (never create/push to a public repo).

### 2. Netlify Configuration (`netlify.toml` & `.env.example`)
- Add `netlify.toml` configured for Next.js `16.5.3` (`@netlify/plugin-nextjs`, build command `npm run build`, Node 20/22).
- Update `.env.example` to include `NEXT_PUBLIC_SITE_URL=` (empty placeholder only — no real values).
- Document the **exact list of environment variables** to add in the **Netlify Dashboard** (names only, no values):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `SUPABASE_SECRET_KEY` *(Server-only — never expose publicly)*
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` *(Production key — never use test keys)*
  - `TURNSTILE_SECRET_KEY` *(Production secret — never use test keys)*
  - `VISITOR_HASH_SALT` *(Strong random string, server-only)*
  - `TRUSTED_IP_HEADER` *(Set to `x-nf-client-connection-ip` on Netlify)*
  - `NEXT_PUBLIC_SITE_URL` *(Live HTTPS URL, e.g., `https://your-domain.com`, no trailing slash — powers `sitemap.xml` and `robots.txt`)*

### 3. Production Hostname Setup Checklist
- **Cloudflare Turnstile:** add the live Netlify/custom domain hostname to the Turnstile widget (remove localhost-only restrictions for production keys).
- **Supabase Auth:** set **Site URL** to the live HTTPS URL, add allowed Redirect URLs (`/admin/**`), and double-check **public signup remains OFF**.
- **Supabase Migrations:** checklist confirming `0001`–`0011` and `seed.sql` are applied in production.

### 4. Documentation (`docs/`)
- **`docs/DEPLOYMENT.md`** — step-by-step Netlify deployment guide, env var names checklist, `TRUSTED_IP_HEADER=x-nf-client-connection-ip`, `NEXT_PUBLIC_SITE_URL`, Turnstile & Supabase Auth production settings, and post-deploy smoke-test checklist.
- **`docs/OWNER_GUIDE_BN.md`** — friendly, non-technical **Bengali owner guide** covering:
  - অ্যাডমিন লগইন ও ভাষা পরিবর্তন (`বাংলা / English`)
  - নতুন প্রজেক্ট ও ছবি আপলোড (স্লাগ, কভার, গ্যালারি, পাবলিশ/ফিচার্ড)
  - ওয়েবসাইটের টেক্সট, হিরো, অ্যাবাউট, সোশ্যাল লিংক ও থিম রঙ পরিবর্তন
  - সেবা (Services) ও মূল্য তালিকা (Pricing) পরিচালনা
  - মন্তব্য ও রেটিং অনুমোদন/লুকানো/মোছা
  - যোগাযোগ বার্তা পড়া, আর্কাইভ ও মোছা
  - পেশাগত পদবি ও মিডিয়া লাইব্রেরি ব্যবহার
  - পাসওয়ার্ড পরিবর্তন ও নিরাপত্তা পরামর্শ
- **`docs/BACKUP_AND_LIMITS.md`** —
  - Database backup/restore guide (`pg_dump` / Supabase Dashboard SQL & CSV export + restore notes).
  - Media Storage backup/restore guide (downloading/uploading the `media` bucket).
  - **Free-tier limits & caveats:** Supabase (500 MB DB, 1 GB Storage, **7-day inactivity pausing** and how to wake/prevent it), Netlify (bandwidth/build minutes/serverless function limits), and Cloudflare Turnstile limits.
- Update `README.md` with concise project overview and links to `docs/DEPLOYMENT.md`, `docs/OWNER_GUIDE_BN.md`, `docs/BACKUP_AND_LIMITS.md`, and `docs/SUPABASE_SETUP.md`.

### 5. Final Tested Feature Checklist & Verification
- Verify `npm run typecheck`, `npm run lint`, and `npm run build` still pass cleanly after adding `netlify.toml` and docs.
- Verify zero hardcoded secrets anywhere in tracked files or docs.
- Commit Phase 10 and provide the final handoff checklist (including pushing to the private GitHub repo once the user supplies the repo URL or pushes themselves).

## Out of Scope
- Modifying application features or database schema (already complete through Phase 9).
- Actually logging into the user's Netlify / Cloudflare / Supabase dashboards or adding live secrets.

## Planned Tasks
1. Run full git-history secret scan (report pass/fail only).
2. Create `netlify.toml` and add `NEXT_PUBLIC_SITE_URL=` to `.env.example`.
3. Write `docs/DEPLOYMENT.md`, `docs/OWNER_GUIDE_BN.md`, and `docs/BACKUP_AND_LIMITS.md`, and update `README.md`.
4. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
5. Update `.planning/ROADMAP.md` & `.planning/STATE.md`, commit Phase 10, and provide final Netlify deployment instructions.
