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

/**
 * Reads client IP strictly from the configured TRUSTED_IP_HEADER (e.g.
 * 'cf-connecting-ip' on Cloudflare or 'x-nf-client-connection-ip' on Netlify).
 * Never trusts arbitrary client-supplied IP headers when unconfigured.
 */
export function extractTrustedClientIp(request: Request): string {
  const trustedHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (!trustedHeader) return "unknown";

  const raw = request.headers.get(trustedHeader)?.trim();
  if (!raw) return "unknown";

  const first = raw.split(",")[0]?.trim();
  return first || "unknown";
}

export function hashVisitorIdentifier(rawValue: string): string {
  const salt = getHashSalt();
  return createHmac("sha256", salt).update(rawValue).digest("hex");
}

/**
 * Resolves an anonymous, salted SHA-256 visitor hash and rate-limit hash.
 * - Rate-limit quota requires a trusted proxy-controlled IP (`TRUSTED_IP_HEADER`).
 *   In production, missing trusted IP fails closed rather than trusting
 *   caller-controlled cookies or User-Agent headers. In local non-production
 *   dev, falls back to a fixed server quota bucket independent of caller headers.
 * - Fails closed if VISITOR_HASH_SALT is missing.
 */
export async function resolveVisitorIdentity(request: Request): Promise<{
  visitorHash: string;
  rateLimitHash: string;
  trustedIp: string;
  newCookieToken: string | null;
}> {
  const trustedIp = extractTrustedClientIp(request);

  if (trustedIp === "unknown" && process.env.NODE_ENV === "production") {
    throw new Error("Trusted client IP header is required in production.");
  }

  const rateLimitHash =
    trustedIp !== "unknown"
      ? hashVisitorIdentifier(`ip:${trustedIp}`)
      : hashVisitorIdentifier("local-dev-quota");

  const cookieStore = await cookies();
  const existingToken = cookieStore.get(VISITOR_COOKIE_NAME)?.value?.trim();

  if (existingToken && existingToken.length >= 16) {
    return {
      visitorHash: hashVisitorIdentifier(`vid:${existingToken}`),
      rateLimitHash,
      trustedIp,
      newCookieToken: null,
    };
  }

  const newToken = crypto.randomUUID();
  return {
    visitorHash: hashVisitorIdentifier(`vid:${newToken}`),
    rateLimitHash,
    trustedIp,
    newCookieToken: newToken,
  };
}
