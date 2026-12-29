import "server-only";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

function createDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  // Vercel's Node.js 22 runtime provides the WebSocket global required by Neon Pool.
  const pool = new Pool({ connectionString, max: 1 });
  return drizzle(pool, { schema });
}

type Database = ReturnType<typeof createDatabase>;
let database: Database | undefined;

/** Lazy initialization avoids connecting to Neon during static/build-time evaluation. */
export function getDb(): Database {
  database ??= createDatabase();
  return database;
}
