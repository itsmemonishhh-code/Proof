import "server-only";
import type Stripe from "stripe";
import { prisma } from "@/lib/db/prisma";
import type { PlanId } from "@/lib/stripe/plans";

function planFromPriceId(priceId: string | undefined): PlanId {
  if (priceId === process.env.STRIPE_PRICE_ID_PRO) return "pro";
  if (priceId === process.env.STRIPE_PRICE_ID_BUSINESS) return "business";
  return "free";
}

export async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const workspaceId = session.metadata?.workspaceId ?? session.client_reference_id;
  if (!workspaceId || typeof session.customer !== "string" || typeof session.subscription !== "string") return;

  const plan = (session.metadata?.plan as PlanId) ?? "pro";

  await prisma.subscription.upsert({
    where: { workspaceId },
    create: {
      workspaceId,
      stripeCustomerId: session.customer,
      stripeSubscriptionId: session.subscription,
      plan,
      status: "active",
    },
    update: {
      stripeCustomerId: session.customer,
      stripeSubscriptionId: session.subscription,
      plan,
      status: "active",
    },
  });
}

export async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const workspaceId = subscription.metadata?.workspaceId;
  const priceId = subscription.items.data[0]?.price.id;
  const plan = planFromPriceId(priceId);

  const status: "active" | "past_due" | "canceled" =
    subscription.status === "active" || subscription.status === "trialing"
      ? "active"
      : subscription.status === "past_due" || subscription.status === "unpaid"
        ? "past_due"
        : "canceled";

  const currentPeriodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end * 1000)
    : null;

  const where = workspaceId ? { workspaceId } : { stripeSubscriptionId: subscription.id };

  const existing = await prisma.subscription.findFirst({ where });
  if (!existing) return;

  await prisma.subscription.update({
    where: { workspaceId: existing.workspaceId },
    data: {
      stripeSubscriptionId: subscription.id,
      stripeCustomerId: typeof subscription.customer === "string" ? subscription.customer : existing.stripeCustomerId,
      plan,
      status,
      currentPeriodEnd,
    },
  });
}

export async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const existing = await prisma.subscription.findFirst({ where: { stripeSubscriptionId: subscription.id } });
  if (!existing) return;

  await prisma.subscription.update({
    where: { workspaceId: existing.workspaceId },
    data: { plan: "free", status: "canceled" },
  });
}

export async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  if (typeof invoice.customer !== "string") return;
  const existing = await prisma.subscription.findFirst({ where: { stripeCustomerId: invoice.customer } });
  if (!existing) return;

  await prisma.subscription.update({
    where: { workspaceId: existing.workspaceId },
    data: { status: "past_due" },
  });
}
