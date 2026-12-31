# Backup, Restore & Free-Tier Limits

## 1. Database Backup & Restore

### Option A: Supabase Dashboard (No CLI needed)
- **Backup:** Go to **Supabase Dashboard → Table Editor**, select each table (`site_settings`, `professional_titles`, `project_categories`, `projects`, `project_images`, `services`, `pricing_packages`, `testimonials`, `project_comments`, `project_ratings`, `contact_messages`, `media_files`), and click **Export → Export as CSV**.
- **Schema reference:** Keep this Git repo (especially `supabase/migrations/0001`–`0011` and `supabase/seed.sql`) safely backed up.

### Option B: `pg_dump` (Full SQL Backup)
Using the direct Postgres connection string from **Supabase Dashboard → Connect**:
```bash
pg_dump --schema=public --no-owner --no-privileges "<DATABASE_URL>" > backup.sql
```
To restore into a fresh Supabase project (after running migrations `0001`–`0011`):
```bash
psql "<NEW_DATABASE_URL>" < backup.sql
```
> **Never commit `backup.sql` or database URLs to Git.** Store backups encrypted offline or in private cloud storage.

## 2. Media Storage Backup & Restore
All uploaded images live in the Supabase Storage bucket named **`media`**.
- **Backup:** Open **Supabase Dashboard → Storage → `media`**, download all folders/files (or sync using the Supabase CLI / S3-compatible credentials) to a local backup folder once a month.
- **Restore:** Re-upload the files to the **`media`** bucket in the same relative paths stored in `media_files.storage_path` and `media_files.thumb_path`.

## 3. Free-Tier Limits & Important Caveats

| Service | Free-Tier Limit | Important Caveat |
| :--- | :--- | :--- |
| **Supabase** | 500 MB database, 1 GB file storage, 5 GB egress/month | **Projects pause after ~7 days of inactivity.** If paused, open Supabase Dashboard and click **Restore project** to wake it up. Low traffic sites should check monthly. |
| **Netlify** | 100 GB bandwidth/month, 300 build minutes/month, generous serverless function quota | Avoid unnecessary frequent redeploys; image compression to WebP (max 2000px) helps keep bandwidth low. |
| **Cloudflare Turnstile** | Free up to 1,000,000 challenges/month (standard tier) | Ensure production hostname is added in Turnstile settings; test keys must never be used in production. |

### Recommended Maintenance Schedule
- **Monthly:** Export database CSV/SQL backup and download any new images from the `media` bucket.
- **Every few months:** Log in to Supabase and Netlify dashboards to confirm usage is well within free tiers and no project is paused.
- **Quarterly:** Rotate `VISITOR_HASH_SALT` only if needed (rotating resets 24-hour view deduplication hashes).
