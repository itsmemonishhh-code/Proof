import "server-only";
import { prisma } from "@/lib/db/prisma";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
}

/**
 * Fixed-window rate limiter backed by Postgres so limits hold across
 * serverless instances. Opportunistically prunes hits older than the
 * window on the same query — good enough at MVP traffic volumes without a
 * separate cron job.
 */
export async function checkRateLimit(
  key: string,
  options: { limit: number; windowSeconds: number }
): Promise<RateLimitResult> {
  const windowStart = new Date(Date.now() - options.windowSeconds * 1000);

  const [count] = await prisma.$transaction([
    prisma.rateLimitHit.count({ where: { key, createdAt: { gte: windowStart } } }),
  ]);

  if (count >= options.limit) {
    return { allowed: false, remaining: 0, limit: options.limit };
  }

  await prisma.rateLimitHit.create({ data: { key } });
  // Best-effort cleanup of stale rows for this key; ignore failures.
  void prisma.rateLimitHit
    .deleteMany({ where: { key, createdAt: { lt: windowStart } } })
    .catch(() => undefined);

  return { allowed: true, remaining: Math.max(0, options.limit - count - 1), limit: options.limit };
}

export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}
