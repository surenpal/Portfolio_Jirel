import { z } from "zod";

/** Error texts are keys under "contact.errors" in messages/*.json. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "nameRequired")
    .max(80, "nameLong")
    // The name appears in the confirmation email, so it must not carry links.
    .refine((value) => !/https?:|www\.|[\r\n<>]/i.test(value), "nameInvalid"),
  email: z.string().trim().max(254, "emailInvalid").pipe(z.email("emailInvalid")),
  company: z.string().trim().max(120, "companyLong"),
  body: z.string().trim().min(10, "bodyShort").max(4000, "bodyLong"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;

const fieldErrors = [
  "nameRequired",
  "nameLong",
  "nameInvalid",
  "emailInvalid",
  "companyLong",
  "bodyShort",
  "bodyLong",
] as const;
export type FieldError = (typeof fieldErrors)[number];
const isFieldError = (value: string): value is FieldError => (fieldErrors as readonly string[]).includes(value);

export function readFieldErrors(error: z.ZodError<ContactInput>): Partial<Record<ContactField, FieldError>> {
  const result: Partial<Record<ContactField, FieldError>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as ContactField;
    if (!result[field] && isFieldError(issue.message)) result[field] = issue.message;
  }
  return result;
}

/** A person needs longer than this to fill in the form. */
const MIN_FILL_MS = 2000;

/** True when the hidden field is filled or the form came back impossibly fast. */
export function looksAutomated(form: { trap: string; elapsedMs: string }): boolean {
  if (form.trap !== "") return true;
  // Without JavaScript there is no timing, which is not suspicious by itself.
  if (form.elapsedMs === "") return false;
  const elapsed = Number(form.elapsedMs);
  return !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS;
}
