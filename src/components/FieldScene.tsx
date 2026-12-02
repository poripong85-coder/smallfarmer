"use client";

import Link from "next/link";
import { useState } from "react";
import PlantArt from "@/components/PlantArt";
import QuickRecord, { useLongPress } from "@/components/QuickRecord";
import { Cottage, Gate, Puff, Shed, Shrub } from "@/components/art";
import { characterOf } from "@/lib/characters";
import { growingLabel } from "@/lib/dates";
import type { Health, Stage } from "@/lib/growth";
import type { Crop } from "@/lib/types";

/*
 * 우리 밭.
 *
 * 메뉴를 목록으로 세우지 않고 풍경에 세운다.
 * 작물은 밭에 심겨 있고, 창고와 대문과 집이 함께 서 있다.
 * 옆으로 밀면서 둘러보다가 가고 싶은 데를 누른다.
 *
 * 아래 메뉴는 그대로 둔다. 둘러보기가 즐거운 것과
 * 바로 갈 수 있는 것은 다른 이야기다.
 */

export type CropState = Record<string, { stage: Stage; health: Health }>;

/*
 * 한 칸 너비와 지면 높이.
 * 하늘은 얇게, 풀밭은 두껍게. 모든 것이 풀밭 선 위에 발을 딛는다.
 */
const SLOT = 102;
const PAD = 20;
const GROUND = 112; // 풀밭이 시작되는 선
const SCENE_H = 186;

export default function FieldScene({
  crops,
  states,
  farmName,
}: {
  crops: Crop[];
  states?: CropState;
  farmName?: string | null;
}) {
  const [quickFor, setQuickFor] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // 작물 뒤에 건물 셋이 선다.
  const places = [
    { href: "/journal", label: "작물일지", art: <Shed className="h-[72px] w-[72px]" /> },
    { href: "/feed", label: "친구농장", art: <Gate className="h-[72px] w-[72px]" /> },
    { href: "/my", label: "내 정보", art: <Cottage className="h-[72px] w-[72px]" /> },
  ];

  const width = PAD * 2 + (crops.length + places.length) * SLOT;
  const shrubs = Math.ceil(width / 58);

  return (
    <>
      <section
        aria-label={farmName ? `${farmName} 둘러보기` : "우리 밭 둘러보기"}
        className="-mx-5 overflow-x-auto overflow-y-hidden"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div
          className="relative"
          style={{ width: Math.max(width, 360), height: SCENE_H }}
        >
          {/* 하늘 */}
          <div
            className="absolute inset-x-0 top-0"
            style={{ height: GROUND, background: "var(--color-paper-100)" }}
          />
          <Puff className="absolute top-3 left-[12%] h-4 w-9 opacity-90" />
          <Puff className="absolute top-7 left-[44%] h-3.5 w-7 opacity-80" />
          <Puff className="absolute top-2 left-[76%] h-4 w-9 opacity-85" />

          {/* 풀밭 — 두껍게 깔고 그 위에 모두 선다 */}
          <div
            className="absolute inset-x-0 bottom-0"
            style={{
              top: GROUND,
              background:
                "linear-gradient(180deg, var(--color-grass-200) 0%, var(--color-grass-300) 55%, var(--color-soil-200) 100%)",
            }}
          />

          {/* 풀밭 가장자리의 덤불 */}
          {Array.from({ length: shrubs }, (_, i) => (
            <Shrub
              key={i}
              className="absolute h-4 w-6"
              style={{ left: 8 + i * 58, top: GROUND - 10 }}
            />
          ))}

          {/* 밭에 심긴 작물들 */}
          {crops.map((crop, i) => (
            <PlantInField
              key={crop.id}
              crop={crop}
              state={states?.[crop.id]}
              left={PAD + i * SLOT}
              onLongPress={() => {
                setQuickFor(crop.id);
                setOpen(true);
              }}
            />
          ))}

          {/* 건물들 */}
          {places.map((place, i) => (
            <Link
              key={place.href}
              href={place.href}
              className="absolute flex w-[88px] flex-col items-center gap-0.5"
              style={{ left: PAD + (crops.length + i) * SLOT + 8, top: GROUND - 74 }}
            >
              {place.art}
              <span
                className="mt-0.5 bg-paper-50/90 px-2 py-0.5 text-sm font-bold text-ink-900"
                style={{ borderRadius: "var(--radius-patch-sm)" }}
              >
                {place.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {crops.length > 0 && (
        <QuickRecord
          crops={crops}
          open={open}
          initialCropId={quickFor}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function PlantInField({
  crop,
  state,
  left,
  onLongPress,
}: {
  crop: Crop;
  state?: { stage: Stage; health: Health };
  left: number;
  onLongPress: () => void;
}) {
  const press = useLongPress(onLongPress);

  return (
    <Link
      href={`/crop/${crop.id}`}
      className="absolute flex w-[88px] flex-col items-center"
      style={{ left, top: GROUND - 82, touchAction: "manipulation" }}
      {...press}
    >
      <PlantArt
        stage={state?.stage ?? "seed"}
        health={state?.health ?? "fresh"}
        cropName={crop.crop_name}
        character={characterOf(crop.crop_name)}
        className="h-[92px] w-[92px]"
      />
      <span
        className="-mt-2 bg-paper-50/90 px-2 py-0.5 text-sm font-bold text-ink-900"
        style={{ borderRadius: "var(--radius-patch-sm)" }}
      >
        {crop.crop_name}
      </span>
      <span className="handwritten text-sm text-clay-600">
        {crop.status === "finished"
          ? "마침"
          : growingLabel(crop.planted_at).replace("심은 지 ", "")}
      </span>
    </Link>
  );
}
