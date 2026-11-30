"use client";

import { useEffect, useState } from "react";

/**
 * 기록을 남긴 뒤 친구가 답하는 자리.
 *
 * 저장과 떼어 두었다. 말 한마디 기다리느라 저장이 늦어지면 안 되고,
 * 답이 안 와도 기록은 이미 남았으므로 그냥 넘어가면 된다.
 */
export default function PlantReply({
  cropId,
  entryId,
  onDone,
}: {
  cropId: string;
  entryId: string;
  onDone: () => void;
}) {
  const [reply, setReply] = useState<string | null>(null);
  const [grew, setGrew] = useState<{ label: string; toNext: number } | null>(
    null,
  );
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const res = await fetch(`/api/crops/${cropId}/talk`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entryId }),
        });
        const data = await res.json();
        if (!alive) return;
        if (data.reply) setReply(data.reply);
        if (data.stageLabel) {
          setGrew({ label: data.stageLabel, toNext: data.toNext ?? 0 });
        }
      } catch {
        // 답이 없어도 기록은 남았다. 조용히 넘어간다.
      } finally {
        if (alive) setWaiting(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [cropId, entryId]);

  return (
    <div className="space-y-5">
      <div className="patch penciled p-5 text-center">
        <p className="text-lg font-bold text-moss-700">일지에 남겼어요.</p>

        {waiting ? (
          <p className="mt-3 text-base text-ink-700">
            친구가 보고 있어요...
          </p>
        ) : reply ? (
          <div
            className="mt-4 bg-paper-200 px-4 py-3"
            style={{ borderRadius: "var(--radius-patch-sm)" }}
          >
            <p className="text-base leading-relaxed font-semibold text-ink-900">
              {reply}
            </p>
          </div>
        ) : null}

        {grew && (
          <p className="handwritten mt-4 text-lg text-clay-600">
            지금은 {grew.label}
            {grew.toNext > 0 && ` · 다음까지 기록 ${grew.toNext}개`}
          </p>
        )}
      </div>

      <button type="button" onClick={onDone} className="btn-primary">
        친구 보러 가기
      </button>
    </div>
  );
}
