import { prisma } from "@/lib/db/prisma";
import { Hero } from "@/components/marketing/hero";
import { SocialProof } from "@/components/marketing/social-proof";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Features } from "@/components/marketing/features";
import { TestimonialShowcase } from "@/components/marketing/testimonial-showcase";
import { AiInsightsShowcase } from "@/components/marketing/ai-insights-showcase";
import { Pricing } from "@/components/marketing/pricing";
import { Faq } from "@/components/marketing/faq";
import { FinalCta } from "@/components/marketing/final-cta";

// Real aggregate counts and live testimonials change frequently and depend
// on the database, so this page renders per-request rather than being
// statically generated at build time.
export const dynamic = "force-dynamic";

async function getShowcaseTestimonials() {
  const testimonials = await prisma.testimonial.findMany({
    where: { status: "approved", content: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: {
      id: true,
      customerName: true,
      customerCompany: true,
      customerRole: true,
      content: true,
      rating: true,
    },
  });
  return testimonials;
}

async function getWeeklyTestimonialCount() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return prisma.testimonial.count({ where: { createdAt: { gte: sevenDaysAgo } } });
}

export default async function LandingPage() {
  // Best-effort: a transient DB blip shouldn't 500 the highest-traffic page.
  // Falls back to an empty/zero state, which the child components already
  // render sensibly (static fallback testimonials, "0" count).
  const [testimonials, weeklyCount] = await Promise.all([
    getShowcaseTestimonials().catch(() => []),
    getWeeklyTestimonialCount().catch(() => 0),
  ]);

  return (
    <>
      <Hero />
      <SocialProof weeklyCount={weeklyCount} />
      <HowItWorks />
      <Features />
      <TestimonialShowcase testimonials={testimonials} />
      <AiInsightsShowcase />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
