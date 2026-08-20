"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import {
  testimonialFilterSchema,
  updateTestimonialStatusSchema,
  bulkUpdateTestimonialStatusSchema,
  bulkDeleteTestimonialSchema,
  editTestimonialSchema,
} from "@/lib/validation/testimonial";
import type { ActionResult } from "@/lib/actions/auth";
import type { Prisma } from "@prisma/client";

export async function listTestimonialsAction(input: unknown) {
  const parsed = testimonialFilterSchema.parse(input);
  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.workspaceId);

  const where: Prisma.TestimonialWhereInput = { workspaceId: parsed.workspaceId };
  if (parsed.status !== "all") where.status = parsed.status;
  if (parsed.campaignId) where.campaignId = parsed.campaignId;
  if (parsed.rating) where.rating = parsed.rating;
  if (parsed.dateFrom || parsed.dateTo) {
    where.createdAt = {
      ...(parsed.dateFrom ? { gte: new Date(parsed.dateFrom) } : {}),
      ...(parsed.dateTo ? { lte: new Date(parsed.dateTo) } : {}),
    };
  }
  if (parsed.search) {
    where.OR = [
      { customerName: { contains: parsed.search, mode: "insensitive" } },
      { customerCompany: { contains: parsed.search, mode: "insensitive" } },
      { content: { contains: parsed.search, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.testimonial.findMany({
      where,
      include: { campaign: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      skip: (parsed.page - 1) * parsed.pageSize,
      take: parsed.pageSize,
    }),
    prisma.testimonial.count({ where }),
  ]);

  return { items, total, page: parsed.page, pageSize: parsed.pageSize };
}

export async function getTestimonialAction(testimonialId: string) {
  const user = await requireUser();
  const testimonial = await prisma.testimonial.findUniqueOrThrow({
    where: { id: testimonialId },
    include: { campaign: { select: { id: true, name: true, slug: true } } },
  });
  await requireWorkspaceMember(user.id, testimonial.workspaceId);
  return testimonial;
}

export async function updateTestimonialStatusAction(input: unknown): Promise<ActionResult> {
  const parsed = updateTestimonialStatusSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  const testimonial = await prisma.testimonial.findUnique({ where: { id: parsed.data.testimonialId } });
  if (!testimonial) return { success: false, error: "Testimonial not found." };
  await requireWorkspaceMember(user.id, testimonial.workspaceId);

  await prisma.testimonial.update({
    where: { id: parsed.data.testimonialId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/testimonials");
  return { success: true };
}

export async function bulkUpdateTestimonialStatusAction(input: unknown): Promise<ActionResult> {
  const parsed = bulkUpdateTestimonialStatusSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  const testimonials = await prisma.testimonial.findMany({
    where: { id: { in: parsed.data.testimonialIds } },
    select: { id: true, workspaceId: true },
  });
  const workspaceIds = new Set(testimonials.map((t) => t.workspaceId));
  if (workspaceIds.size !== 1) return { success: false, error: "Selected testimonials span multiple workspaces." };
  const [workspaceId] = Array.from(workspaceIds);
  await requireWorkspaceMember(user.id, workspaceId!);

  await prisma.testimonial.updateMany({
    where: { id: { in: parsed.data.testimonialIds }, workspaceId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/testimonials");
  return { success: true };
}

export async function bulkDeleteTestimonialsAction(input: unknown): Promise<ActionResult> {
  const parsed = bulkDeleteTestimonialSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  const testimonials = await prisma.testimonial.findMany({
    where: { id: { in: parsed.data.testimonialIds } },
    select: { id: true, workspaceId: true },
  });
  const workspaceIds = new Set(testimonials.map((t) => t.workspaceId));
  if (workspaceIds.size !== 1) return { success: false, error: "Selected testimonials span multiple workspaces." };
  const [workspaceId] = Array.from(workspaceIds);
  await requireWorkspaceMember(user.id, workspaceId!);

  await prisma.testimonial.deleteMany({ where: { id: { in: parsed.data.testimonialIds }, workspaceId } });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/testimonials");
  return { success: true };
}

export async function deleteTestimonialAction(testimonialId: string): Promise<ActionResult> {
  const user = await requireUser();
  const testimonial = await prisma.testimonial.findUnique({ where: { id: testimonialId } });
  if (!testimonial) return { success: false, error: "Testimonial not found." };
  await requireWorkspaceMember(user.id, testimonial.workspaceId);

  await prisma.testimonial.delete({ where: { id: testimonialId } });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/testimonials");
  return { success: true };
}

export async function editTestimonialAction(input: unknown): Promise<ActionResult> {
  const parsed = editTestimonialSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  const testimonial = await prisma.testimonial.findUnique({ where: { id: parsed.data.testimonialId } });
  if (!testimonial) return { success: false, error: "Testimonial not found." };
  await requireWorkspaceMember(user.id, testimonial.workspaceId);

  await prisma.testimonial.update({
    where: { id: parsed.data.testimonialId },
    data: {
      customerName: parsed.data.customerName,
      customerCompany: parsed.data.customerCompany || null,
      customerRole: parsed.data.customerRole || null,
      content: parsed.data.content || null,
    },
  });

  revalidatePath("/dashboard/testimonials");
  return { success: true };
}
