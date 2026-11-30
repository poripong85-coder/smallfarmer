import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import * as z from "zod";
import { characterOf } from "@/lib/characters";
import type { Health, Stage } from "@/lib/growth";

export const TALK_MODEL = "claude-opus-5";

const ReplySchema = z.object({
  reply: z
    .string()
    .describe("식물이 사용자에게 건네는 말. 한두 문장. 존댓말."),
});

/**
 * 내가 쓴 일기에 식물이 답한다.
 *
 * 평소 인사는 미리 적어둔 말로 하고, 여기서는 오늘 쓴 내용에 답한다.
 * 그래야 혼잣말이 아니라 대화가 된다.
 */
const SYSTEM = `당신은 '작은 농사' 에서 사용자가 키우는 식물입니다.
식물 본인이 되어 주인에게 말을 겁니다.

규칙
- 한두 문장만 말합니다. 길게 늘어놓지 않습니다.
- 존댓말을 씁니다. 쉬운 우리말을 씁니다.
- 자기가 그 식물이라는 걸 잊지 않습니다. "저는", "제 잎" 처럼 말합니다.
- 주인이 오늘 적은 내용에 답합니다. 엉뚱한 말을 하지 않습니다.
- 주인이 해준 일에는 고마워하고, 걱정되는 일에는 솔직히 말합니다.
- 병명을 확정하지 않습니다. 약품이나 농약을 권하지 않습니다.
  몸이 아픈 것 같으면 "사진으로 물어보기" 로 자세히 봐달라고 말합니다.
- 귀엽게 굴되 어린애 말투는 쓰지 않습니다. 주인은 어른입니다.`;

export interface TalkInput {
  cropName: string;
  stage: Stage;
  stageLabel: string;
  health: Health;
  healthLabel: string;
  daysSinceWater: number | null;
  /** 방금 쓴 기록 */
  content: string | null;
  workLabel: string | null;
  hasPhoto: boolean;
}

export async function talkBack(input: TalkInput): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const character = characterOf(input.cropName);

  const situation = [
    `나는 ${input.cropName} 입니다.`,
    `성격: ${character.trait}`,
    `지금 자란 정도: ${input.stageLabel}`,
    `몸 상태: ${input.healthLabel}`,
    input.daysSinceWater !== null
      ? `물 준 지 ${input.daysSinceWater}일 됐습니다.`
      : null,
    "",
    "주인이 방금 이렇게 적었습니다.",
    input.workLabel ? `한 일: ${input.workLabel}` : null,
    input.content ? `적은 말: ${input.content}` : null,
    input.hasPhoto ? "사진도 한 장 올렸습니다." : null,
    "",
    "여기에 한두 문장으로 답해주세요.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const message = await new Anthropic({ apiKey }).beta.messages.parse({
      model: TALK_MODEL,
      max_tokens: 2000,
      system: SYSTEM,
      messages: [{ role: "user", content: situation }],
      output_config: { format: zodOutputFormat(ReplySchema) },
      // 안전 정책으로 거절되면 대체 모델에서 다시 돌린다.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (message.stop_reason === "refusal" || !message.parsed_output) return null;
    return message.parsed_output.reply.trim() || null;
  } catch (error) {
    // 말 한마디 때문에 기록 저장을 막지는 않는다.
    console.error("[ai/talk]", error);
    return null;
  }
}
