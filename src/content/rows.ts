import type { CareerEntry, Profile, Project } from "./types";

/** Converts content objects to the flat columns of the database. Used by the seed script. */

export const profileRow = (p: Profile) => ({
  nameJa: p.name.ja,
  nameEn: p.name.en,
  titleJa: p.title.ja,
  titleEn: p.title.en,
  introJa: p.intro.ja,
  introEn: p.intro.en,
  bioJa: p.bio.ja,
  bioEn: p.bio.en,
  locationJa: p.location.ja,
  locationEn: p.location.en,
  email: p.email,
  showEmail: p.showEmail,
  phone: p.phone,
  showPhone: p.showPhone,
  phoneIsSample: p.phoneIsSample,
  githubUrl: p.githubUrl,
  linkedinUrl: p.linkedinUrl,
  showResume: p.showResume,
});

export const projectRow = (p: Project, sortOrder: number) => ({
  slug: p.slug,
  year: p.year,
  titleJa: p.title.ja,
  titleEn: p.title.en,
  summaryJa: p.summary.ja,
  summaryEn: p.summary.en,
  problemJa: p.problem.ja,
  problemEn: p.problem.en,
  approachJa: p.approach.ja,
  approachEn: p.approach.en,
  learnedJa: p.learned.ja,
  learnedEn: p.learned.en,
  liveUrl: p.liveUrl,
  repoUrl: p.repoUrl,
  codePrivate: p.codePrivate,
  featured: p.featured,
  published: true,
  sortOrder,
});

export const careerRow = (c: CareerEntry) => ({
  kind: c.kind,
  start: c.start,
  end: c.end,
  current: c.current,
  titleJa: c.title.ja,
  titleEn: c.title.en,
  descriptionJa: c.description.ja,
  descriptionEn: c.description.en,
});
