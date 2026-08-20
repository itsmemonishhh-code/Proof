import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareQuote, Clock, CheckCircle2, Star } from "lucide-react";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/actions/dashboard";
import { StatCard } from "@/components/dashboard/stat-card";
import { RecentTestimonials } from "@/components/dashboard/recent-testimonials";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Overview — Proof" };

export default async function DashboardOverviewPage() {
  const { workspace } = await requireActiveWorkspace();
  const stats = await getDashboardStats(workspace.id);

  return (
    <div className="space-y-8">
      <QuickActions workspaceSlug={workspace.slug} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total testimonials" value={stats.total} icon={MessageSquareQuote} trend={stats.trends.total} index={0} />
        <StatCard label="Pending approval" value={stats.pending} icon={Clock} trend={stats.trends.pending} index={1} />
        <StatCard label="Approved" value={stats.approved} icon={CheckCircle2} trend={stats.trends.approved} index={2} />
        <StatCard
          label="Average rating"
          value={stats.avgRating}
          icon={Star}
          trend={stats.trends.avgRating}
          decimals={1}
          index={3}
        />
      </div>

      {stats.pending > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex flex-col items-start justify-between gap-3 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-foreground">
                {stats.pending} testimonial{stats.pending === 1 ? "" : "s"} waiting for review
              </p>
              <p className="text-sm text-muted-foreground">Approve them to add them to your public wall.</p>
            </div>
            <Button asChild>
              <Link href="/dashboard/testimonials?status=pending">Review now</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <RecentTestimonials testimonials={stats.recentTestimonials} />
    </div>
  );
}
