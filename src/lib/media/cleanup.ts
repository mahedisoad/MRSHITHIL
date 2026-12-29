import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { MediaFileRow } from "@/types/database";

/**
 * Deletes a media_files record and its Supabase Storage objects ONLY when no
 * project, project image, service, pricing package, testimonial, or site
 * setting references it. Runs reference checks in parallel.
 */
export async function cleanupUnusedMediaFile(
  supabase: SupabaseClient,
  mediaFileId: string | null | undefined,
  fallbackUrl?: string | null
): Promise<void> {
  let media: MediaFileRow | null = null;

  if (mediaFileId) {
    const { data } = await supabase
      .from("media_files")
      .select("*")
      .eq("id", mediaFileId)
      .maybeSingle<MediaFileRow>();
    media = data ?? null;
  } else if (fallbackUrl) {
    const { data } = await supabase
      .from("media_files")
      .select("*")
      .or(`public_url.eq.${fallbackUrl},thumb_url.eq.${fallbackUrl}`)
      .limit(1)
      .maybeSingle<MediaFileRow>();
    media = data ?? null;
  }

  if (!media) return;

  const urlsToCheck = [media.public_url, media.thumb_url].filter(
    (u): u is string => Boolean(u)
  );

  const checks: Array<PromiseLike<{ count: number | null }>> = [
    supabase
      .from("project_images")
      .select("id", { count: "exact", head: true })
      .eq("media_file_id", media.id),
  ];

  if (urlsToCheck.length > 0) {
    const projOr = urlsToCheck
      .flatMap((u) => [`cover_image_url.eq.${u}`, `cover_thumb_url.eq.${u}`])
      .join(",");
    const svcOr = urlsToCheck
      .flatMap((u) => [`image_url.eq.${u}`, `thumb_url.eq.${u}`])
      .join(",");
    const settingsOr = urlsToCheck
      .flatMap((u) => [
        `logo_url.eq.${u}`,
        `favicon_url.eq.${u}`,
        `profile_image_url.eq.${u}`,
        `hero_image_url.eq.${u}`,
      ])
      .join(",");

    checks.push(
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .or(projOr),
      supabase
        .from("services")
        .select("id", { count: "exact", head: true })
        .or(svcOr),
      supabase
        .from("pricing_packages")
        .select("id", { count: "exact", head: true })
        .or(svcOr),
      supabase
        .from("testimonials")
        .select("id", { count: "exact", head: true })
        .in("client_image_url", urlsToCheck),
      supabase
        .from("site_settings")
        .select("id", { count: "exact", head: true })
        .or(settingsOr)
    );
  }

  const results = await Promise.all(checks);
  const isReferenced = results.some((r) => (r.count ?? 0) > 0);
  if (isReferenced) return;

  const paths = [media.storage_path, media.thumb_path].filter(
    (p): p is string => Boolean(p)
  );
  if (paths.length > 0) {
    await supabase.storage.from("media").remove(paths);
  }

  await supabase.from("media_files").delete().eq("id", media.id);
}
