"use client";

import { cn } from "@/lib/utils";
import { StarRating } from "@/components/shared/star-rating";
import { initials } from "@/lib/utils/format";

interface PreviewTestimonial {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  content: string | null;
  rating: number | null;
}

function PreviewCard({ t, dark }: { t: PreviewTestimonial; dark: boolean }) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-xl border p-5 shadow-sm",
        dark ? "border-neutral-800 bg-neutral-900 text-neutral-50" : "border-neutral-200 bg-white text-foreground"
      )}
    >
      {t.rating && <StarRating rating={t.rating} size={13} className="mb-2" />}
      {t.content && <p className="mb-4 text-sm leading-relaxed">&ldquo;{t.content}&rdquo;</p>}
      <div className="flex items-center gap-2.5">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
            dark ? "bg-indigo-800 text-indigo-100" : "bg-primary/10 text-primary"
          )}
        >
          {initials(t.customerName)}
        </div>
        <div>
          <p className="text-xs font-semibold">{t.customerName}</p>
          {(t.customerRole || t.customerCompany) && (
            <p className={cn("text-xs", dark ? "text-neutral-400" : "text-muted-foreground")}>
              {[t.customerRole, t.customerCompany].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function WidgetPreview({
  type,
  theme,
  testimonials,
}: {
  type: "grid" | "carousel" | "single";
  theme: "light" | "dark";
  testimonials: PreviewTestimonial[];
}) {
  const dark = theme === "dark";

  if (testimonials.length === 0) {
    return (
      <div className={cn("rounded-xl border border-dashed p-8 text-center text-sm", dark ? "border-neutral-700 text-neutral-400" : "border-neutral-300 text-muted-foreground")}>
        No approved testimonials match this selection yet.
      </div>
    );
  }

  return (
    <div className={cn("rounded-xl p-4", dark && "bg-neutral-950")}>
      {type === "single" && <PreviewCard t={testimonials[0]!} dark={dark} />}
      {type === "carousel" && (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {testimonials.map((t) => (
            <div key={t.id} className="w-72 shrink-0">
              <PreviewCard t={t} dark={dark} />
            </div>
          ))}
        </div>
      )}
      {type === "grid" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {testimonials.map((t) => (
            <PreviewCard key={t.id} t={t} dark={dark} />
          ))}
        </div>
      )}
    </div>
  );
}
