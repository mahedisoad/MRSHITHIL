import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { MediaFileRow } from "@/types/database";

export interface MediaFileWithUsage extends MediaFileRow {
  usageCount: number | null;
}

export async function getAdminMediaFiles(): Promise<MediaFileWithUsage[]> {
  await requireAdmin();
  const supabase = await createClient();

  const [
    mediaRes,
    projectImagesRes,
    projectsRes,
    servicesRes,
    packagesRes,
    testimonialsRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from("media_files")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("project_images").select("media_file_id"),
    supabase.from("projects").select("cover_image_url, cover_thumb_url"),
    supabase.from("services").select("image_url, thumb_url"),
    supabase.from("pricing_packages").select("image_url, thumb_url"),
    supabase.from("testimonials").select("client_image_url"),
    supabase
      .from("site_settings")
      .select("logo_url, favicon_url, profile_image_url, hero_image_url"),
  ]);

  if (mediaRes.error) {
    throw new Error(`Failed to load media files: ${mediaRes.error.message}`);
  }

  const refError =
    projectImagesRes.error ??
    projectsRes.error ??
    servicesRes.error ??
    packagesRes.error ??
    testimonialsRes.error ??
    settingsRes.error;

  const files = (mediaRes.data ?? []) as MediaFileRow[];
  if (refError) {
    return files.map((file) => ({ ...file, usageCount: null }));
  }

  const byMediaId = new Map<string, number>();
  for (const row of projectImagesRes.data ?? []) {
    if (row.media_file_id) {
      byMediaId.set(
        row.media_file_id,
        (byMediaId.get(row.media_file_id) ?? 0) + 1
      );
    }
  }

  const urlCount = new Map<string, number>();
  const bumpUrl = (url: string | null | undefined) => {
    if (!url) return;
    urlCount.set(url, (urlCount.get(url) ?? 0) + 1);
  };

  for (const p of projectsRes.data ?? []) {
    bumpUrl(p.cover_image_url);
    bumpUrl(p.cover_thumb_url);
  }
  for (const s of servicesRes.data ?? []) {
    bumpUrl(s.image_url);
    bumpUrl(s.thumb_url);
  }
  for (const pkg of packagesRes.data ?? []) {
    bumpUrl(pkg.image_url);
    bumpUrl(pkg.thumb_url);
  }
  for (const tst of testimonialsRes.data ?? []) {
    bumpUrl(tst.client_image_url);
  }
  for (const st of settingsRes.data ?? []) {
    bumpUrl(st.logo_url);
    bumpUrl(st.favicon_url);
    bumpUrl(st.profile_image_url);
    bumpUrl(st.hero_image_url);
  }

  return files.map((file) => {
    const idHits = byMediaId.get(file.id) ?? 0;
    const pubHits = urlCount.get(file.public_url) ?? 0;
    const thumbHits = file.thumb_url ? (urlCount.get(file.thumb_url) ?? 0) : 0;
    return {
      ...file,
      usageCount: idHits + pubHits + thumbHits,
    };
  });
}
