"use client";

import { createClient } from "@/lib/supabase/client";

/** 명세 15장 — 원본을 그대로 올리지 않고 최대 1600px 로 줄인다. */
const MAX_EDGE = 1600;
const BUCKET = "crop-photos";

/** 긴 변이 1600px 을 넘으면 비율을 유지한 채 줄이고 JPEG 으로 다시 굽는다. */
export async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));

  if (scale === 1 && file.type === "image/jpeg") {
    bitmap.close();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  return blob ?? file;
}

/**
 * 사진 한 장을 스토리지에 올리고 공개 URL 을 돌려준다.
 * 경로는 users/{userId}/crops/{cropId}/{uuid}.jpg (명세 15장).
 */
export async function uploadCropPhoto(
  file: File,
  userId: string,
  cropId: string | null,
): Promise<string> {
  const supabase = createClient();
  const resized = await resizeImage(file);

  const path = `users/${userId}/crops/${cropId ?? "etc"}/${crypto.randomUUID()}.jpg`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, resized, { contentType: "image/jpeg", upsert: false });

  if (error) throw new Error(`사진을 올리지 못했어요: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadCropPhotos(
  files: File[],
  userId: string,
  cropId: string | null,
): Promise<string[]> {
  return Promise.all(files.map((f) => uploadCropPhoto(f, userId, cropId)));
}
