import "server-only";
import { prisma } from "@/lib/db/prisma";

function pctChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export async function getDashboardStats(workspaceId: string) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

  const [
    total,
    pending,
    approved,
    avgRatingAgg,
    totalLast30,
    totalPrev30,
    pendingLast30,
    pendingPrev30,
    approvedLast30,
    approvedPrev30,
    avgRatingLast30Agg,
    avgRatingPrev30Agg,
    recentTestimonials,
  ] = await Promise.all([
    prisma.testimonial.count({ where: { workspaceId } }),
    prisma.testimonial.count({ where: { workspaceId, status: "pending" } }),
    prisma.testimonial.count({ where: { workspaceId, status: "approved" } }),
    prisma.testimonial.aggregate({ where: { workspaceId, rating: { not: null } }, _avg: { rating: true } }),
    prisma.testimonial.count({ where: { workspaceId, createdAt: { gte: thirtyDaysAgo } } }),
    prisma.testimonial.count({ where: { workspaceId, createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } } }),
    prisma.testimonial.count({ where: { workspaceId, status: "pending", createdAt: { gte: thirtyDaysAgo } } }),
    prisma.testimonial.count({
      where: { workspaceId, status: "pending", createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
    }),
    prisma.testimonial.count({ where: { workspaceId, status: "approved", createdAt: { gte: thirtyDaysAgo } } }),
    prisma.testimonial.count({
      where: { workspaceId, status: "approved", createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
    }),
    prisma.testimonial.aggregate({
      where: { workspaceId, rating: { not: null }, createdAt: { gte: thirtyDaysAgo } },
      _avg: { rating: true },
    }),
    prisma.testimonial.aggregate({
      where: { workspaceId, rating: { not: null }, createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
      _avg: { rating: true },
    }),
    prisma.testimonial.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { campaign: { select: { name: true } } },
    }),
  ]);

  return {
    total,
    pending,
    approved,
    avgRating: avgRatingAgg._avg.rating ?? 0,
    trends: {
      total: pctChange(totalLast30, totalPrev30),
      pending: pctChange(pendingLast30, pendingPrev30),
      approved: pctChange(approvedLast30, approvedPrev30),
      avgRating: pctChange(avgRatingLast30Agg._avg.rating ?? 0, avgRatingPrev30Agg._avg.rating ?? 0),
    },
    recentTestimonials,
  };
}
