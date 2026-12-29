import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Atomic DB-backed sliding-window rate limiter via check_and_record_rate_limit
 * RPC (advisory-locked check + insert in one transaction). Fails closed on error.
 */
export async function checkAndRecordRateLimit(input: {
  action: string;
  keyHash: string;
  maxRequests: number;
  windowMinutes: number;
}): Promise<{ allowed: boolean }> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("check_and_record_rate_limit", {
    p_action: input.action,
    p_key_hash: input.keyHash,
    p_max_requests: input.maxRequests,
    p_window_minutes: input.windowMinutes,
  });

  if (error || typeof data !== "boolean") {
    return { allowed: false };
  }

  return { allowed: data };
}
