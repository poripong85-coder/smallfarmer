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
    <>
      {/* 내비가 가리지 않도록 자기 높이만큼 자리를 비워둔다.
          (body 에 여백을 주면 내비가 없는 로그인 화면까지 밀린다) */}
      <div
        aria-hidden
        style={{ height: "calc(5.5rem + env(safe-area-inset-bottom, 0px))" }}
      />

      <nav
        className="fixed inset-x-0 bottom-0 z-40 bg-paper-50"
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        // 종이를 덧댄 자리처럼 위쪽에 박음질 한 줄
        borderTop: "1.5px dashed var(--color-paper-300)",
        boxShadow: "0 -8px 20px -16px rgba(60, 70, 58, 0.5)",
      }}
    >
      <ul className="mx-auto flex w-full max-w-lg px-2 py-1.5">
        {TABS.map((tab) => {
          const active =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-sm font-semibold transition ${
                  active
                    ? "bg-moss-100 text-moss-700"
                    : "text-ink-500"
                }`}
                style={{ borderRadius: "var(--radius-patch-sm)" }}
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
    </>
  );
}
