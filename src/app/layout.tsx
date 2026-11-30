import type { Metadata, Viewport } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "작은 농사",
  description: "작은 농사를 짓는 사람들의 조언, 기록, 자랑이 모이는 곳",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#4a8a3b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        {/*
         * 손글씨 글꼴. next/font 의 Gaegu 는 latin 서브셋만 허용해서
         * 한글이 빠진다. 그래서 구글 CSS 를 그대로 불러 한글 영역까지 받는다.
         * 아래 규칙은 페이지마다 글꼴이 따로 붙는 pages 라우터를 가정한 것인데,
         * 여기는 모든 화면이 지나가는 루트 레이아웃이라 해당되지 않는다.
         */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
