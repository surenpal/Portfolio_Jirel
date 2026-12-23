import { execSync } from "node:child_process";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const url = process.env.DATABASE_URL ?? "";
// This script empties the database, so it refuses any that is not made for tests.
if (!new URL(url).pathname.endsWith("_test")) throw new Error("The test database name must end in _test");

execSync("npx prisma migrate deploy", { stdio: "inherit" });

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
await prisma.$executeRaw`TRUNCATE "Profile", "Project", "Media", "Technology", "CareerEntry", "ContactMessage", "RateLimit", "User", "Verification" CASCADE`;
await prisma.$disconnect();

execSync("npx prisma db seed", { stdio: "inherit" });
