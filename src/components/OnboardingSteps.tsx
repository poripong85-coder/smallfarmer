import { TOTAL_STEPS } from "@/lib/onboarding";

const LABELS = ["나를 소개", "농장 만들기", "첫 작물"];

/**
 * 가입 절차의 몇 걸음째인지 알려준다.
 * 몇 걸음이 남았는지 보이면 중간에 그만두는 일이 줄어든다.
 */
export default function OnboardingSteps({ current }: { current: number }) {
  return (
    <nav aria-label="가입 절차" className="mb-7">
      <p className="mb-2 text-base font-semibold text-moss-700">
        {current} / {TOTAL_STEPS} · {LABELS[current - 1]}
      </p>

      <ol className="flex gap-1.5">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => {
          const step = i + 1;
          const done = step < current;
          const here = step === current;
          return (
            <li
              key={step}
              aria-current={here ? "step" : undefined}
              className={`h-2.5 flex-1 rounded-full ${
                here
                  ? "gingham bg-moss-100 text-moss-600"
                  : done
                    ? "bg-moss-400"
                    : "bg-paper-300"
              }`}
            >
              <span className="sr-only">
                {LABELS[i]}
                {done ? " 마침" : here ? " 하는 중" : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
