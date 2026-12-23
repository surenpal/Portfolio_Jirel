import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { careerRow, profileRow, projectRow } from "../src/content/rows";
import { sampleCareer, sampleProfile, sampleProjects, sampleTechnologies } from "../src/content/sample";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL before seeding");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  // Never overwrite content that may have been edited in the admin area.
  if ((await prisma.profile.count()) > 0) {
    console.log("The database already has content. Nothing was changed.");
    return;
  }

  const technologies = sampleTechnologies.map((technology, sortOrder) => ({ ...technology, id: randomUUID(), sortOrder }));
  const technologyId = new Map(technologies.map(({ id, name }) => [name, id]));
  const projects = sampleProjects.map((project, index) => ({ project, row: { ...projectRow(project, index), id: randomUUID() } }));
  const links = projects.flatMap(({ project, row }) =>
    project.technologies.map((name) => {
      const id = technologyId.get(name);
      if (!id) throw new Error(`${project.slug} uses ${name}, which is not in the list of skills`);
      return Prisma.sql`(${row.id}, ${id})`;
    }),
  );

  // One statement per table, all or nothing. A Vercel build can be far from the database,
  // and a long back-and-forth would run into the time limit of an interactive transaction.
  await prisma.$transaction([
    prisma.profile.create({ data: { id: 1, ...profileRow(sampleProfile) } }),
    prisma.technology.createMany({ data: technologies }),
    prisma.careerEntry.createMany({ data: sampleCareer.map(careerRow) }),
    prisma.project.createMany({ data: projects.map(({ row }) => row) }),
    prisma.projectImage.createMany({
      data: projects.flatMap(({ project, row }) =>
        project.images.map(({ alt, ...image }, sortOrder) => ({
          ...image,
          projectId: row.id,
          altJa: alt.ja,
          altEn: alt.en,
          sortOrder,
        })),
      ),
    }),
    prisma.$executeRaw`INSERT INTO "_ProjectToTechnology" ("A", "B") VALUES ${Prisma.join(links)}`,
    prisma.contactMessage.create({
      data: {
        name: "サンプル 花子",
        email: "hanako@example.com",
        company: "サンプル株式会社",
        body: "これは動作確認用のサンプルメッセージです。管理画面から削除できます。",
        locale: "ja",
      },
    }),
  ]);
  console.log("Seeded the profile, projects, skills, career and one sample message.");
}

main().finally(() => prisma.$disconnect());
