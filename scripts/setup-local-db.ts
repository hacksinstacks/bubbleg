#!/usr/bin/env node

/**
 * Local Database Setup Script
 * Creates PostgreSQL database and runs migrations
 */

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

function hasStderr(error: unknown): error is Error & { stderr: string } {
  return error instanceof Error && 'stderr' in error && typeof error.stderr === 'string';
}

async function setupLocalDatabase() {
  console.log('🚀 Setting up local PostgreSQL database...\n');

  try {
    // Step 1: Check PostgreSQL is running
    console.log('1️⃣  Checking PostgreSQL connection...');
    try {
      await execAsync(
        'psql -U postgres -h localhost -c "SELECT 1" > /dev/null 2>&1'
      );
      console.log('   ✓ PostgreSQL is running\n');
    } catch {
      console.error(
        '   ✗ PostgreSQL is not running!\n' +
        '   Please install and start PostgreSQL first:\n' +
        '   - Linux: sudo apt-get install postgresql postgresql-contrib\n' +
        '   - Mac: brew install postgresql\n' +
        '   - Windows: Download from postgresql.org\n'
      );
      process.exit(1);
    }

    // Step 2: Create database
    console.log('2️⃣  Creating database "bubble_g"...');
    try {
      await execAsync(
        'psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;" 2>/dev/null'
      );
      console.log('   ✓ Database created (or already exists)\n');
    } catch (err: unknown) {
      if (hasStderr(err) && err.stderr.includes('already exists')) {
        console.log('   ✓ Database already exists\n');
      } else {
        throw err;
      }
    }

    // Step 3: Run Drizzle migrations
    console.log('3️⃣  Running database migrations...');
    await execAsync('npm run db:generate 2>/dev/null || npx drizzle-kit generate:pg');
    console.log('   ✓ Migrations generated\n');

    // Step 4: Display connection info
    console.log('4️⃣  Database Setup Complete!\n');
    console.log('📝 Connection details:');
    console.log('   Host: localhost');
    console.log('   Port: 5432');
    console.log('   Database: bubble_g');
    console.log('   User: postgres');
    console.log('   Password: postgres (change this!)\n');

    console.log('🔧 Next steps:');
    console.log('   1. Update .env.local:');
    console.log('      DATABASE_TYPE=local');
    console.log('      DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bubble_g\n');

    console.log('   2. Start the development server:');
    console.log('      npm run dev\n');

    console.log('   3. View database structure:');
    console.log('      npm run db:studio\n');

    console.log('✅ Local database is ready!\n');
  } catch (error) {
    console.error('❌ Error setting up database:', error);
    process.exit(1);
  }
}

setupLocalDatabase();
