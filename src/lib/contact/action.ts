"use server";

import { hasLocale } from "next-intl";
import { headers } from "next/headers";
import { after } from "next/server";
import { routing } from "@/i18n/routing";
import { db, hasDatabase } from "../db";
import { withinLimits } from "../rate-limit";
import { deliverEmails } from "./email";
import { type ContactField, contactSchema, type FieldError, looksAutomated, readFieldErrors } from "./schema";

export type ContactState =
  | { status: "idle" }
  | { status: "success"; email: string }
  | {
      status: "error";
      reason: "fix" | "tooMany" | "unavailable";
      fields: Partial<Record<ContactField, FieldError>>;
      values: Record<ContactField, string>;
    };

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const text = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

async function visitorAddress(): Promise<string> {
  const list = await headers();
  // Vercel sets both headers itself, so a visitor cannot forge them there.
  return list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function sendContactMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
  const values = {
    name: text(form, "name"),
    email: text(form, "email"),
    company: text(form, "company"),
    body: text(form, "body"),
  };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "error", reason: "fix", fields: readFieldErrors(parsed.error), values };

  // Automated senders are told it worked, so they do not try another way.
  if (looksAutomated({ trap: text(form, "website"), elapsedMs: text(form, "elapsed") })) {
    console.warn(JSON.stringify({ event: "contact_blocked", reason: "automated" }));
    return { status: "success", email: parsed.data.email };
  }

  const requested = text(form, "locale");
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  try {
    if (!hasDatabase) throw new Error("DATABASE_URL is not set");
    const allowed = await withinLimits([
      { scope: "contact-ip", value: await visitorAddress(), limit: 5, windowMs: HOUR },
      { scope: "contact-email", value: parsed.data.email.toLowerCase(), limit: 3, windowMs: DAY },
      // Keeps an attack from using up the daily email allowance.
      { scope: "contact-all", value: "all", limit: 40, windowMs: DAY },
    ]);
    if (!allowed) return { status: "error", reason: "tooMany", fields: {}, values };

    const message = await db().contactMessage.create({
      data: {
        ...parsed.data,
        locale,
        deliveries: { create: [{ kind: "OWNER_NOTICE" }, { kind: "VISITOR_CONFIRMATION" }] },
      },
    });
    // The message is safe now. Emails go out after the visitor has the answer.
    after(() => deliverEmails(message.id));
    return { status: "success", email: parsed.data.email };
  } catch (cause) {
    console.error(JSON.stringify({ event: "contact_failed", error: cause instanceof Error ? cause.message : String(cause) }));
    return { status: "error", reason: "unavailable", fields: {}, values };
  }
}
