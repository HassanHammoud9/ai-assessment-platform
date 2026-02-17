/* eslint-disable @typescript-eslint/no-explicit-any */

type GlobalWithPrisma = typeof globalThis & { prisma?: any };

const createUnavailableClient = () => {
  const error = new Error(
    'Prisma client is unavailable. Run "npm run prisma:generate" in an environment with binaries.prisma.sh access.',
  );

  return new Proxy(
    {},
    {
      get() {
        throw error;
      },
    },
  );
};

const createPrismaClient = () => {
  try {
    const runtimeRequire = eval("require") as (name: string) => any;
    const { PrismaClient } = runtimeRequire("@prisma/client") as { PrismaClient: new (opts?: unknown) => any };
    const globalForPrisma = globalThis as GlobalWithPrisma;

    const client =
      globalForPrisma.prisma ??
      new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"],
      });

    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = client;
    }

    return client;
  } catch {
    return createUnavailableClient();
  }
};

export const db = createPrismaClient();
