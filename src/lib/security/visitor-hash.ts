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
 * - Cookie-bearing requests use `vid:<cookie>` consistently on both 1st and
 *   subsequent requests.
 * - Cookieless requests fall back to trusted IP + User-Agent when available.
 * - Fails closed if VISITOR_HASH_SALT is missing.
 */
export async function resolveVisitorIdentity(request: Request): Promise<{
  visitorHash: string;
  rateLimitHash: string;
  trustedIp: string;
  newCookieToken: string | null;
}> {
  const trustedIp = extractTrustedClientIp(request);
  const ua = (request.headers.get("user-agent") ?? "").slice(0, 120);

  const cookieStore = await cookies();
  const existingToken = cookieStore.get(VISITOR_COOKIE_NAME)?.value?.trim();

  if (existingToken && existingToken.length >= 16) {
    const cookieHash = hashVisitorIdentifier(`vid:${existingToken}`);
    const rateLimitHash =
      trustedIp !== "unknown"
        ? hashVisitorIdentifier(`ip:${trustedIp}`)
        : cookieHash;

    return {
      visitorHash: cookieHash,
      rateLimitHash,
      trustedIp,
      newCookieToken: null,
    };
  }

  const newToken = crypto.randomUUID();
  const visitorHash = hashVisitorIdentifier(`vid:${newToken}`);
  const rateLimitHash =
    trustedIp !== "unknown"
      ? hashVisitorIdentifier(`ip:${trustedIp}`)
      : hashVisitorIdentifier(`ua:${ua || "anonymous"}`);

  return {
    visitorHash,
    rateLimitHash,
    trustedIp,
    newCookieToken: newToken,
  };
}
