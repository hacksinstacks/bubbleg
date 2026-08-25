import { initializeDatabase as initializeDrizzleDatabase } from './db/index';

/**
 * Database Bridge
 * Provides unified imports for API routes that use the Drizzle adapter.
 */
export async function initializeDatabase() {
  return initializeDrizzleDatabase();
}

export { DatabaseAdapter } from './db/adapter';
export { initializeDatabase as init, getDatabase } from './db/index';
export type { User, Category, Product, Order, LoyaltyTransaction } from './db/schema';
