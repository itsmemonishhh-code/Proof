export function SocialProof({ weeklyCount }: { weeklyCount: number }) {
  return (
    <section className="border-y border-neutral-200 bg-secondary/40 py-6">
      <p className="text-center text-sm font-medium text-muted-foreground">
        <span className="font-semibold text-foreground">{weeklyCount.toLocaleString()}+</span> testimonials collected
        this week with Proof
      </p>
    </section>
  );
}
