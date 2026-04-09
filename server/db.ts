import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

const dbUrl = process.env.MARINA_DB_URL || process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("MARINA_DB_URL must be set. Please configure the database connection.");
}

export const pool = new Pool({
  connectionString: dbUrl,
  options: "-c search_path=marina_site,public",
});

export const db = drizzle(pool, { schema });
