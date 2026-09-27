// import { loadEnvConfig } from '@next/env';
import { drizzle } from "drizzle-orm/postgres-js"; //~<----------
import postgres from "postgres";
import * as schema from "./schema";

// loadEnvConfig(process.cwd());
// Type definitions
export type DatabaseType = "local" | "supabase";

// Get the database type and connection string
function getDatabaseConfig(): { type: DatabaseType; url: string } {
  const isLocal = process.env.DATABASE_TYPE === "local";
  const dbType = isLocal ? "local" : "supabase";

  let url: string;

  if (isLocal) {
    url =
      process.env.DATABASE_URL ||
      "postgresql://postgres:1234@localhost:5432/bubble_g";
  } else {
    // For Supabase, construct the connection string
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error(
        "Supabase credentials not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      );
    }

    // Extract host from Supabase URL (e.g., https://kdldpdlvcfrjfluahsck.supabase.co -> kdldpdlvcfrjfluahsck.supabase.co)
    const host = supabaseUrl.replace("https://", "").replace("http://", "");
    url = `postgresql://postgres:${serviceRoleKey}@${host}:5432/postgres`;
  }

  return {
    type: dbType,
    url,
  };
}

// Connection pool for PostgreSQL
let client: postgres.Sql | null = null;
let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null; //~<-----------------

/**
 * Initialize and get the database connection
 * Supports both local PostgreSQL and Supabase
 */
export async function initializeDatabase(): Promise<
  ReturnType<typeof drizzle<typeof schema>>
> {
  if (dbInstance) {
    return dbInstance;
  }

  const config = getDatabaseConfig();

  if (!client) {
    client = postgres(config.url);
  }

  dbInstance = drizzle(client, { schema });

  console.log(`✓ Database initialized (${config.type})`);

  return dbInstance;
}

/**
 * Get the database instance
 * Call initializeDatabase first
 */
export function getDatabase(): ReturnType<typeof drizzle<typeof schema>> {
  if (!dbInstance) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }
  return dbInstance;
}

/**
 * Close database connection
 */
export async function closeDatabase() {
  if (client) {
    await client.end();
    client = null;
    dbInstance = null;
  }
}

/**
 * Get current database configuration info
 */
export function getDatabaseInfo() {
  const config = getDatabaseConfig();
  return {
    type: config.type,
    isLocal: config.type === "local",
    isSupabase: config.type === "supabase",
    url: config.url,
  };
}

export * from "./schema";
