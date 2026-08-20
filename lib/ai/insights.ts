import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getEnv } from "@/lib/env";

export const MIN_TESTIMONIALS_FOR_INSIGHTS = 3;

export const insightResultSchema = z.object({
  sentiment: z.enum(["very positive", "positive", "mixed", "neutral", "negative"]),
  strengths: z.array(z.string()).min(1).max(8),
  features: z.array(z.string()).min(0).max(8),
  keywords: z.array(z.string()).min(1).max(12),
  problemsSolved: z.array(z.string()).min(0).max(6),
  marketingPhrases: z.array(z.string()).min(3).max(5),
});

export type InsightResult = z.infer<typeof insightResultSchema>;

const SYSTEM_PROMPT = `You analyze customer testimonials for a SaaS product called Proof and produce a single structured JSON summary. You are not a chatbot — respond with exactly one JSON object matching the requested schema and nothing else. Base every field strictly on the testimonial text provided; never invent details, product names, or customer claims that are not present in the input.`;

function buildUserPrompt(testimonials: { content: string; rating: number | null }[]): string {
  const lines = testimonials
    .map((t, i) => `${i + 1}. ${t.rating ? `[${t.rating}/5 stars] ` : ""}${t.content}`)
    .join("\n");

  return `Here are ${testimonials.length} customer testimonials:

${lines}

Analyze them and return ONLY a JSON object with this exact shape (no markdown fences, no commentary):
{
  "sentiment": "very positive" | "positive" | "mixed" | "neutral" | "negative",
  "strengths": string[] (common strengths customers mention, 3-8 short phrases),
  "features": string[] (specific product features frequently mentioned, up to 8; empty array if none are named),
  "keywords": string[] (frequently used keywords/phrases, 5-12 items),
  "problemsSolved": string[] (problems the product solves for customers, up to 6; empty array if unclear),
  "marketingPhrases": string[] (3-5 short punchy marketing phrases, e.g. "Easy to use", "Saves hours every week", derived only from what customers actually said)
}`;
}

export async function generateTestimonialInsights(
  testimonials: { content: string; rating: number | null }[]
): Promise<InsightResult> {
  const env = getEnv();
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

  const message = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(testimonials) }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text content");
  }

  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude response did not contain JSON");
  }

  const parsed = JSON.parse(jsonMatch[0]);
  return insightResultSchema.parse(parsed);
}
