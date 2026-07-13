import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

const dbUrl = process.env.MYSQL_URL;
if (!dbUrl) {
  throw new Error("MYSQL_URL must be set. Please configure the MySQL database connection.");
}

export const pool = mysql.createPool({
  uri: dbUrl,
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 10_000,
});

export const db = drizzle(pool, { schema, mode: "default" });
