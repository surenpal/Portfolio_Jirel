import "server-only";
import { createHmac } from "node:crypto";
import { db } from "./db";
import { env } from "./env";

type Rule = { scope: string; value: string; limit: number; windowMs: number };

function hashKey(scope: string, value: string, window: number): string {
  const secret = env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`${scope}:${value}:${window}`).digest("base64url");
}

/** Counts one attempt against every rule. Returns false when any limit is exceeded. */
export async function withinLimits(rules: Rule[]): Promise<boolean> {
  const now = Date.now();
  await db().rateLimit.deleteMany({ where: { expiresAt: { lt: new Date(now) } } });

  let allowed = true;
  for (const { scope, value, limit, windowMs } of rules) {
    const window = Math.floor(now / windowMs);
    const key = hashKey(scope, value, window);
    const { count } = await db().rateLimit.upsert({
      where: { key },
      create: { key, expiresAt: new Date((window + 1) * windowMs) },
      update: { count: { increment: 1 } },
    });
    if (count > limit) allowed = false;
  }
  return allowed;
}
