import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

function getDbUrl(): string {
  const rawUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  const filePath = rawUrl.replace(/^file:/, "");
  // Resolve relative path from project root
  if (filePath.startsWith("/")) {
    return filePath;
  }
  return path.resolve(process.cwd(), filePath);
}

function createPrismaClient() {
  const url = getDbUrl();
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter } as any);
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
