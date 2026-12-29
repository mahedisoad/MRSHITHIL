import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { detectImageMimeFromBytes } from "@/lib/media/magic-bytes";
import type { MediaFileRow } from "@/types/database";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (matches storage bucket limit)

const MIME_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export async function POST(request: Request) {
  const { userId } = await requireAdmin();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "ফর্ম ডেটা পড়া যায়নি।" },
      { status: 400 }
    );
  }

  const mainFile = formData.get("file");
  const thumbFile = formData.get("thumb");
  const widthRaw = Number(formData.get("width"));
  const heightRaw = Number(formData.get("height"));
  const altTextRaw = String(formData.get("altText") ?? "").trim();

  if (!(mainFile instanceof File)) {
    return NextResponse.json(
      { error: "ছবির ফাইল পাওয়া যায়নি।" },
      { status: 400 }
    );
  }

  if (mainFile.size <= 0 || mainFile.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "ছবির আকার অবশ্যই ৫ মেগাবাইটের কম হতে হবে।" },
      { status: 400 }
    );
  }

  const mainBytes = new Uint8Array(await mainFile.arrayBuffer());
  const detectedMainMime = detectImageMimeFromBytes(mainBytes);
  if (!detectedMainMime) {
    return NextResponse.json(
      {
        error:
          "অবৈধ ফাইল ফরম্যাট। শুধুমাত্র আসল JPEG, PNG বা WebP ছবি অনুমোদিত।",
      },
      { status: 400 }
    );
  }

  let thumbBytes: Uint8Array | null = null;
  let detectedThumbMime: string | null = null;
  if (thumbFile instanceof File && thumbFile.size > 0) {
    if (thumbFile.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "থাম্বনেইল ফাইলের আকার ৫ মেগাবাইটের বেশি হতে পারবে না।" },
        { status: 400 }
      );
    }
    thumbBytes = new Uint8Array(await thumbFile.arrayBuffer());
    detectedThumbMime = detectImageMimeFromBytes(thumbBytes);
    if (!detectedThumbMime) {
      return NextResponse.json(
        { error: "থাম্বনেইল ফাইল ফরম্যাট বৈধ নয়।" },
        { status: 400 }
      );
    }
  }

  // Use the logged-in admin session client so RLS policies apply.
  const supabase = await createClient();
  const id = crypto.randomUUID();
  const mainExt = MIME_EXT[detectedMainMime];
  const mainPath = `projects/${id}.${mainExt}`;

  const { error: mainUploadError } = await supabase.storage
    .from("media")
    .upload(mainPath, mainBytes, {
      contentType: detectedMainMime,
      upsert: false,
    });

  if (mainUploadError) {
    return NextResponse.json(
      { error: "স্টোরেজে ছবি আপলোড ব্যর্থ হয়েছে।" },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("media").getPublicUrl(mainPath);

  let thumbPath: string | null = null;
  let thumbUrl: string | null = null;

  if (thumbBytes && detectedThumbMime) {
    const thumbExt = MIME_EXT[detectedThumbMime];
    thumbPath = `projects/thumbs/${id}.${thumbExt}`;
    const { error: thumbUploadError } = await supabase.storage
      .from("media")
      .upload(thumbPath, thumbBytes, {
        contentType: detectedThumbMime,
        upsert: false,
      });

    if (!thumbUploadError) {
      const { data: thumbData } = supabase.storage
        .from("media")
        .getPublicUrl(thumbPath);
      thumbUrl = thumbData.publicUrl;
    } else {
      thumbPath = null;
    }
  }

  const safeWidth =
    Number.isFinite(widthRaw) && widthRaw > 0 ? Math.round(widthRaw) : null;
  const safeHeight =
    Number.isFinite(heightRaw) && heightRaw > 0 ? Math.round(heightRaw) : null;

  const { data: mediaRow, error: insertError } = await supabase
    .from("media_files")
    .insert({
      storage_path: mainPath,
      thumb_path: thumbPath,
      public_url: publicUrl,
      thumb_url: thumbUrl,
      file_name: mainFile.name.slice(0, 180) || `${id}.${mainExt}`,
      mime_type: detectedMainMime,
      width: safeWidth,
      height: safeHeight,
      size_bytes: mainBytes.byteLength,
      alt_text: altTextRaw.slice(0, 200),
      uploaded_by: userId,
    })
    .select("*")
    .single<MediaFileRow>();

  if (insertError || !mediaRow) {
    const toRemove = [mainPath, thumbPath].filter((p): p is string => Boolean(p));
    await supabase.storage.from("media").remove(toRemove);
    return NextResponse.json(
      { error: "মিডিয়া তথ্য ডাটাবেজে সংরক্ষণ করা যায়নি।" },
      { status: 500 }
    );
  }

  return NextResponse.json({ media: mediaRow }, { status: 201 });
}
