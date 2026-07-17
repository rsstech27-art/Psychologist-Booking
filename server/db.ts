import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

const dbUrl = process.env.MYSQL_URL;

if (!dbUrl) {
  console.warn("[db] MYSQL_URL is not set — DB queries will fail until the secret is configured.");
}

// Pool and db are created lazily on first access so the server can start
// even without credentials (startup errors are non-fatal via seedDatabase).
let _pool: mysql.Pool | null = null;
let _db: ReturnType<typeof drizzle> | null = null;

function getPool(): mysql.Pool {
  if (!_pool) {
    if (!dbUrl) {
      throw new Error("MYSQL_URL must be set. Please add it in the Secrets panel.");
    }
    _pool = mysql.createPool({
      uri: dbUrl,
      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 10_000,
    });
  }
  return _pool;
}

export function getDb() {
  if (!_db) {
    _db = drizzle(getPool(), { schema, mode: "default" });
  }
  return _db;
}

// Convenience re-export that mirrors previous `db` usage.
// Accessing this triggers lazy initialisation.
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_target, prop) {
    return (getDb() as any)[prop];
  },
});

export const pool = new Proxy({} as mysql.Pool, {
  get(_target, prop) {
    return (getPool() as any)[prop];
  },
});
