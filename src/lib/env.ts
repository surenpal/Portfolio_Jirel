import "server-only";
import { z } from "zod";

// An empty line in .env counts as "not set".
const optional = z.preprocess((value) => (value === "" ? undefined : value), z.string().optional());

// On a Vercel preview, links and the admin login use the address of the branch.
const defaultSiteUrl =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : "https://sp-dream-developer.vercel.app";

const schema = z.object({
  SITE_URL: z.preprocess((value) => value || undefined, z.url().default(defaultSiteUrl)),
  DATABASE_URL: optional,
  BETTER_AUTH_SECRET: optional.refine((value) => value === undefined || value.length >= 32, {
    error: "BETTER_AUTH_SECRET needs at least 32 characters",
  }),
  GITHUB_CLIENT_ID: optional,
  GITHUB_CLIENT_SECRET: optional,
  ADMIN_GITHUB_ID: optional.refine((value) => value === undefined || /^\d+$/.test(value), {
    error: "ADMIN_GITHUB_ID must be the numeric GitHub user id",
  }),
  SMTP_HOST: optional,
  SMTP_PORT: z.preprocess((value) => value || undefined, z.coerce.number().int().positive().default(465)),
  SMTP_USER: optional,
  SMTP_PASSWORD: optional,
  MAIL_FROM: optional,
  CONTACT_NOTIFY_EMAIL: optional,
});

export const env = schema.parse(process.env);

export const siteUrl = env.SITE_URL.replace(/\/$/, "");
