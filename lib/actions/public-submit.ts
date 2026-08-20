"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/db/prisma";
import { submitTestimonialSchema } from "@/lib/validation/testimonial";
import { checkRateLimit, getClientIp } from "@/lib/utils/rate-limit";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import type { ActionResult } from "@/lib/actions/auth";

export async function submitTestimonialAction(input: unknown): Promise<ActionResult> {
  const parsed = submitTestimonialSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Please check the form for errors." };
  }

  const headersList = await headers();
  const ip = getClientIp(headersList);

  const campaign = await prisma.campaign.findFirst({
    where: { slug: parsed.data.campaignSlug, status: "active" },
  });
  if (!campaign) {
    return { success: false, error: "This campaign is no longer accepting submissions." };
  }

  const rate = await checkRateLimit(`submit:${campaign.id}:${ip}`, { limit: 5, windowSeconds: 3600 });
  if (!rate.allowed) {
    return { success: false, error: "Too many submissions from this device. Please try again later." };
  }

  // Consent is re-validated server-side — the client checkbox alone is never trusted.
  if (parsed.data.consentGiven !== true) {
    return { success: false, error: "You must agree to allow public use of this testimonial." };
  }

  const subscription = await prisma.subscription.findUnique({ where: { workspaceId: campaign.workspaceId } });
  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";

  if (parsed.data.videoUrl && !PLANS[plan].videoTestimonials) {
    return { success: false, error: "Video testimonials aren't available for this business's current plan." };
  }

  const testimonialLimit = PLANS[plan].testimonialLimit;
  if (testimonialLimit !== null) {
    const existingCount = await prisma.testimonial.count({ where: { workspaceId: campaign.workspaceId } });
    if (existingCount >= testimonialLimit) {
      return { success: false, error: "This business has reached its testimonial limit. Please try again later." };
    }
  }

  await prisma.testimonial.create({
    data: {
      workspaceId: campaign.workspaceId,
      campaignId: campaign.id,
      customerName: parsed.data.customerName,
      customerCompany: parsed.data.customerCompany || null,
      customerRole: parsed.data.customerRole || null,
      customerEmail: parsed.data.customerEmail || null,
      rating: parsed.data.rating ?? null,
      content: parsed.data.content || null,
      photoUrl: parsed.data.photoUrl || null,
      videoUrl: parsed.data.videoUrl || null,
      consentGiven: true,
      status: "pending",
      submittedIp: ip,
    },
  });

  return { success: true };
}
