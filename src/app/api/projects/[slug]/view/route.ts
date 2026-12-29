import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import {
  resolveVisitorIdentity,
  VISITOR_COOKIE_NAME,
} from "@/lib/security/visitor-hash";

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

  let identity;
  try {
    identity = await resolveVisitorIdentity(request);
  } catch {
    return NextResponse.json(
      { error: "সার্ভার কনফিগারেশন অসম্পূর্ণ।" },
      { status: 503 }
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

  const { data, error } = await admin.rpc("record_project_view", {
    p_project_id: project.id,
    p_visitor_hash: identity.visitorHash,
  });

  if (error) {
    return NextResponse.json(
      { error: "ভিউ গণনা করা যায়নি।" },
      { status: 500 }
    );
  }

  const row = Array.isArray(data) ? data[0] : data;
  const response = NextResponse.json(
    {
      counted: Boolean(row?.counted),
      totalViews: Number(row?.total_views ?? 0),
    },
    { status: 200 }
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
