import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SAMPLE_KEYWORDS = ["Fast setup", "Great support", "Saves time", "Easy to use"];
const SAMPLE_PHRASES = ["Easy to use", "Saves hours every week", "Excellent support"];

export function AiInsightsShowcase() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> AI Insights
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Know what customers actually love — without reading every testimonial
            </h2>
            <p className="mt-4 text-muted-foreground">
              One click analyzes all your testimonials with Claude and surfaces sentiment, common strengths, and
              ready-to-use marketing phrases.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">Overall sentiment</span>
              <Badge variant="success">Very positive</Badge>
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Keywords</p>
            <div className="mb-5 flex flex-wrap gap-2">
              {SAMPLE_KEYWORDS.map((k) => (
                <Badge key={k} variant="outline">
                  {k}
                </Badge>
              ))}
            </div>
            <div className="rounded-lg bg-primary/5 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">Customers love</p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PHRASES.map((p) => (
                  <span key={p} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-primary shadow-sm">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
