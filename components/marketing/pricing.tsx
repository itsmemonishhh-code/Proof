"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { PLANS } from "@/lib/stripe/plans";

export function Pricing() {
  const [annual, setAnnual] = useState(false);

  return (
    <section id="pricing" className="bg-secondary/30 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Simple, transparent pricing</h2>
          <p className="mt-3 text-muted-foreground">Start free. Upgrade when you need more.</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <span className={`text-sm ${!annual ? "font-medium text-foreground" : "text-muted-foreground"}`}>Monthly</span>
            <Switch checked={annual} onCheckedChange={setAnnual} />
            <span className={`text-sm ${annual ? "font-medium text-foreground" : "text-muted-foreground"}`}>
              Annual <span className="text-success">(2 months free)</span>
            </span>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {Object.values(PLANS).map((plan) => {
            const price = annual ? Math.round(plan.annualPrice / 12) : plan.monthlyPrice;
            const isPro = plan.id === "pro";
            return (
              <Card key={plan.id} className={isPro ? "relative border-primary shadow-md" : ""}>
                {isPro && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    Most popular
                  </span>
                )}
                <CardContent className="p-6">
                  <h3 className="font-semibold text-foreground">{plan.name}</h3>
                  <p className="mt-4">
                    <span className="text-4xl font-semibold text-foreground">${price}</span>
                    <span className="text-sm text-muted-foreground">/mo</span>
                  </p>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="mt-8 w-full" variant={isPro ? "primary" : "secondary"}>
                    <Link href="/signup">{plan.id === "free" ? "Start Free" : `Get ${plan.name}`}</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
