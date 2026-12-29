"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { MediaFileRow } from "@/types/database";

export interface MediaActionState {
  error?: string;
  success?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function deleteMediaFileAction(
  id: string
): Promise<MediaActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (!UUID_RE.test(id)) {
    return { error: t.media.messages.notFound };
  }

  const supabase = await createClient();
  const { data: media, error: loadError } = await supabase
    .from("media_files")
    .select("*")
    .eq("id", id)
    .maybeSingle<MediaFileRow>();

  if (loadError) return { error: t.media.messages.deleteError };
  if (!media) return { error: t.media.messages.notFound };

  const urlsToCheck = [media.public_url, media.thumb_url].filter(
    (u): u is string => Boolean(u)
  );

  const checks: Array<
    PromiseLike<{ count: number | null; error: { message: string } | null }>
  > = [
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
  const checkFailed = results.some((r) => Boolean(r.error) || r.count === null);
  if (checkFailed) {
    return { error: t.media.messages.deleteError };
  }

  const inUse = results.some((r) => (r.count ?? 0) > 0);
  if (inUse) {
    return { error: t.media.messages.deleteInUse };
  }

  // Delete the DB row first so a failed database delete can never leave an
  // active media_files row pointing at already-removed storage objects.
  const { data: deletedRow, error: deleteError } = await supabase
    .from("media_files")
    .delete()
    .eq("id", media.id)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    return { error: t.media.messages.deleteError };
  }
  if (!deletedRow) {
    return { error: t.media.messages.notFound };
  }

  const paths = [media.storage_path, media.thumb_path].filter(
    (p): p is string => Boolean(p)
  );
  if (paths.length > 0) {
    const { error: removeError } = await supabase.storage
      .from("media")
      .remove(paths);
    if (removeError) {
      revalidatePath("/admin/media");
      return { error: t.media.messages.deleteError };
    }
  }

  revalidatePath("/admin/media");
  return { success: t.media.messages.deleted };
}
