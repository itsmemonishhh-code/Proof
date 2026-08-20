"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/shared/star-rating";
import { EmptyState } from "@/components/shared/state-views";
import { initials, formatRelativeTime, truncate } from "@/lib/utils/format";
import { updateTestimonialStatusAction } from "@/lib/actions/testimonials";
import { MessageSquareQuote } from "lucide-react";

interface TestimonialRow {
  id: string;
  customerName: string;
  customerCompany: string | null;
  content: string | null;
  rating: number | null;
  status: string;
  createdAt: Date;
  campaign: { name: string };
}

export function RecentTestimonials({ testimonials }: { testimonials: TestimonialRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleAction(id: string, status: "approved" | "rejected") {
    startTransition(async () => {
      const result = await updateTestimonialStatusAction({ testimonialId: id, status });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(status === "approved" ? "Testimonial approved" : "Testimonial rejected");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Recent testimonials</CardTitle>
        <Link href="/dashboard/testimonials" className="text-sm font-medium text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="No testimonials yet"
            description="Share your campaign link to start collecting them."
          />
        ) : (
          <ul className="divide-y divide-neutral-200">
            {testimonials.map((t) => (
              <li key={t.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarFallback>{initials(t.customerName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{t.customerName}</p>
                    {t.customerCompany && <p className="text-xs text-muted-foreground">{t.customerCompany}</p>}
                    {t.rating && <StarRating rating={t.rating} size={12} />}
                  </div>
                  {t.content && <p className="mt-1 text-sm text-muted-foreground">{truncate(t.content, 120)}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t.campaign.name} · {formatRelativeTime(t.createdAt)}
                  </p>
                </div>
                {t.status === "pending" ? (
                  <div className="flex shrink-0 gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-success hover:bg-success/10"
                      disabled={isPending}
                      onClick={() => handleAction(t.id, "approved")}
                      aria-label="Approve"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      disabled={isPending}
                      onClick={() => handleAction(t.id, "rejected")}
                      aria-label="Reject"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant={t.status === "approved" ? "success" : "destructive"} className="shrink-0 capitalize">
                    {t.status}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
