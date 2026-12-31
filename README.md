# Architecture Portfolio

Bengali-first architecture and 3D visualization portfolio with a full database-driven Admin CMS, built with **Next.js 16.5.3**, **React 19.3.1**, **Supabase**, and **Cloudflare Turnstile**.

`PROMPT.md` holds the full project requirements.

## Documentation
- [Supabase Setup Guide](docs/SUPABASE_SETUP.md) — migrations (`0001`–`0011`), RLS, admin user creation
- [Netlify Deployment Guide](docs/DEPLOYMENT.md) — env variable names, `TRUSTED_IP_HEADER`, Turnstile & Auth URLs
- [মালিকের ব্যবহার নির্দেশিকা (Bengali Owner Guide)](docs/OWNER_GUIDE_BN.md) — non-technical guide for managing content
- [Backup, Restore & Free-Tier Limits](docs/BACKUP_AND_LIMITS.md) — DB/media backups and Supabase pausing notes

## Local Commands
```bash
npm run dev        # Development server (uses .next-dev)
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production build (uses .next)
npm run start      # Start production server
```
