export type PlanId = "free" | "pro" | "business";

export interface PlanConfig {
  id: PlanId;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  testimonialLimit: number | null; // null = unlimited
  campaignLimit: number | null;
  widgetLimit: number | null;
  aiInsights: boolean;
  videoTestimonials: boolean;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    annualPrice: 0,
    testimonialLimit: 25,
    campaignLimit: 1,
    widgetLimit: null,
    aiInsights: false,
    videoTestimonials: false,
    features: [
      "Up to 25 testimonials",
      "1 campaign",
      "Unlimited widgets",
      "Public testimonial wall",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyPrice: 29,
    annualPrice: 290,
    testimonialLimit: 500,
    campaignLimit: 5,
    widgetLimit: null,
    aiInsights: true,
    videoTestimonials: true,
    features: [
      "Up to 500 testimonials",
      "5 campaigns",
      "Unlimited widgets",
      "AI testimonial insights",
      "Video testimonials",
    ],
  },
  business: {
    id: "business",
    name: "Business",
    monthlyPrice: 79,
    annualPrice: 790,
    testimonialLimit: null,
    campaignLimit: null,
    widgetLimit: null,
    aiInsights: true,
    videoTestimonials: true,
    features: [
      "Unlimited testimonials",
      "Unlimited campaigns",
      "Unlimited widgets",
      "AI testimonial insights",
      "Video testimonials",
      "Priority support",
    ],
  },
};

export function getPriceId(plan: "pro" | "business"): string {
  const id = plan === "pro" ? process.env.STRIPE_PRICE_ID_PRO : process.env.STRIPE_PRICE_ID_BUSINESS;
  if (!id) throw new Error(`Missing Stripe price id env var for plan "${plan}"`);
  return id;
}
