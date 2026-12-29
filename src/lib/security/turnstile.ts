import "server-only";

export interface TurnstileResult {
  ok: boolean;
  reason?: string;
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed if TURNSTILE_SECRET_KEY is missing.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp?: string
): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: false, reason: "missing_secret" };
  }

  const cleanToken = token?.trim();
  if (!cleanToken) {
    return { ok: false, reason: "missing_token" };
  }

  try {
    const body = new URLSearchParams();
    body.set("secret", secret);
    body.set("response", cleanToken);
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return { ok: false, reason: "verify_http_error" };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, reason: "verification_failed" };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: "network_error" };
  }
}
