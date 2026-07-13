import { defineConfig } from "drizzle-kit";

const dbUrl = process.env.MYSQL_URL;
if (!dbUrl) {
  throw new Error("MYSQL_URL must be set. Please configure the MySQL database connection.");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "mysql",
  dbCredentials: {
    url: dbUrl,
  },
});
