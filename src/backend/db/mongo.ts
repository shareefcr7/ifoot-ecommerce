import "server-only";
import { MongoClient } from "mongodb";
import { collections, dbName, ensureIndexes, type Collections } from "./schema";

export * from "./schema";

// One client per server process: cached on globalThis so dev HMR and warm serverless invocations reuse it.
const g = globalThis as unknown as { ifootMongo?: Promise<Collections> };
const building = process.env.NEXT_PHASE === "phase-production-build";

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: building ? 3000 : 8000, // fail fast when the build machine can't reach the DB
    appName: "ifoot",
  });
  await client.connect();
  const c = collections(client.db(dbName(uri)));
  await ensureIndexes(c);
  return c;
}

/** Typed collections on a shared, lazily-opened connection. */
export function mongo(): Promise<Collections> {
  g.ifootMongo ??= connect().catch((e) => {
    // retry on the next request at runtime; during a build keep the failure so every page doesn't wait out its own timeout
    if (!building) g.ifootMongo = undefined;
    throw e;
  });
  return g.ifootMongo;
}

export const isDuplicateKey = (e: unknown) => (e as { code?: number })?.code === 11000;
