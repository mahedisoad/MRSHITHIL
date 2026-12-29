"use client";

export interface CompressedWebpPair {
  mainBlob: Blob;
  thumbBlob: Blob;
  width: number;
  height: number;
  fileName: string;
}

const MAX_MAIN_WIDTH = 2000;
const MAX_THUMB_WIDTH = 600;
const MAIN_QUALITY = 0.86;
const THUMB_QUALITY = 0.8;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("ছবি লোড করা যায়নি।"));
    };
    img.src = objectUrl;
  });
}

function renderWebpBlob(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("ব্রাউজার ক্যানভাস সমর্থন করছে না।"));
      return;
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("WebP রূপান্তর ব্যর্থ হয়েছে।"));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      quality
    );
  });
}

/**
 * Compresses a browser-selected image to WebP (max 2000px wide) and creates
 * a WebP thumbnail (max 600px wide).
 */
export async function compressImageToWebpPair(
  file: File
): Promise<CompressedWebpPair> {
  const allowedInput = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedInput.includes(file.type)) {
    throw new Error("শুধুমাত্র JPEG, PNG অথবা WebP ছবি আপলোড করা যাবে।");
  }

  const img = await loadImage(file);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error("ছবির মাপ সঠিক নয়।");
  }

  const mainScale = srcWidth > MAX_MAIN_WIDTH ? MAX_MAIN_WIDTH / srcWidth : 1;
  const mainWidth = Math.max(1, Math.round(srcWidth * mainScale));
  const mainHeight = Math.max(1, Math.round(srcHeight * mainScale));

  const thumbScale =
    srcWidth > MAX_THUMB_WIDTH ? MAX_THUMB_WIDTH / srcWidth : 1;
  const thumbWidth = Math.max(1, Math.round(srcWidth * thumbScale));
  const thumbHeight = Math.max(1, Math.round(srcHeight * thumbScale));

  const [mainBlob, thumbBlob] = await Promise.all([
    renderWebpBlob(img, mainWidth, mainHeight, MAIN_QUALITY),
    renderWebpBlob(img, thumbWidth, thumbHeight, THUMB_QUALITY),
  ]);

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "image";

  return {
    mainBlob,
    thumbBlob,
    width: mainWidth,
    height: mainHeight,
    fileName: `${baseName}.webp`,
  };
}
