import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * DB-backed sliding-window rate limiter on rate_limit_events using salted key hashes.
 * Fails closed if the DB check errors.
 */
export async function checkAndRecordRateLimit(input: {
  action: string;
  keyHash: string;
  maxRequests: number;
  windowMinutes: number;
}): Promise<{ allowed: boolean }> {
  const admin = createAdminClient();
  const windowStart = new Date(
    Date.now() - input.windowMinutes * 60 * 1000
  ).toISOString();

  const { count, error: countError } = await admin
    .from("rate_limit_events")
    .select("id", { count: "exact", head: true })
    .eq("action", input.action)
    .eq("key_hash", input.keyHash)
    .gte("created_at", windowStart);

  if (countError || count === null) {
    return { allowed: false };
  }

  if (count >= input.maxRequests) {
    return { allowed: false };
  }

  const { error: insertError } = await admin.from("rate_limit_events").insert({
    action: input.action,
    key_hash: input.keyHash,
  });

  if (insertError) {
    return { allowed: false };
  }

  return { allowed: true };
}
