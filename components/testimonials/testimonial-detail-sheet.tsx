"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StarRating } from "@/components/shared/star-rating";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getTestimonialAction } from "@/lib/actions/testimonials";
import { initials, formatDateTime } from "@/lib/utils/format";
import { ExternalLink } from "lucide-react";

interface TestimonialDetail {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  customerEmail: string | null;
  content: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  campaign: { id: string; name: string; slug: string };
}

const statusVariant: Record<string, "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

export function TestimonialDetailSheet({
  testimonialId,
  open,
  onOpenChange,
}: {
  testimonialId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [testimonial, setTestimonial] = useState<TestimonialDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getTestimonialAction(testimonialId).then((data) => {
      if (!cancelled) {
        setTestimonial(data as unknown as TestimonialDetail);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [testimonialId]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Testimonial details</SheetTitle>
        </SheetHeader>

        {loading || !testimonial ? (
          <div className="mt-6 space-y-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>{initials(testimonial.customerName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-foreground">{testimonial.customerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {[testimonial.customerRole, testimonial.customerCompany].filter(Boolean).join(" at ")}
                  </p>
                </div>
              </div>
              <Badge variant={statusVariant[testimonial.status]} className="capitalize">
                {testimonial.status}
              </Badge>
            </div>

            {testimonial.rating && <StarRating rating={testimonial.rating} size={20} />}

            {testimonial.content && (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{testimonial.content}</p>
            )}

            {testimonial.photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={testimonial.photoUrl} alt="Testimonial attachment" className="w-full rounded-lg border border-neutral-200" />
            )}
            {testimonial.videoUrl && (
              <video src={testimonial.videoUrl} controls className="w-full rounded-lg border border-neutral-200 bg-black" />
            )}

            <div className="space-y-2 rounded-lg border border-neutral-200 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Campaign</span>
                <Link href={`/c/${testimonial.campaign.slug}`} target="_blank" className="flex items-center gap-1 font-medium text-primary hover:underline">
                  {testimonial.campaign.name} <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              {testimonial.customerEmail && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground">{testimonial.customerEmail}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Submitted</span>
                <span className="font-medium text-foreground">{formatDateTime(testimonial.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last updated</span>
                <span className="font-medium text-foreground">{formatDateTime(testimonial.updatedAt)}</span>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
