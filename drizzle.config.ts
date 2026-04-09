import { defineConfig } from "drizzle-kit";

const dbUrl = process.env.MARINA_DB_URL || process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("MARINA_DB_URL must be set. Please configure the database connection.");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: dbUrl,
  },
  schemaFilter: ["marina_site"],
});
