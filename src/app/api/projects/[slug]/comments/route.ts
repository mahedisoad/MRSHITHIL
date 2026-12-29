import { NextResponse } from "next/server";
import { getApprovedProjectCommentsPage } from "@/lib/queries/public";
import { isValidEnglishSlug } from "@/lib/utils/slug";

export async function GET(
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

  const { searchParams } = new URL(request.url);
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const result = await getApprovedProjectCommentsPage(slug, page);
  if (!result) {
    return NextResponse.json(
      { error: "প্রজেক্ট পাওয়া যায়নি।" },
      { status: 404 }
    );
  }

  return NextResponse.json(result, { status: 200 });
}
