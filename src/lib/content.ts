import "server-only";
import { sampleCareer, sampleProfile, sampleProjects, sampleTechnologies } from "@/content/sample";
import type { CareerEntry, Profile, Project, Technology } from "@/content/types";
import type { Prisma } from "@/generated/prisma/client";
import { db, hasDatabase } from "./db";

/**
 * Reads the public content. Without a database the sample content is shown.
 * With one, errors are not hidden: Next.js then keeps serving the last good page.
 */

const projectInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  technologies: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.ProjectInclude;

type ProjectRecord = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

function toProject(row: ProjectRecord): Project {
  return {
    slug: row.slug,
    year: row.year,
    title: { ja: row.titleJa, en: row.titleEn },
    summary: { ja: row.summaryJa, en: row.summaryEn },
    problem: { ja: row.problemJa, en: row.problemEn },
    approach: { ja: row.approachJa, en: row.approachEn },
    learned: { ja: row.learnedJa, en: row.learnedEn },
    liveUrl: row.liveUrl,
    repoUrl: row.repoUrl,
    codePrivate: row.codePrivate,
    featured: row.featured,
    technologies: row.technologies.map((technology) => technology.name),
    images: row.images.map((image) => ({
      src: image.src,
      width: image.width,
      height: image.height,
      alt: { ja: image.altJa, en: image.altEn },
    })),
  };
}

export async function getProfile(): Promise<Profile> {
  if (!hasDatabase) return sampleProfile;
  const row = await db().profile.findUnique({ where: { id: 1 } });
  if (!row) return sampleProfile;
  return {
    name: { ja: row.nameJa, en: row.nameEn },
    title: { ja: row.titleJa, en: row.titleEn },
    intro: { ja: row.introJa, en: row.introEn },
    bio: { ja: row.bioJa, en: row.bioEn },
    location: { ja: row.locationJa, en: row.locationEn },
    email: row.email,
    showEmail: row.showEmail,
    phone: row.phone,
    showPhone: row.showPhone,
    phoneIsSample: row.phoneIsSample,
    githubUrl: row.githubUrl,
    linkedinUrl: row.linkedinUrl,
    showResume: row.showResume,
  };
}

export async function getProjects(): Promise<Project[]> {
  if (!hasDatabase) return sampleProjects;
  const rows = await db().project.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: projectInclude,
  });
  return rows.map(toProject);
}

/** A project has its own page only when its case study is written. */
export const hasCaseStudy = (project: Project) => project.problem.ja !== "";

export async function getTechnologies(): Promise<Technology[]> {
  if (!hasDatabase) return sampleTechnologies;
  return db().technology.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { name: true, category: true, learning: true },
  });
}

export async function getCareer(): Promise<CareerEntry[]> {
  const entries: CareerEntry[] = hasDatabase
    ? (await db().careerEntry.findMany()).map((row) => ({
        kind: row.kind,
        start: row.start,
        end: row.end,
        current: row.current,
        title: { ja: row.titleJa, en: row.titleEn },
        description: { ja: row.descriptionJa, en: row.descriptionEn },
      }))
    : sampleCareer;
  return entries.toSorted((a, b) => b.start.localeCompare(a.start));
}
