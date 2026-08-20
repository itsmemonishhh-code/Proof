import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-8 py-16 text-center sm:px-16">
        <h2 className="text-3xl font-semibold tracking-tight text-primary-foreground">
          Start turning happy customers into proof
        </h2>
        <p className="mx-auto mt-3 max-w-md text-primary-foreground/80">
          Free to start. No credit card required.
        </p>
        <Button asChild size="lg" variant="secondary" className="mt-8 border-0 bg-white text-primary hover:bg-white/90">
          <Link href="/signup">
            Start collecting testimonials free <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
