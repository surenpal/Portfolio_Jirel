import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { careerRow, profileRow, projectRow } from "../src/content/rows";
import { sampleCareer, sampleProfile, sampleProjects, sampleTechnologies } from "../src/content/sample";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Set DATABASE_URL before seeding");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  // Never overwrite content that may have been edited in the admin area.
  if ((await prisma.profile.count()) > 0) {
    console.log("The database already has content. Nothing was changed.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    await tx.profile.create({ data: { id: 1, ...profileRow(sampleProfile) } });
    await tx.technology.createMany({
      data: sampleTechnologies.map((technology, sortOrder) => ({ ...technology, sortOrder })),
    });
    await tx.careerEntry.createMany({ data: sampleCareer.map(careerRow) });
    for (const [index, project] of sampleProjects.entries()) {
      await tx.project.create({
        data: {
          ...projectRow(project, index),
          technologies: { connect: project.technologies.map((name) => ({ name })) },
          images: {
            create: project.images.map(({ alt, ...image }, sortOrder) => ({
              ...image,
              altJa: alt.ja,
              altEn: alt.en,
              sortOrder,
            })),
          },
        },
      });
    }
    await tx.contactMessage.create({
      data: {
        name: "サンプル 花子",
        email: "hanako@example.com",
        company: "サンプル株式会社",
        body: "これは動作確認用のサンプルメッセージです。管理画面から削除できます。",
        locale: "ja",
      },
    });
  });
  console.log("Seeded the profile, projects, skills, career and one sample message.");
}

main().finally(() => prisma.$disconnect());
