import { z } from "zod";
import { careerKinds, technologyCategories } from "@/content/types";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const required = (max: number) => text(max).min(1, "This cannot be empty");
/** A web address or nothing. Only http and https, so a stored link can never run a script. */
const link = z
  .string()
  .trim()
  .refine((value) => value === "" || /^https?:\/\/\S+$/i.test(value), "Enter a full address that starts with https://");
const checkbox = z.preprocess((value) => value === "on", z.boolean());
const order = z.coerce.number("Enter a number").int("Enter a whole number").min(0).max(9999);

export const profileSchema = z.object({
  nameJa: required(80),
  nameEn: required(80),
  titleJa: required(80),
  titleEn: required(80),
  introJa: required(600),
  introEn: required(600),
  bioJa: required(4000),
  bioEn: required(4000),
  locationJa: required(80),
  locationEn: required(80),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  showEmail: checkbox,
  phone: text(30).refine((value) => /^[+\d\s()-]*$/.test(value), "Use digits, spaces, + and - only"),
  showPhone: checkbox,
  phoneIsSample: checkbox,
  githubUrl: link,
  linkedinUrl: link,
  showResume: checkbox,
});

export const projectSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .max(60)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, digits and single hyphens"),
    year: z.string().trim().regex(/^\d{4}$/, "Enter a year such as 2026"),
    titleJa: required(120),
    titleEn: required(120),
    summaryJa: required(400),
    summaryEn: required(400),
    problemJa: text(4000),
    problemEn: text(4000),
    approachJa: text(4000),
    approachEn: text(4000),
    learnedJa: text(4000),
    learnedEn: text(4000),
    liveUrl: link,
    repoUrl: link,
    codePrivate: checkbox,
    featured: checkbox,
    published: checkbox,
    sortOrder: order,
  })
  .superRefine((value, context) => {
    // Both languages, or neither: a half-translated page must not go live.
    for (const field of ["problem", "approach", "learned"] as const) {
      const ja = value[`${field}Ja`];
      const en = value[`${field}En`];
      if ((ja === "") !== (en === "")) {
        const missing = ja === "" ? "Ja" : "En";
        context.addIssue({ code: "custom", path: [`${field}${missing}`], message: "Write this in both languages, or leave both empty" });
      }
    }
  });

export const technologySchema = z.object({
  name: required(40),
  category: z.enum(technologyCategories),
  learning: checkbox,
  sortOrder: order,
});

const month = z
  .string()
  .trim()
  .regex(/^(\d{4}(-(0[1-9]|1[0-2]))?)?$/, "Use a year such as 2023, or a month such as 2023-06");

export const careerSchema = z.object({
  kind: z.enum(careerKinds),
  start: month,
  end: month,
  current: checkbox,
  titleJa: required(120),
  titleEn: required(120),
  descriptionJa: text(1000),
  descriptionEn: text(1000),
});

export const imageTextSchema = z.object({ altJa: required(200), altEn: required(200) });
