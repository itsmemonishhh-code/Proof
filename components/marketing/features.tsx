import { Megaphone, LayoutGrid, Code2, Sparkles, CheckCircle2, Video } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const FEATURES = [
  { icon: Megaphone, title: "Campaigns", description: "Branded collection links tailored to what you want to ask." },
  { icon: CheckCircle2, title: "Approvals", description: "Review every submission before it goes public." },
  { icon: LayoutGrid, title: "Public Wall", description: "A beautiful, shareable page of your best testimonials." },
  { icon: Code2, title: "Widgets", description: "Drop-in embeds that auto-update on any website." },
  { icon: Sparkles, title: "AI Insights", description: "Sentiment, keywords, and marketing phrases in one click." },
  { icon: Video, title: "Video testimonials", description: "Let customers record or upload short video proof." },
];

export function Features() {
  return (
    <section id="features" className="bg-secondary/30 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Everything you need for social proof</h2>
          <p className="mt-3 text-muted-foreground">One simple tool, from collection to showcase.</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title}>
              <CardContent className="p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
