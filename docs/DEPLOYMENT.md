# Deployment Guide (Netlify + Supabase + Cloudflare Turnstile)

This project runs **Next.js 16.5.3** with Netlify's built-in zero-config Next.js (OpenNext) runtime. Do **not** install or pin `@netlify/plugin-nextjs`.

## 1. Environment Variables to Add in Netlify Dashboard
Go to **Site configuration → Environment variables → Add a variable** and add these **exact names** (never commit real values to Git):

| Variable Name | Scope | Notes |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Build & Runtime | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public / Build & Runtime | Supabase Publishable key |
| `SUPABASE_SECRET_KEY` | **Server-only** (Runtime) | Supabase Secret key — never expose publicly |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public / Build & Runtime | Production Cloudflare Turnstile **site key** (never test keys) |
| `TURNSTILE_SECRET_KEY` | **Server-only** (Runtime) | Production Cloudflare Turnstile **secret key** (never test keys) |
| `VISITOR_HASH_SALT` | **Server-only** (Runtime) | Long random string used to salt visitor hashes (no raw IPs stored) |
| `TRUSTED_IP_HEADER` | **Server-only** (Runtime) | Set to **`x-nf-client-connection-ip`** on Netlify |
| `NEXT_PUBLIC_SITE_URL` | Public / Build & Runtime | Live HTTPS site URL with no trailing slash (e.g. `https://example.com`) — used for `sitemap.xml` and `robots.txt` |

> **Important:** Do not add any `E2E_*` variables or Cloudflare Turnstile test keys (`1x000000...`) to Netlify.

## 2. Database Migrations Checklist
In **Supabase Dashboard → SQL Editor**, confirm all migrations `0001` through `0011` plus `supabase/seed.sql` have been applied (see [SUPABASE_SETUP.md](SUPABASE_SETUP.md)).

## 3. Cloudflare Turnstile Hostname
1. Open **Cloudflare Dashboard → Turnstile → Your Widget → Settings**.
2. Add your live Netlify subdomain (`your-site.netlify.app`) and custom domain (if any) under **Hostnames**.
3. Save changes and verify you are using the **production** site key and secret key in Netlify.

## 4. Supabase Auth Site URL & Security
1. Open **Supabase Dashboard → Authentication → URL Configuration**.
2. Set **Site URL** to your live HTTPS URL (matching `NEXT_PUBLIC_SITE_URL`).
3. Add Redirect URLs:
   - `https://your-site.netlify.app/**`
   - `https://your-custom-domain.com/**` (if applicable)
4. Under **Authentication → Providers → Email**, confirm **"Allow new users to sign up"** remains **OFF**.

## 5. Post-Deploy Smoke Test
- Visit `/`, `/projects`, `/services`, `/pricing`, `/about`, `/contact`.
- Visit `/robots.txt` and `/sitemap.xml` — confirm they use your live `NEXT_PUBLIC_SITE_URL`.
- Visit `/abc-xyz` — confirm the Bengali 404 page renders with working links.
- Visit `/admin` while logged out — confirm it redirects to `/admin/login`.
- Log in to `/admin`, verify dashboard counts, and confirm Turnstile renders on `/contact`.
