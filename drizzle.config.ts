import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql", // Required
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // Newer drizzle-kit prefers the single URL string.
    // It is much more reliable than separate host/port fields.
    url:
      process.env.DATABASE_URL ||
      "postgresql://postgres:1234@localhost:5432/bubble_g",
  },
  verbose: true,
  strict: true,
});
