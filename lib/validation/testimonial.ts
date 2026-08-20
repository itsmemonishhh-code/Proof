import { z } from "zod";

export const submitTestimonialSchema = z.object({
  campaignSlug: z.string().min(1),
  customerName: z.string().min(1, "Name is required").max(100),
  customerCompany: z.string().max(100).optional().or(z.literal("")),
  customerRole: z.string().max(100).optional().or(z.literal("")),
  customerEmail: z.string().email().optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  content: z.string().max(3000).optional().or(z.literal("")),
  photoUrl: z.string().url().optional().or(z.literal("")),
  videoUrl: z.string().url().optional().or(z.literal("")),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "You must agree to allow public use of this testimonial" }),
  }),
}).refine((data) => (data.content && data.content.trim().length >= 10) || data.videoUrl, {
  message: "Please write at least 10 characters, or attach a video",
  path: ["content"],
});

export const testimonialFilterSchema = z.object({
  workspaceId: z.string().uuid(),
  status: z.enum(["all", "pending", "approved", "rejected"]).default("all"),
  campaignId: z.string().uuid().optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  search: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateTestimonialStatusSchema = z.object({
  testimonialId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
});

export const bulkUpdateTestimonialStatusSchema = z.object({
  testimonialIds: z.array(z.string().uuid()).min(1),
  status: z.enum(["pending", "approved", "rejected"]),
});

export const bulkDeleteTestimonialSchema = z.object({
  testimonialIds: z.array(z.string().uuid()).min(1),
});

export const editTestimonialSchema = z.object({
  testimonialId: z.string().uuid(),
  customerName: z.string().min(1).max(100),
  customerCompany: z.string().max(100).optional().or(z.literal("")),
  customerRole: z.string().max(100).optional().or(z.literal("")),
  content: z.string().max(3000).optional().or(z.literal("")),
});
