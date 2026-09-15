import Link from "next/link";

/** 명세 20장 — 빈 화면 문구 */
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
    <div className="card text-center">
      <p className="text-xl font-bold text-soil-900">{title}</p>
      <p className="mt-2 text-lg text-soil-700">{description}</p>
      <Link href={ctaHref} className="btn-primary mt-5">
        {ctaLabel}
      </Link>
    </div>
  );
}
