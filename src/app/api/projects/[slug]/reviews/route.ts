import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import {
  resolveVisitorIdentity,
  VISITOR_COOKIE_NAME,
} from "@/lib/security/visitor-hash";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { checkAndRecordRateLimit } from "@/lib/security/rate-limit";

const reviewSchema = z
  .object({
    authorName: z.string().trim().max(80).optional().default(""),
    comment: z.string().trim().max(2000).optional().default(""),
    rating: z
      .union([z.number().int().min(1).max(5), z.null(), z.undefined()])
      .transform((v) => (typeof v === "number" ? v : null)),
    honeypot: z.string().optional().default(""),
    turnstileToken: z.string().trim().min(1, "নিরাপত্তা যাচাইকরণ সম্পন্ন করুন।"),
  })
  .refine((data) => Boolean(data.comment.trim()) || data.rating !== null, {
    message: "অনুগ্রহ করে রেটিং অথবা মন্তব্য লিখুন।",
  });

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!isValidEnglishSlug(slug)) {
    return NextResponse.json(
      { error: "প্রজেক্ট পাওয়া যায়নি।" },
      { status: 404 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধের তথ্য সঠিক নয়।" },
      { status: 400 }
    );
  }

  const parsed = reviewSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "অনুগ্রহ করে সঠিক তথ্য দিন।",
      },
      { status: 400 }
    );
  }

  // Honeypot check
  if (parsed.data.honeypot.trim().length > 0) {
    return NextResponse.json(
      { error: "অনুরোধটি গ্রহণ করা যায়নি।" },
      { status: 400 }
    );
  }

  // Fail-closed if VISITOR_HASH_SALT is missing
  let identity;
  try {
    identity = await resolveVisitorIdentity(request);
  } catch {
    return NextResponse.json(
      { error: "সার্ভার নিরাপত্তা কনফিগারেশন অসম্পূর্ণ।" },
      { status: 503 }
    );
  }

  // Rate limit BEFORE Turnstile verification so repeated rejected tokens are
  // throttled before hitting Cloudflare.
  const rate = await checkAndRecordRateLimit({
    action: "project_review",
    keyHash: identity.rateLimitHash,
    maxRequests: 8,
    windowMinutes: 15,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "অতিরিক্ত অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
      },
      { status: 429 }
    );
  }

  // Fail-closed Turnstile verification
  const turnstile = await verifyTurnstileToken(
    parsed.data.turnstileToken,
    identity.trustedIp
  );
  if (!turnstile.ok) {
    return NextResponse.json(
      {
        error:
          turnstile.reason === "missing_secret"
            ? "নিরাপত্তা যাচাইকরণ কনফিগার করা হয়নি।"
            : "নিরাপত্তা যাচাইকরণ (Turnstile) ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
      },
      { status: turnstile.reason === "missing_secret" ? 503 : 400 }
    );
  }

  const admin = createAdminClient();
  const { data: project, error: projError } = await admin
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<{ id: string }>();

  if (projError || !project) {
    return NextResponse.json(
      { error: "প্রজেক্ট পাওয়া যায়নি।" },
      { status: 404 }
    );
  }

  const cleanComment = parsed.data.comment.trim();
  const cleanName = parsed.data.authorName.trim() || "অজ্ঞাত দর্শক";
  const ratingValue = parsed.data.rating;

  let responsePayload: Record<string, unknown>;

  if (!cleanComment && ratingValue !== null) {
    // Atomic star-only upsert + SQL aggregate across ALL approved rows
    const { data: summaryRows, error: rpcError } = await admin.rpc(
      "upsert_star_only_rating",
      {
        p_project_id: project.id,
        p_visitor_hash: identity.visitorHash,
        p_rating: ratingValue,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { error: "রেটিং সংরক্ষণ করা যায়নি।" },
        { status: 500 }
      );
    }

    const row = Array.isArray(summaryRows) ? summaryRows[0] : summaryRows;
    const ratingSummary =
      row && typeof row.total_ratings === "number"
        ? {
            averageRating: Number(row.average_rating),
            totalRatings: Number(row.total_ratings),
            hasRealRatings: Boolean(row.has_real_ratings),
          }
        : undefined;

    revalidatePath(`/projects/${slug}`);
    responsePayload = {
      kind: "rating",
      message: "আপনার রেটিং সফলভাবে যুক্ত হয়েছে। ধন্যবাদ!",
      ...(ratingSummary ? { ratingSummary } : {}),
    };
  } else {
    // Atomic transaction for comment + optional per-comment pending rating
    const { error: rpcError } = await admin.rpc(
      "submit_project_comment_review",
      {
        p_project_id: project.id,
        p_visitor_hash: identity.visitorHash,
        p_author_name: cleanName,
        p_comment: cleanComment,
        p_rating: ratingValue,
      }
    );

    if (rpcError) {
      return NextResponse.json(
        { error: "মন্তব্য সংরক্ষণ করা যায়নি।" },
        { status: 500 }
      );
    }

    responsePayload = {
      kind: "comment",
      message:
        "আপনার মন্তব্যটি সফলভাবে জমা হয়েছে। অনুমোদনের পর এটি ওয়েবসাইটে প্রদর্শিত হবে।",
    };
  }

  const response = NextResponse.json(responsePayload, { status: 201 });

  if (identity.newCookieToken) {
    response.cookies.set(VISITOR_COOKIE_NAME, identity.newCookieToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}
