import type { Metadata } from "next";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { getInsightAction, getEligibleTestimonialCount } from "@/lib/actions/insights";
import { MIN_TESTIMONIALS_FOR_INSIGHTS } from "@/lib/ai/insights";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import { prisma } from "@/lib/db/prisma";
import { InsightsView } from "@/components/insights/insights-view";

export const metadata: Metadata = { title: "Insights — Proof" };

export default async function InsightsPage() {
  const { workspace } = await requireActiveWorkspace();

  const [insight, eligibleCount, subscription] = await Promise.all([
    getInsightAction(workspace.id),
    getEligibleTestimonialCount(workspace.id),
    prisma.subscription.findUnique({ where: { workspaceId: workspace.id } }),
  ]);

  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";

  return (
    <InsightsView
      workspaceId={workspace.id}
      initialInsight={
        insight
          ? {
              sentiment: insight.sentiment,
              strengths: (insight.strengths as string[] | null) ?? [],
              features: (insight.features as string[] | null) ?? [],
              keywords: (insight.keywords as string[] | null) ?? [],
              problemsSolved: (insight.problemsSolved as string[] | null) ?? [],
              marketingPhrases: (insight.marketingPhrases as string[] | null) ?? [],
              basedOnCount: insight.basedOnCount,
              generatedAt: insight.generatedAt,
            }
          : null
      }
      eligibleCount={eligibleCount}
      minRequired={MIN_TESTIMONIALS_FOR_INSIGHTS}
      canUseInsights={PLANS[plan].aiInsights}
    />
  );
}
