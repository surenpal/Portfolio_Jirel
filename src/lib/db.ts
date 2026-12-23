import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "./env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const hasDatabase = env.DATABASE_URL !== undefined;

/** The shared client. Call it only after checking `hasDatabase`, or where a database is required. */
export function db(): PrismaClient {
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  globalForPrisma.prisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL, max: 5 }),
  });
  return globalForPrisma.prisma;
}
