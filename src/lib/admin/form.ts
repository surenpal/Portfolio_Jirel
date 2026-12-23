import type { z } from "zod";

export type FormState = { status: "idle" | "saved" | "error"; message?: string; fields?: Record<string, string> };

export const idleForm: FormState = { status: "idle" };

type Parsed<T> = { ok: true; data: T } | { ok: false; state: FormState };

/** Checks a submitted form against a schema and collects one message per field. */
export function parseForm<T>(schema: z.ZodType<T>, form: FormData): Parsed<T> {
  const result = schema.safeParse(Object.fromEntries(form));
  if (result.success) return { ok: true, data: result.data };
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[String(issue.path[0])] ??= issue.message;
  return { ok: false, state: { status: "error", message: "Not saved. Check the marked fields.", fields } };
}
