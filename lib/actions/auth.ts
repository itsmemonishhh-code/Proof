"use server";

import { redirect } from "next/navigation";
import {
  signupSchema,
  loginSchema,
  magicLinkSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "@/lib/validation/auth";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";
import { publicEnv } from "@/lib/env";
import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export type ActionResult = { success: true } | { success: false; error: string };

export async function signupAction(input: unknown): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const rate = await checkRateLimit(`auth:signup:${parsed.data.email}`, { limit: 5, windowSeconds: 3600 });
  if (!rate.allowed) {
    return { success: false, error: "Too many signup attempts. Please try again later." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { name: parsed.data.name },
      emailRedirectTo: `${publicEnv.appUrl}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  if (data.user) {
    await prisma.user.upsert({
      where: { id: data.user.id },
      update: { email: parsed.data.email, name: parsed.data.name },
      create: { id: data.user.id, email: parsed.data.email, name: parsed.data.name },
    });
  }

  return { success: true };
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const rate = await checkRateLimit(`auth:login:${parsed.data.email}`, { limit: 10, windowSeconds: 900 });
  if (!rate.allowed) {
    return { success: false, error: "Too many login attempts. Please try again in a few minutes." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    // Generic message regardless of cause so we never leak whether an email exists.
    return { success: false, error: "Invalid email or password." };
  }

  return { success: true };
}

export async function magicLinkAction(input: unknown): Promise<ActionResult> {
  const parsed = magicLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const rate = await checkRateLimit(`auth:magiclink:${parsed.data.email}`, { limit: 5, windowSeconds: 900 });
  if (!rate.allowed) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${publicEnv.appUrl}/auth/callback?next=/dashboard` },
  });

  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function forgotPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const rate = await checkRateLimit(`auth:forgot:${parsed.data.email}`, { limit: 5, windowSeconds: 3600 });
  if (!rate.allowed) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${publicEnv.appUrl}/auth/callback?next=/reset-password`,
  });

  // Always return success to avoid leaking whether an email is registered.
  return { success: true };
}

export async function resetPasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function resendVerificationAction(email: string): Promise<ActionResult> {
  const rate = await checkRateLimit(`auth:resend:${email}`, { limit: 3, windowSeconds: 600 });
  if (!rate.allowed) {
    return { success: false, error: "Please wait a few minutes before requesting another email." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${publicEnv.appUrl}/auth/callback?next=/onboarding` },
  });
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  return { success: true };
}

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const user = await requireUser();

  const supabase = await createSupabaseServerClient();
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (verifyError) {
    return { success: false, error: "Current password is incorrect." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.newPassword });
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}
