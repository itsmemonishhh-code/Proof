"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import { createCheckoutSessionSchema, createPortalSessionSchema } from "@/lib/validation/billing";
import { getStripeClient } from "@/lib/stripe/client";
import { getPriceId, PLANS, type PlanId } from "@/lib/stripe/plans";
import { publicEnv } from "@/lib/env";
import type { ActionResult } from "@/lib/actions/auth";

async function ensureStripeCustomer(workspaceId: string, email: string): Promise<string> {
  const subscription = await prisma.subscription.findUnique({ where: { workspaceId } });
  if (subscription?.stripeCustomerId) return subscription.stripeCustomerId;

  const stripe = getStripeClient();
  const customer = await stripe.customers.create({ email, metadata: { workspaceId } });

  await prisma.subscription.upsert({
    where: { workspaceId },
    create: { workspaceId, stripeCustomerId: customer.id, plan: "free", status: "active" },
    update: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export async function createCheckoutSessionAction(input: unknown): Promise<ActionResult & { url?: string }> {
  const parsed = createCheckoutSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const customerId = await ensureStripeCustomer(parsed.data.workspaceId, user.email);
  const stripe = getStripeClient();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: getPriceId(parsed.data.plan), quantity: 1 }],
    success_url: `${publicEnv.appUrl}/dashboard/billing?success=true`,
    cancel_url: `${publicEnv.appUrl}/dashboard/billing?canceled=true`,
    client_reference_id: parsed.data.workspaceId,
    metadata: { workspaceId: parsed.data.workspaceId, plan: parsed.data.plan },
    subscription_data: { metadata: { workspaceId: parsed.data.workspaceId, plan: parsed.data.plan } },
  });

  if (!session.url) return { success: false, error: "Could not create checkout session." };
  return { success: true, url: session.url };
}

export async function createPortalSessionAction(input: unknown): Promise<ActionResult & { url?: string }> {
  const parsed = createPortalSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const subscription = await prisma.subscription.findUnique({ where: { workspaceId: parsed.data.workspaceId } });
  if (!subscription?.stripeCustomerId) {
    return { success: false, error: "No billing account found for this workspace yet." };
  }

  const stripe = getStripeClient();
  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripeCustomerId,
    return_url: `${publicEnv.appUrl}/dashboard/billing`,
  });

  return { success: true, url: session.url };
}

export async function getBillingUsageAction(workspaceId: string) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);

  const [subscription, testimonialCount, campaignCount] = await Promise.all([
    prisma.subscription.findUnique({ where: { workspaceId } }),
    prisma.testimonial.count({ where: { workspaceId } }),
    prisma.campaign.count({ where: { workspaceId, status: { not: "deleted" } } }),
  ]);

  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";
  const config = PLANS[plan];

  let invoices: { id: string; amount: number; date: number; status: string; url: string | null }[] = [];
  if (subscription?.stripeCustomerId) {
    try {
      const stripe = getStripeClient();
      const list = await stripe.invoices.list({ customer: subscription.stripeCustomerId, limit: 10 });
      invoices = list.data.map((inv) => ({
        id: inv.id,
        amount: inv.amount_paid,
        date: inv.created,
        status: inv.status ?? "unknown",
        url: inv.hosted_invoice_url ?? null,
      }));
    } catch {
      invoices = [];
    }
  }

  return {
    plan,
    planConfig: config,
    status: subscription?.status ?? "active",
    currentPeriodEnd: subscription?.currentPeriodEnd ?? null,
    hasStripeCustomer: !!subscription?.stripeCustomerId,
    usage: {
      testimonials: { used: testimonialCount, limit: config.testimonialLimit },
      campaigns: { used: campaignCount, limit: config.campaignLimit },
    },
    invoices,
  };
}
