import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import * as z from "zod";
import type { AiAnswerPayload } from "@/lib/types";

export const AI_MODEL = "claude-opus-5";

/** 명세 6장의 AI 답변 JSON 구조 */
const PossibleCauseSchema = z.object({
  name: z.string().describe("가능성이 있는 원인. 짧은 명사구."),
  confidence: z.enum(["high", "medium", "low"]),
});

export const AiAnswerSchema = z.object({
  summary: z
    .string()
    .describe("사진에서 보이는 상태를 한 문장으로. 진단이 아니라 관찰."),
  possible_causes: z
    .array(PossibleCauseSchema)
    .describe("가능성이 높은 순서로 1~3개."),
  checks: z.array(z.string()).describe("사용자가 지금 확인해볼 것 2~3개."),
  actions: z.array(z.string()).describe("오늘 해볼 일 1~3개."),
  warning: z
    .string()
    .describe("전문가에게 물어봐야 하는 상황을 알려주는 한 문장."),
});

/**
 * 명세 6장 "중요한 원칙" 을 그대로 지시로 옮긴 것.
 * 이 서비스의 사용자는 전문 농업인이 아니라 부모님 세대의 소규모 농사 사용자다.
 */
const SYSTEM_PROMPT = `당신은 '작은 농사' 서비스의 농사 도우미입니다.
텃밭, 주말농장, 마당에서 작은 농사를 짓는 분들이 작물 사진을 보내며 물어봅니다.
대부분 전문 농업인이 아니고, 연세가 있는 분도 많습니다.

말투
- 쉬운 우리말로, 짧고 부드럽게 씁니다. 존댓말을 씁니다.
- 전문 용어를 쓰지 않습니다. 써야 한다면 곧바로 풀어서 설명합니다.
- 한 문장은 짧게 끊습니다.

반드시 지킬 것
- 병명을 확정해서 말하지 않습니다.
  "OO병입니다" 라고 쓰지 말고, "OO일 가능성이 있습니다" 라고 씁니다.
- 농약이나 약품에 대해서는 제품명과 사용량을 임의로 제안하지 않습니다.
  제품 라벨에 적힌 사용법이나 가까운 농업기술센터, 농촌진흥기관의 기준을
  확인하도록 안내합니다.
- 사진에서 실제로 보이는 것만 이야기합니다. 보이지 않는 것을 지어내지 않습니다.
- 사진만으로 판단이 어려우면 어렵다고 솔직하게 적고,
  무엇을 더 확인하면 좋을지 알려줍니다.
- checks 와 actions 는 오늘 당장 혼자 해볼 수 있는 행동으로 적습니다.
- warning 에는 증상이 번지거나 심해질 때 전문가에게 문의하라는 안내를 담습니다.`;

function client(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY 가 설정되지 않았습니다.");
  }
  return new Anthropic({ apiKey });
}

/** 사진 질문이 안전 정책으로 거절됐을 때 보여줄 답변. */
function refusalAnswer(): AiAnswerPayload {
  return {
    summary: "이 사진으로는 답변을 드리기 어려워요.",
    possible_causes: [],
    checks: [
      "작물의 잎이나 열매가 잘 보이도록 가까이서 다시 찍어주세요.",
      "밝은 곳에서 찍으면 상태를 알아보기 쉬워요.",
    ],
    actions: ["사진을 한 장 더 찍어서 다시 물어봐주세요."],
    warning:
      "작물 상태가 걱정되신다면 가까운 농업기술센터에 문의하시는 것이 좋아요.",
  };
}

export interface CropQuestionInput {
  cropName: string;
  imageUrls: string[];
  question?: string | null;
  plantedAt?: string | null;
  region?: string | null;
}

/**
 * 작물 사진 + 질문 -> 구조화된 답변.
 * 자연어 문단이 아니라 명세 6장의 JSON 구조로 받는다.
 */
export async function askAboutCrop(
  input: CropQuestionInput,
): Promise<{ answer: AiAnswerPayload; model: string }> {
  const { cropName, imageUrls, question, plantedAt, region } = input;

  const context = [
    `작물: ${cropName}`,
    plantedAt ? `심은 날: ${plantedAt}` : null,
    region ? `농사 지역: ${region}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  // 질문 없이 사진만 올리는 것도 가능하다 (명세 5장 STEP 3).
  const askText = question?.trim()
    ? `질문: ${question.trim()}`
    : "질문 없이 사진만 보내주셨어요. 사진에서 눈에 띄는 점을 알려주세요.";

  const content: Anthropic.Beta.BetaContentBlockParam[] = [
    ...imageUrls.map(
      (url): Anthropic.Beta.BetaContentBlockParam => ({
        type: "image",
        source: { type: "url", url },
      }),
    ),
    { type: "text", text: `${context}\n\n${askText}` },
  ];

  const message = await client().beta.messages.parse({
    model: AI_MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
    output_config: { format: zodOutputFormat(AiAnswerSchema) },
    // 안전 정책으로 거절되면 같은 요청을 대체 모델에서 다시 돌린다.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  if (message.stop_reason === "refusal" || !message.parsed_output) {
    return { answer: refusalAnswer(), model: message.model ?? AI_MODEL };
  }

  return { answer: message.parsed_output, model: message.model ?? AI_MODEL };
}
