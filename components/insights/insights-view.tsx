"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw, TrendingUp, Lightbulb, Tags, Puzzle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { generateInsightsAction } from "@/lib/actions/insights";
import { formatDateTime } from "@/lib/utils/format";
import { toast } from "sonner";

interface InsightData {
  sentiment: string | null;
  strengths: string[];
  features: string[];
  keywords: string[];
  problemsSolved: string[];
  marketingPhrases: string[];
  basedOnCount: number;
  generatedAt: Date;
}

const SENTIMENT_STYLE: Record<string, { variant: "success" | "warning" | "destructive" | "secondary"; label: string }> = {
  "very positive": { variant: "success", label: "Very positive" },
  positive: { variant: "success", label: "Positive" },
  mixed: { variant: "warning", label: "Mixed" },
  neutral: { variant: "secondary", label: "Neutral" },
  negative: { variant: "destructive", label: "Negative" },
};

function ChipSection({ icon: Icon, title, items }: { icon: typeof Tags; title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 text-primary" /> {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <motion.div
            key={item}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, delay: i * 0.03 }}
          >
            <Badge variant="outline">{item}</Badge>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function InsightsView({
  workspaceId,
  initialInsight,
  eligibleCount,
  minRequired,
  canUseInsights,
}: {
  workspaceId: string;
  initialInsight: InsightData | null;
  eligibleCount: number;
  minRequired: number;
  canUseInsights: boolean;
}) {
  const router = useRouter();
  const [insight, setInsight] = useState(initialInsight);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleGenerate() {
    setError(null);
    startTransition(async () => {
      const result = await generateInsightsAction(workspaceId);
      if (!result.success) {
        setError(result.error);
        toast.error(result.error);
        return;
      }
      toast.success("Insights generated");
      router.refresh();
    });
  }

  if (!canUseInsights) {
    return (
      <EmptyState
        icon={Sparkles}
        title="AI insights are a Pro feature"
        description="Upgrade to Pro or Business to generate AI-powered insights from your testimonials."
        action={
          <Button asChild>
            <a href="/dashboard/billing">Upgrade plan</a>
          </Button>
        }
      />
    );
  }

  if (eligibleCount < minRequired) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Not enough testimonials yet"
        description={`You need at least ${minRequired} testimonials with written text to generate insights. You currently have ${eligibleCount}.`}
      />
    );
  }

  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-6 py-24 text-center">
        <RefreshCw className="mb-4 h-8 w-8 animate-spin text-primary" />
        <p className="font-medium text-foreground">Analyzing {eligibleCount} testimonials…</p>
        <p className="mt-1 text-sm text-muted-foreground">This usually takes a few seconds.</p>
      </div>
    );
  }

  if (error && !insight) {
    return <ErrorState description={error} onRetry={handleGenerate} />;
  }

  if (!insight) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Generate your first insight report"
        description={`Analyze ${eligibleCount} testimonials to surface sentiment, strengths, and marketing-ready phrases.`}
        action={
          <Button onClick={handleGenerate} loading={isPending}>
            <Sparkles className="h-4 w-4" /> Generate insights
          </Button>
        }
      />
    );
  }

  const sentimentStyle = SENTIMENT_STYLE[insight.sentiment ?? "neutral"] ?? SENTIMENT_STYLE.neutral!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            Based on {insight.basedOnCount} testimonials · Generated {formatDateTime(insight.generatedAt)}
          </p>
        </div>
        <Button variant="secondary" onClick={handleGenerate} loading={isPending}>
          <RefreshCw className="h-4 w-4" /> Regenerate
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Overall sentiment</span>
            <Badge variant={sentimentStyle.variant} className="text-sm">
              {sentimentStyle.label}
            </Badge>
          </div>

          <div className="space-y-6">
            <ChipSection icon={TrendingUp} title="Common strengths" items={insight.strengths} />
            <ChipSection icon={Puzzle} title="Frequently mentioned features" items={insight.features} />
            <ChipSection icon={Tags} title="Keywords" items={insight.keywords} />
            <ChipSection icon={Lightbulb} title="Problems this solves" items={insight.problemsSolved} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" /> Customers love
          </h3>
          <div className="flex flex-wrap gap-2">
            {insight.marketingPhrases.map((phrase, i) => (
              <motion.div
                key={phrase}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className="rounded-full bg-white px-4 py-2 text-sm font-medium text-primary shadow-sm"
              >
                {phrase}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
