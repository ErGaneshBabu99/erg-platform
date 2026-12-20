import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

const isProd = process.env.NODE_ENV === "production";
const isCloudflareWorker =
  typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return new PrismaClient({
      log: !isProd ? ["error", "warn"] : ["error"],
    });
  }

  // Cloudflare Workers isolates cannot reuse TCP sockets across requests.
  // In Workers runtime, maxUses: 1 + tight timeouts prevent hung sockets across invocations.
  // In Node.js (local dev & next build SSG), reuse a larger pool so 139+ static pages build cleanly.
  const pool =
    (!isCloudflareWorker && globalForPrisma.pgPool) ||
    new Pool({
      connectionString,
      max: isCloudflareWorker ? 3 : 10,
      maxUses: isCloudflareWorker ? 1 : undefined,
      connectionTimeoutMillis: isCloudflareWorker ? 3000 : 10000,
      idleTimeoutMillis: isCloudflareWorker ? 50 : 10000,
      query_timeout: isCloudflareWorker ? 3000 : 15000,
      statement_timeout: isCloudflareWorker ? 3000 : 15000,
      allowExitOnIdle: true,
    });

  if (!isCloudflareWorker) {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: !isProd ? ["query", "error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (!isCloudflareWorker) globalForPrisma.prisma = prisma;

/**
 * Races any DB/external promise against a strict timeout so SSR and analytics
 * routes never hang the Cloudflare Workers runtime.
 */
export async function withDbTimeout<T>(
  promise: Promise<T>,
  fallback: T,
  timeoutMs = 2500
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), timeoutMs);
      }),
    ]);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
