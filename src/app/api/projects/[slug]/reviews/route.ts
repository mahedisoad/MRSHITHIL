import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import {
  extractClientIp,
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

  // Honeypot check (bots fill hidden fields)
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

  // Fail-closed Turnstile verification
  const clientIp = extractClientIp(request);
  const turnstile = await verifyTurnstileToken(
    parsed.data.turnstileToken,
    clientIp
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

  // Server-side rate limit (max 8 submissions per 15 min per visitor)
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

  const admin = createAdminClient();
  const { data: project, error: projError } = await admin
    .from("projects")
    .select("id, initial_rating")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<{ id: string; initial_rating: number }>();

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
    // Star-only rating: auto-approved, one rating per visitor per project (upsert)
    const { error: upsertErr } = await admin.from("project_ratings").upsert(
      {
        project_id: project.id,
        visitor_hash: identity.visitorHash,
        rating: ratingValue,
        status: "approved",
      },
      { onConflict: "project_id,visitor_hash" }
    );

    if (upsertErr) {
      return NextResponse.json(
        { error: "রেটিং সংরক্ষণ করা যায়নি।" },
        { status: 500 }
      );
    }

    const { data: approvedRows } = await admin
      .from("project_ratings")
      .select("rating")
      .eq("project_id", project.id)
      .eq("status", "approved");

    const count = approvedRows?.length ?? 0;
    const sum = (approvedRows ?? []).reduce(
      (acc, r) => acc + Number(r.rating),
      0
    );

    const ratingSummary = {
      averageRating:
        count > 0 ? Number((sum / count).toFixed(2)) : Number(project.initial_rating || 4.75),
      totalRatings: count,
      hasRealRatings: count > 0,
    };

    revalidatePath(`/projects/${slug}`);
    responsePayload = {
      kind: "rating",
      message: "আপনার রেটিং সফলভাবে যুক্ত হয়েছে। ধন্যবাদ!",
      ratingSummary,
    };
  } else {
    // Text comment (with optional stars): stays pending; linked rating counts ONLY after approval
    let linkedRatingId: string | null = null;

    if (ratingValue !== null) {
      const { data: ratingRow, error: ratingErr } = await admin
        .from("project_ratings")
        .upsert(
          {
            project_id: project.id,
            visitor_hash: identity.visitorHash,
            rating: ratingValue,
            status: "pending",
          },
          { onConflict: "project_id,visitor_hash" }
        )
        .select("id")
        .single<{ id: string }>();

      if (ratingErr || !ratingRow) {
        return NextResponse.json(
          { error: "রেটিং সংরক্ষণ করা যায়নি।" },
          { status: 500 }
        );
      }
      linkedRatingId = ratingRow.id;
    }

    const { error: commentErr } = await admin.from("project_comments").insert({
      project_id: project.id,
      rating_id: linkedRatingId,
      author_name: cleanName,
      comment: cleanComment,
      visitor_hash: identity.visitorHash,
      status: "pending",
    });

    if (commentErr) {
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
