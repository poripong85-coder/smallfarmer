"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** 명세 11장 — 하단 내비게이션은 4개만. 아이콘만 쓰지 않고 글자를 함께 둔다. */
const TABS = [
  { href: "/home", emoji: "🏠", label: "홈" },
  { href: "/farm", emoji: "🌱", label: "내 농장" },
  { href: "/feed", emoji: "💬", label: "농사 이야기" },
  { href: "/my", emoji: "👤", label: "MY" },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-soil-200 bg-white"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <ul className="mx-auto flex w-full max-w-lg">
        {TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 text-sm font-semibold ${
                  active ? "text-leaf-700" : "text-soil-700"
                }`}
              >
                <span aria-hidden className="text-xl leading-none">
                  {tab.emoji}
                </span>
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
