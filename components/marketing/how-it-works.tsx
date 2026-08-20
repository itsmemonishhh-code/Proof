import { Megaphone, Share2, LayoutGrid } from "lucide-react";

const STEPS = [
  {
    icon: Megaphone,
    title: "Create a campaign",
    description: "Set up what you want to ask customers and which fields to collect — text, rating, photo, or video.",
  },
  {
    icon: Share2,
    title: "Share the link",
    description: "Send your unique collection link by email, DM, or QR code. Customers submit in under a minute.",
  },
  {
    icon: LayoutGrid,
    title: "Showcase testimonials",
    description: "Approve the best ones and they instantly appear on your public wall and embedded widgets.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">How it works</h2>
          <p className="mt-3 text-muted-foreground">From first ask to published proof, in three steps.</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="relative text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">Step {index + 1}</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
