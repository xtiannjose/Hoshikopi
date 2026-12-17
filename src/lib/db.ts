import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  // A busy pool fails within 5 s instead of queueing with no limit (audit
  // ops:13). pg's default 10 s idle time stays: a shorter one reconnected
  // so often that pages got slower.
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }),
    // Prisma's default 5 s counts from a transaction's start, row-lock
    // waits included: Orders queued on a Pickup Window's or the Order
    // Code's lock, and the Cancels and Expiries that give room back on the
    // same row, ran out of it in a rush (T-12).
    transactionOptions: { timeout: 15_000 },
  });
}

// Reuse one client across hot reloads in development.
const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db = globalForDb.db ?? createClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;

/** The shared client, or a transaction a caller already opened. */
export type Client = typeof db | Prisma.TransactionClient;

/** Runs `work` in the caller's transaction, or in a new one when given `db`. */
export function inTransaction<T>(
  client: Client,
  work: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return client === db ? db.$transaction(work) : work(client);
}
