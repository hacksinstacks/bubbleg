/**
 * Database Bridge
 * Provides unified interface for both Local PostgreSQL and Supabase
 * 
 * Usage:
 * - import { DatabaseAdapter } from '@/lib/db-bridge'
 * - Use DatabaseAdapter methods in your API routes
 * - Switch between databases by setting DATABASE_TYPE in .env.local
 */

export async function initializeDatabase() {
  const dbType = process.env.DATABASE_TYPE || 'supabase';
  console.log(`[Database] Initialized with type: ${dbType}`);
  return dbType;
}

// Re-export for easy access in API routes
export { DatabaseAdapter } from './db/adapter';
export { initializeDatabase as init, getDatabase } from './db/index';
export type { User, Category, Product, Order, LoyaltyTransaction } from './db/schema';
