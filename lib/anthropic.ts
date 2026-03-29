import "server-only";

import Anthropic from "@anthropic-ai/sdk";

import {
  DEFAULT_ANTHROPIC_MODEL,
  type GeneratedReply,
  type ReviewGenerationInput
} from "@/lib/constants";

function extractJsonPayload(raw: string) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");

  if (start === -1 || end === -1 || end < start) {
    throw new Error("Claude returned an invalid JSON payload.");
  }

  return raw.slice(start, end + 1);
}

function toReplyObject(value: unknown, fallbackIndex: number): GeneratedReply | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
  const reply = typeof candidate.reply === "string" ? candidate.reply.trim() : "";

  if (!reply) {
    return null;
  }

  return {
    title: title || `Variant ${fallbackIndex + 1}`,
    reply
  };
}

function fallbackRepliesFromText(raw: string): GeneratedReply[] {
  const segments = raw
    .split(/\n{2,}/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  return segments.slice(0, 3).map((segment, index) => {
    const lines = segment
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length > 1 && lines[0].length <= 36) {
      return {
        title: lines[0].replace(/^[-*#\d.\s]+/, "") || `Variant ${index + 1}`,
        reply: lines.slice(1).join(" ")
      };
    }

    return {
      title: `Variant ${index + 1}`,
      reply: segment.replace(/^[-*#\d.\s]+/, "")
    };
  });
}

function normalizeReplies(raw: string) {
  try {
    const payload = JSON.parse(extractJsonPayload(raw)) as {
      replies?: unknown[];
    };

    const replies = Array.isArray(payload.replies)
      ? payload.replies
          .map((reply, index) => toReplyObject(reply, index))
          .filter((reply): reply is GeneratedReply => Boolean(reply))
      : [];

    if (replies.length >= 3) {
      return replies.slice(0, 3);
    }
  } catch {
    // Fall through to paragraph parsing.
  }

  const fallback = fallbackRepliesFromText(raw);

  if (fallback.length >= 3) {
    return fallback.slice(0, 3);
  }

  throw new Error("Claude did not return three usable replies.");
}

function buildPrompt({
  reviewText,
  industry,
  starRating,
  tone
}: ReviewGenerationInput) {
  return [
    "ABSOLUTE RULE — READ THIS FIRST:",
    "You MUST NOT mention ANY product, menu item, service, event, or offer that is NOT explicitly stated in the review text below.",
    "If the review just says 'good service', you reply about the good service. You do NOT suggest trying new items, menus, products, or anything the reviewer never mentioned.",
    "Violation of this rule makes the reply unusable.",
    "",
    "Generate exactly three owner replies to the customer review below.",
    "Return valid JSON only using this shape:",
    '{"replies":[{"title":"Short label","reply":"Full reply text"}]}',
    "",
    "LANGUAGE RULE (CRITICAL):",
    "- Detect the language of the review text.",
    "- Reply in the EXACT SAME LANGUAGE. Japanese review → Japanese reply. English → English. Korean → Korean.",
    "- Do NOT reply in English if the review is in another language.",
    "",
    "WRITING STYLE (CRITICAL — anti-AI rules):",
    "- Write like a real human business owner, NOT like an AI.",
    "- BANNED phrases and patterns (never use these):",
    '  - "we\'d love to" / "we would love to"',
    '  - "we truly appreciate"',
    '  - "it means the world"',
    '  - "your kind words"',
    '  - "We are thrilled"',
    '  - "top-notch"',
    '  - "We strive to"',
    '  - "It\'s rewarding to"',
    '  - "exceptional service"',
    '  - "warm wishes"',
    '  - Any sentence ending with "!"  followed immediately by another "!" sentence',
    '  - Em dashes (—) used as connectors between clauses. Use periods or commas instead.',
    '  - Dash-connected filler phrases like "— we\'d love to", "— it means a lot"',
    "- Keep it SHORT. 2-4 sentences max. No padding.",
    "- Be specific to what the reviewer actually said. Don't give generic thanks.",
    "- Sound like a busy shop owner who types fast, not a PR department.",
    "- Vary sentence length. Mix short punchy lines with one longer one.",
    "- For Japanese replies, these are BANNED (never use):",
    "  「心より」「誠に」「何よりの喜び」「ご愛顧」「尽力」「精進」",
    "  「スタッフ一同」「お客様の笑顔が」「変わらぬ」「賜りますよう」",
    "  Write like a shop owner texting a regular customer. です/ます is fine but keep it warm and casual.",
    "  Good example: 「嬉しいです！ぜひまた来てください。次はうちの〇〇もぜひ。」",
    "  Bad example: 「この度はご来店いただき誠にありがとうございます。スタッフ一同心よりお待ちしております。」",
    "",
    "OTHER RULES:",
    "- Three replies must feel genuinely different in angle, not just rephrased.",
    "- 40-80 words each (shorter is better).",
    "- Match the requested tone but keep it natural.",
    "- NEVER invent facts, events, menu items, products, or services not mentioned in the review. Only refer to what the reviewer actually wrote.",
    "- If industry is 'General' or unclear, do NOT assume it's a restaurant or any specific business type. Write generic business replies.",
    "- Negative reviews: acknowledge briefly, offer offline follow-up. Don't grovel.",
    "- Dental industry: no health details or patient records.",
    "",
    `Industry: ${industry}`,
    `Star rating: ${starRating}/5`,
    `Tone: ${tone}`,
    "Review text:",
    reviewText
  ].join("\n");
}

export async function generateReviewReplies(input: ReviewGenerationInput) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is missing.");
  }

  const anthropic = new Anthropic({ apiKey });
  const response = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || DEFAULT_ANTHROPIC_MODEL,
    max_tokens: 500,
    temperature: 0.4,
    system:
      "You write SHORT, natural review replies for local businesses. Sound like a real busy shop owner, NOT an AI. NEVER use stiff corporate phrases. NEVER mention products, menu items, services, or events that the reviewer did not mention. If the review says nothing specific, your reply should also stay generic — just say thanks and invite them back. NEVER use em dashes (—) to connect clauses; use periods or commas instead. For Japanese: BANNED words = 心より、誠に、スタッフ一同、ご愛顧、精進、尽力、何よりの喜び、賜りますよう、新メニュー、新商品、〇〇、お試しください. For English: BANNED = we'd love to, we truly appreciate, it means the world, your kind words, top-notch, we strive to, exceptional service, em dashes (—). Keep replies 2-3 sentences MAX. Return JSON only, no markdown.",
    messages: [
      {
        role: "user",
        content: "Review text: とても良いサービスでした\nIndustry: General\nStar rating: 5/5\nTone: Professional"
      },
      {
        role: "assistant",
        content: '{"replies":[{"title":"嬉しいです","reply":"ありがとうございます！そう言っていただけると嬉しいです。ぜひまた来てください。"},{"title":"励みになります","reply":"嬉しい感想ありがとうございます。こういう声が一番の励みです。またお待ちしてます。"},{"title":"感謝","reply":"ありがとうございます！またいつでもお気軽にどうぞ。"}]}'
      },
      {
        role: "user",
        content: buildPrompt(input)
      }
    ]
  });

  const rawText = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  return normalizeReplies(rawText);
}
