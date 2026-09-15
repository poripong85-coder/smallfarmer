import Link from "next/link";
import { cropEmoji } from "@/lib/crops";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

/** 명세 07장 — 작물을 카드로 보여준다. */
export default function CropCard({ crop }: { crop: Crop }) {
  return (
    <Link
      href={`/crop/${crop.id}`}
      className="flex min-h-[80px] items-center gap-4 rounded-2xl border border-soil-200 bg-white p-4 shadow-sm"
    >
      {crop.cover_image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={crop.cover_image_url}
          alt=""
          className="h-16 w-16 shrink-0 rounded-xl object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-leaf-50 text-3xl"
        >
          {cropEmoji(crop.crop_name)}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-xl font-bold text-soil-900">
          {crop.crop_name}
        </span>
        <span className="block text-lg text-soil-700">
          {crop.status === "finished" ? "농사 마침" : growingLabel(crop.planted_at)}
        </span>
      </span>

      <span aria-hidden className="text-2xl text-soil-200">
        ›
      </span>
    </Link>
  );
}
