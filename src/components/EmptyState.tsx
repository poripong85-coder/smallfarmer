import Link from "next/link";
import { CropArt } from "@/components/art";

/**
 * 명세 20장 — 빈 화면 문구.
 * 아직 아무것도 붙이지 않은 빈 자리처럼, 점선만 둘러 비워둔다.
 */
export default function EmptyState({
  title,
  description,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div
      className="px-5 py-7 text-center text-paper-300"
      style={{
        borderRadius: "var(--radius-patch)",
        border: "2px dashed var(--color-paper-300)",
        backgroundColor: "color-mix(in srgb, var(--color-paper-50) 70%, transparent)",
      }}
    >
      <CropArt name="새싹" className="mx-auto h-10 w-10" />
      <p className="mt-2 text-xl font-bold text-ink-900">{title}</p>
      <p className="mt-1.5 text-lg text-ink-700">{description}</p>
      <Link href={ctaHref} className="btn-primary mt-5">
        {ctaLabel}
      </Link>
    </div>
  );
}
