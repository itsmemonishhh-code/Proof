"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import { generateTestimonialInsights, MIN_TESTIMONIALS_FOR_INSIGHTS } from "@/lib/ai/insights";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import type { ActionResult } from "@/lib/actions/auth";

export async function generateInsightsAction(workspaceId: string): Promise<ActionResult> {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);

  const subscription = await prisma.subscription.findUnique({ where: { workspaceId } });
  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";
  if (!PLANS[plan].aiInsights) {
    return { success: false, error: "AI insights are available on the Pro and Business plans. Upgrade to unlock this feature." };
  }

  const testimonials = await prisma.testimonial.findMany({
    where: { workspaceId, status: { in: ["approved", "pending"] }, content: { not: null } },
    select: { content: true, rating: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const withContent = testimonials.filter((t) => t.content && t.content.trim().length > 0);

  if (withContent.length < MIN_TESTIMONIALS_FOR_INSIGHTS) {
    return {
      success: false,
      error: `You need at least ${MIN_TESTIMONIALS_FOR_INSIGHTS} testimonials with written text to generate insights. You have ${withContent.length}.`,
    };
  }

  let result;
  try {
    result = await generateTestimonialInsights(
      withContent.map((t) => ({ content: t.content as string, rating: t.rating }))
    );
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error && /rate limit/i.test(err.message)
        ? "Claude is rate-limited right now — please try again in a moment."
        : "Couldn't generate insights right now — try again.",
    };
  }

  await prisma.insight.upsert({
    where: { workspaceId },
    create: {
      workspaceId,
      sentiment: result.sentiment,
      strengths: result.strengths,
      features: result.features,
      keywords: result.keywords,
      problemsSolved: result.problemsSolved,
      marketingPhrases: result.marketingPhrases,
      basedOnCount: withContent.length,
      generatedAt: new Date(),
    },
    update: {
      sentiment: result.sentiment,
      strengths: result.strengths,
      features: result.features,
      keywords: result.keywords,
      problemsSolved: result.problemsSolved,
      marketingPhrases: result.marketingPhrases,
      basedOnCount: withContent.length,
      generatedAt: new Date(),
    },
  });

  revalidatePath("/dashboard/insights");
  return { success: true };
}

export async function getInsightAction(workspaceId: string) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);
  return prisma.insight.findUnique({ where: { workspaceId } });
}

export async function getEligibleTestimonialCount(workspaceId: string) {
  return prisma.testimonial.count({
    where: { workspaceId, status: { in: ["approved", "pending"] }, content: { not: null } },
  });
}
