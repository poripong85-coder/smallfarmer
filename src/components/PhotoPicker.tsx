"use client";

import { useEffect, useMemo, useRef } from "react";

/**
 * 사진 고르기 — 촬영 또는 앨범 선택 (명세 05 STEP 1).
 * 핵심 행동은 사진을 찍는 것이므로 버튼을 가장 크게 둔다.
 */
export default function PhotoPicker({
  files,
  onChange,
  max = 3,
  label = "📷 사진 찍기 / 앨범에서 고르기",
}: {
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  // 미리보기 주소는 고른 사진에서 그대로 끌어낸다.
  const previews = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  // 사진이 바뀌거나 화면을 떠날 때 주소를 돌려준다.
  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews],
  );

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    if (picked.length > 0) onChange([...files, ...picked].slice(0, max));
    // 같은 사진을 다시 고를 수 있도록 비워준다.
    event.target.value = "";
  }

  return (
    <div>
      {previews.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2">
          {previews.map((src, i) => (
            <li key={src} className="relative">
              {/* 로컬 미리보기라 next/image 대신 img 를 쓴다 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`고른 사진 ${i + 1}`}
                className="aspect-square w-full rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                className="absolute top-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-base text-white"
                aria-label={`사진 ${i + 1} 빼기`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {files.length < max && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-secondary"
        >
          {label}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={max > 1}
        onChange={handleSelect}
        className="hidden"
      />
    </div>
  );
}
