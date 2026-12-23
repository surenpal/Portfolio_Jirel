import { createHmac, randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { BrowserContext, Page } from "@playwright/test";
import { Pool } from "pg";
import { MAIL_FILE, TEST_DATABASE_URL, TEST_SECRET } from "./environment";

const pool = new Pool({ connectionString: TEST_DATABASE_URL, max: 2 });

export async function query<T>(sql: string, values: unknown[] = []): Promise<T[]> {
  return (await pool.query(sql, values)).rows as T[];
}

type Mail = { to: string[]; raw: string };

export function mailTo(address: string): Mail[] {
  if (!existsSync(MAIL_FILE)) return [];
  return readFileSync(MAIL_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Mail)
    .filter((mail) => mail.to.includes(address));
}

/** Creates a login the way a finished GitHub sign-in would, for the given GitHub user id. */
export async function signInAs(context: BrowserContext, githubId: string) {
  const id = randomUUID();
  const token = randomUUID();
  await query(`INSERT INTO "User" (id, name, email, "updatedAt") VALUES ($1, 'Test', $2, now())`, [id, `${id}@example.com`]);
  await query(`INSERT INTO "Account" (id, "accountId", "providerId", "userId", "updatedAt") VALUES ($1, $2, 'github', $3, now())`, [randomUUID(), githubId, id]);
  await query(`INSERT INTO "Session" (id, token, "expiresAt", "userId", "updatedAt") VALUES ($1, $2, now() + interval '1 day', $3, now())`, [randomUUID(), token, id]);
  const signature = createHmac("sha256", TEST_SECRET).update(token).digest("base64");
  await context.addCookies([
    { name: "better-auth.session_token", value: encodeURIComponent(`${token}.${signature}`), domain: "localhost", path: "/", httpOnly: true, sameSite: "Lax" },
  ]);
}

/** Collects anything the browser reports as an error. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}
