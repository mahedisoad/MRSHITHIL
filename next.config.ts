import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

function buildCsp(): string {
  const supabaseOrigin = (() => {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!raw) return "https://*.supabase.co";
    try {
      return new URL(raw).origin;
    } catch {
      return "https://*.supabase.co";
    }
  })();

  const imgSources = Array.from(
    new Set(["'self'", "data:", "blob:", supabaseOrigin, "https://*.supabase.co"])
  ).join(" ");
  const connectSources = Array.from(
    new Set([
      "'self'",
      supabaseOrigin,
      "https://*.supabase.co",
      "https://challenges.cloudflare.com",
    ])
  ).join(" ");

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `img-src ${imgSources}`,
    `connect-src ${connectSources}`,
    "frame-src https://challenges.cloudflare.com",
  ].join("; ");
}

export default function createNextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  const securityHeaders = [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
    },
    ...(isDev
      ? []
      : [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ]),
    { key: "Content-Security-Policy", value: buildCsp() },
  ];

  return {
    distDir: isDev ? ".next-dev" : ".next",
    images: {
      unoptimized: true,
    },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: securityHeaders,
        },
      ];
    },
  };
}
