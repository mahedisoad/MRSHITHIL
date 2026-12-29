import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";

export const VISITOR_COOKIE_NAME = "pf_vid";

function getHashSalt(): string {
  const salt = process.env.VISITOR_HASH_SALT?.trim();
  if (!salt || salt.length < 16) {
    throw new Error("Missing or too-short VISITOR_HASH_SALT.");
  }
  return salt;
}

export function extractClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp?.trim()) return cfIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded?.trim()) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp?.trim()) return realIp.trim();

  return "unknown";
}

export function hashVisitorIdentifier(rawValue: string): string {
  const salt = getHashSalt();
  return createHmac("sha256", salt).update(rawValue).digest("hex");
}

/**
 * Resolves a stable, anonymous, salted SHA-256 visitor hash from either the
 * HttpOnly pf_vid cookie or client IP + User-Agent. Never stores raw IPs.
 * Throws if VISITOR_HASH_SALT is missing (fail-closed).
 */
export async function resolveVisitorIdentity(request: Request): Promise<{
  visitorHash: string;
  rateLimitHash: string;
  newCookieToken: string | null;
}> {
  const ip = extractClientIp(request);
  const rateLimitHash = hashVisitorIdentifier(`ip:${ip}`);

  const cookieStore = await cookies();
  const existingToken = cookieStore.get(VISITOR_COOKIE_NAME)?.value?.trim();

  if (existingToken && existingToken.length >= 16) {
    return {
      visitorHash: hashVisitorIdentifier(`vid:${existingToken}`),
      rateLimitHash,
      newCookieToken: null,
    };
  }

  const newToken = crypto.randomUUID();
  // Use IP + UA for the 24h view dedup key when no cookie was sent yet so
  // repeated curl/cookieless requests from the same visitor still deduplicate.
  const ua = request.headers.get("user-agent") ?? "";
  const dedupSource =
    ip !== "unknown" ? `ipua:${ip}|${ua.slice(0, 120)}` : `vid:${newToken}`;

  return {
    visitorHash: hashVisitorIdentifier(dedupSource),
    rateLimitHash,
    newCookieToken: newToken,
  };
}
