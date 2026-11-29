"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * 아래는 세 칸만 둔다.
 *   홈      — 내 농장. 오늘 밭이 어떤지.
 *   농사일지 — 내가 남긴 기록 전부.
 *   친구농장 — 다른 사람이 공개한 기록.
 *
 * 로그인과 농장 만들기는 들어오기 전에 한 번 거치는 길이라 여기 두지 않고,
 * 내 정보는 홈 머리글에서 연다.
 * 글자만 둔다 — 그림을 빼니 조용하고, 아이콘만 쓰지 말라는 원칙에도 맞는다.
 */
const TABS = [
  { href: "/home", label: "홈" },
  { href: "/journal", label: "농사일지" },
  { href: "/feed", label: "친구농장" },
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
      <ul className="mx-auto flex w-full max-w-lg px-3 py-1">
        {TABS.map((tab) => {
          const active =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[58px] items-center justify-center whitespace-nowrap text-[0.95rem] transition ${
                  active ? "font-bold text-moss-700" : "font-medium text-ink-500"
                }`}
              >
                <span
                  className="pb-1"
                  style={
                    active
                      ? { boxShadow: "0 2px 0 0 var(--color-moss-600)" }
                      : undefined
                  }
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      </nav>
    </>
  );
}
