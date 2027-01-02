import { drizzle } from "drizzle-orm/node-postgres";
import { Client, Pool } from "pg";
import * as schema from "./schema";

export function createDb(connectionString: string) {
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  pool.on("error", (err) => {
    console.error("Unexpected error on idle database connection", err);
  });

  const db = drizzle({
    client: pool,
    schema,
  });

  return {
    db,
    close: () => pool.end(),
  };
}

export function describeDatabase(connectionString: string) {
  const { host, port, database } = new Client({ connectionString });
  return { host, port, database };
}

export type Database = ReturnType<typeof createDb>["db"];

export * from "./schema";
export { and, asc, count, eq, inArray, isNull, lte, or, sql } from "drizzle-orm";
