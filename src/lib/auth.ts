import "server-only";
import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, hasDatabase } from "./db";
import { env, siteUrl } from "./env";

/** Names of the settings the admin area still needs. Empty when login can work. */
export const missingAdminSettings: string[] = (
  [
    ["DATABASE_URL", hasDatabase],
    ["BETTER_AUTH_SECRET", env.BETTER_AUTH_SECRET],
    ["GITHUB_CLIENT_ID", env.GITHUB_CLIENT_ID],
    ["GITHUB_CLIENT_SECRET", env.GITHUB_CLIENT_SECRET],
    ["ADMIN_GITHUB_ID", env.ADMIN_GITHUB_ID],
  ] as const
)
  .filter(([, value]) => !value)
  .map(([name]) => name);

function createAuth() {
  if (missingAdminSettings.length > 0) throw new Error(`Admin login needs: ${missingAdminSettings.join(", ")}`);
  return betterAuth({
    baseURL: siteUrl,
    secret: env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    socialProviders: {
      github: {
        clientId: env.GITHUB_CLIENT_ID ?? "",
        clientSecret: env.GITHUB_CLIENT_SECRET,
        // First gate: other GitHub accounts never get a user or a session.
        mapProfileToUser: (profile) => {
          if (String(profile.id) !== env.ADMIN_GITHUB_ID) {
            throw new APIError("FORBIDDEN", { message: "This account has no access" });
          }
          return {};
        },
      },
    },
    account: { accountLinking: { enabled: false } },
    onAPIError: { errorURL: "/admin/login" },
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof createAuth> | undefined;
export const auth = () => (instance ??= createAuth());

/**
 * Second gate, checked by every admin page and every admin action:
 * the session must belong to the configured GitHub account.
 */
export const requireAdmin = cache(async (): Promise<{ name: string }> => {
  if (missingAdminSettings.length > 0) redirect("/admin/login");
  const session = await auth().api.getSession({ headers: await headers() });
  if (!session) redirect("/admin/login");
  const account = await db().account.findFirst({
    where: { userId: session.user.id, providerId: "github", accountId: env.ADMIN_GITHUB_ID },
    select: { id: true },
  });
  if (!account) redirect("/admin/login?error=no_access");
  return { name: session.user.name };
});
