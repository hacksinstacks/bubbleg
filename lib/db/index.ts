import { loadEnvConfig } from '@next/env';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

  loadEnvConfig(process.cwd());
// Type definitions
export type DatabaseType = 'local' | 'supabase';

// Get the database type and connection string
function getDatabaseConfig(): { type: DatabaseType; url: string } {
  const isLocal = process.env.DATABASE_TYPE === 'local';
  console.log('is local database:', process.env.DATABASE_TYPE);
  const url = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/bubble_g';

  return {
    type: isLocal ? 'local' : 'supabase',
    url,
  };
}

// Connection pool for PostgreSQL
let client: postgres.Sql | null = null;
let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

/**
 * Initialize and get the database connection
 * Supports both local PostgreSQL and Supabase
 */
export async function initializeDatabase(): Promise<ReturnType<typeof drizzle<typeof schema>>> {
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
    throw new Error('Database not initialized. Call initializeDatabase() first.');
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
    isLocal: config.type === 'local',
    isSupabase: config.type === 'supabase',
    url: config.url,
  };
}

export * from './schema';
