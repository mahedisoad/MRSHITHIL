import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  resolveVisitorIdentity,
  VISITOR_COOKIE_NAME,
} from "@/lib/security/visitor-hash";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { checkAndRecordRateLimit } from "@/lib/security/rate-limit";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "অনুগ্রহ করে আপনার নাম লিখুন।")
    .max(100, "নাম সর্বোচ্চ ১০০ অক্ষরের হতে পারবে।"),
  email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল ঠিকানা লিখুন।")
    .max(160, "ইমেইল সর্বোচ্চ ১৬০ অক্ষরের হতে পারবে।"),
  phone: z
    .string()
    .trim()
    .max(30, "ফোন নম্বর সর্বোচ্চ ৩০ অক্ষরের হতে পারবে।")
    .optional()
    .default(""),
  subject: z
    .string()
    .trim()
    .min(1, "বার্তার বিষয় লিখুন।")
    .max(200, "বিষয় সর্বোচ্চ ২০০ অক্ষরের হতে পারবে।"),
  message: z
    .string()
    .trim()
    .min(5, "বার্তা কমপক্ষে ৫ অক্ষরের হতে হবে।")
    .max(3000, "বার্তা সর্বোচ্চ ৩০০০ অক্ষরের হতে পারবে।"),
  honeypot: z.string().optional().default(""),
  turnstileToken: z.string().trim().min(1, "নিরাপত্তা যাচাইকরণ সম্পন্ন করুন।"),
});

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধের তথ্য সঠিক নয়।" },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "অনুগ্রহ করে সঠিক তথ্য দিন।",
      },
      { status: 400 }
    );
  }

  if (parsed.data.honeypot.trim().length > 0) {
    return NextResponse.json(
      { error: "অনুরোধটি গ্রহণ করা যায়নি।" },
      { status: 400 }
    );
  }

  let identity;
  try {
    identity = await resolveVisitorIdentity(request);
  } catch {
    return NextResponse.json(
      { error: "সার্ভার নিরাপত্তা কনফিগারেশন অসম্পূর্ণ।" },
      { status: 503 }
    );
  }

  // Rate limit BEFORE Turnstile verification
  const rate = await checkAndRecordRateLimit({
    action: "contact_submit",
    keyHash: identity.rateLimitHash,
    maxRequests: 5,
    windowMinutes: 30,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "অতিরিক্ত বার্তা পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
      },
      { status: 429 }
    );
  }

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
  const { error: insertError } = await admin.from("contact_messages").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: "unread",
  });

  if (insertError) {
    return NextResponse.json(
      { error: "বার্তাটি সংরক্ষণ করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }

  const response = NextResponse.json(
    {
      message:
        "আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে। শীঘ্রই আপনার সাথে যোগাযোগ করা হবে।",
    },
    { status: 201 }
  );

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
