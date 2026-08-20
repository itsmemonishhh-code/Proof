import { Star } from "lucide-react";
import { initials } from "@/lib/utils/format";

export interface ShowcaseTestimonial {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  content: string | null;
  rating: number | null;
}

export const FALLBACK_TESTIMONIALS: ShowcaseTestimonial[] = [
  {
    id: "fallback-1",
    customerName: "Maya Chen",
    customerRole: "Founder",
    customerCompany: "Loop Studio",
    rating: 5,
    content: "Proof took us from screenshotting DMs to a real testimonial pipeline in a single afternoon.",
  },
  {
    id: "fallback-2",
    customerName: "Daniel Osei",
    customerRole: "Head of Growth",
    customerCompany: "Northwind",
    rating: 5,
    content: "The embeddable widget alone paid for the subscription — our landing page conversion jumped noticeably.",
  },
  {
    id: "fallback-3",
    customerName: "Priya Raman",
    customerRole: "Coach",
    customerCompany: "Priya Raman Coaching",
    rating: 5,
    content: "My clients love how quick the submission form is. I get twice as many testimonials as before.",
  },
];

export function TestimonialShowcase({ testimonials }: { testimonials: ShowcaseTestimonial[] }) {
  const items = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS;

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Loved by teams like yours</h2>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {items.slice(0, 3).map((t) => (
            <div key={t.id} className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < (t.rating ?? 5) ? "fill-warning text-warning" : "text-neutral-200"}`} />
                ))}
              </div>
              {t.content && <p className="text-sm leading-relaxed text-foreground">&ldquo;{t.content}&rdquo;</p>}
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials(t.customerName)}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{t.customerName}</p>
                  {(t.customerRole || t.customerCompany) && (
                    <p className="text-xs text-muted-foreground">
                      {[t.customerRole, t.customerCompany].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
