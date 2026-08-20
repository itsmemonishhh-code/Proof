"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { createCheckoutSessionAction, createPortalSessionAction } from "@/lib/actions/billing";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import { formatDate } from "@/lib/utils/format";

interface UsageData {
  plan: PlanId;
  status: string;
  currentPeriodEnd: Date | null;
  hasStripeCustomer: boolean;
  usage: {
    testimonials: { used: number; limit: number | null };
    campaigns: { used: number; limit: number | null };
  };
  invoices: { id: string; amount: number; date: number; status: string; url: string | null }[];
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number | null }) {
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground">
          {used} / {limit ?? "∞"}
        </span>
      </div>
      {limit ? <Progress value={pct} className={pct >= 100 ? "[&>div]:bg-destructive" : undefined} /> : (
        <Progress value={8} />
      )}
    </div>
  );
}

export function BillingView({ workspaceId, initialUsage }: { workspaceId: string; initialUsage: UsageData }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [usage] = useState(initialUsage);
  const [isPending, startTransition] = useTransition();
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      toast.success("Subscription updated! It may take a few seconds to reflect.");
      router.replace("/dashboard/billing");
    } else if (searchParams.get("canceled") === "true") {
      toast.info("Checkout canceled");
      router.replace("/dashboard/billing");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleUpgrade(plan: "pro" | "business") {
    setLoadingPlan(plan);
    startTransition(async () => {
      const result = await createCheckoutSessionAction({ workspaceId, plan });
      setLoadingPlan(null);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      window.location.href = result.url!;
    });
  }

  function handlePortal() {
    startTransition(async () => {
      const result = await createPortalSessionAction({ workspaceId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      window.location.href = result.url!;
    });
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Current plan</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {PLANS[usage.plan].name}
              {usage.currentPeriodEnd && ` · renews ${formatDate(usage.currentPeriodEnd)}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {usage.status === "past_due" && <Badge variant="destructive">Past due</Badge>}
            {usage.status === "canceled" && <Badge variant="secondary">Canceled</Badge>}
            {usage.hasStripeCustomer && (
              <Button variant="secondary" onClick={handlePortal} disabled={isPending}>
                Manage subscription <ExternalLink className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <UsageBar label="Testimonials" used={usage.usage.testimonials.used} limit={usage.usage.testimonials.limit} />
          <UsageBar label="Campaigns" used={usage.usage.campaigns.used} limit={usage.usage.campaigns.limit} />
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Plans</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(Object.values(PLANS) as (typeof PLANS)[PlanId][]).map((p) => (
            <Card key={p.id} className={usage.plan === p.id ? "border-primary" : undefined}>
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">{p.name}</h3>
                  {usage.plan === p.id && <Badge>Current</Badge>}
                </div>
                <p className="mb-4">
                  <span className="text-3xl font-semibold text-foreground">${p.monthlyPrice}</span>
                  <span className="text-sm text-muted-foreground">/mo</span>
                </p>
                <ul className="mb-6 space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}
                    </li>
                  ))}
                </ul>
                {p.id !== "free" && usage.plan !== p.id && (
                  <Button
                    className="w-full"
                    onClick={() => handleUpgrade(p.id as "pro" | "business")}
                    loading={loadingPlan === p.id}
                  >
                    {usage.plan === "free" ? "Upgrade" : "Switch"} to {p.name}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {usage.invoices.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Invoices</h2>
          <Card>
            <CardContent className="divide-y divide-neutral-200 p-0">
              {usage.invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">${(inv.amount / 100).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(new Date(inv.date * 1000))}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="capitalize">
                      {inv.status}
                    </Badge>
                    {inv.url && (
                      <a href={inv.url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                        View
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
