import { NextResponse } from "next/server";
import { getApprovedProjectCommentsPage } from "@/lib/queries/public";
import { isValidEnglishSlug } from "@/lib/utils/slug";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  const cursorCreatedAt = searchParams.get("cursorCreatedAt")?.trim() ?? "";
  const cursorId = searchParams.get("cursorId")?.trim() ?? "";

  let cursor: { createdAt: string; id: string } | null = null;
  if (cursorCreatedAt || cursorId) {
    if (
      !cursorCreatedAt ||
      !cursorId ||
      Number.isNaN(Date.parse(cursorCreatedAt)) ||
      !UUID_RE.test(cursorId)
    ) {
      return NextResponse.json(
        { error: "অবৈধ পেজিনেশন কার্সার।" },
        { status: 400 }
      );
    }
    cursor = { createdAt: cursorCreatedAt, id: cursorId };
  }

  const result = await getApprovedProjectCommentsPage(slug, cursor);
  if (!result) {
    return NextResponse.json(
      { error: "প্রজেক্ট পাওয়া যায়নি।" },
      { status: 404 }
    );
  }

  return NextResponse.json(result, { status: 200 });
}
