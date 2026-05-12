# 🗄️ Dual Database Setup Guide

## Overview

This project supports **two database configurations**:

- **Local Development**: PostgreSQL running locally
- **Production/Cloud**: Supabase (PostgreSQL hosting)

Both databases use the **same schema** and **same application code**. Switch between them by changing one environment variable.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│         Your Application Code               │
│  (API Routes, Components, Services)         │
└──────────────────┬──────────────────────────┘
                   │
        ┌──────────┴──────────┐
        ↓                      ↓
┌───────────────┐      ┌──────────────┐
│DatabaseAdapter│      │EnvironmentVar │
│  (lib/db/     │      │ DATABASE_TYPE │
│  adapter.ts)  │      └──────────────┘
└───────────────┘
        │
        ↓
┌─────────────────────┐
│  Drizzle ORM Layer  │
└─────────────────────┘
        │
    ┌───┴───┐
    ↓       ↓
┌───────┐┌──────────┐
│ Local ││ Supabase │
│  PG   ││   (PG)   │
└───────┘└──────────┘
```

---

## 🚀 Quick Start

### Option 1: Local PostgreSQL (Recommended for Development)

#### Step 1: Install PostgreSQL

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

**Mac:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Follow the installer
- Remember your password (default: postgres)

#### Step 2: Create Database

```bash
psql -U postgres -h localhost
# In psql prompt:
CREATE DATABASE bubble_g;
\q
```

#### Step 3: Configure .env.local

```env
# Use local PostgreSQL
DATABASE_TYPE=local
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bubble_g

# Keep your Supabase credentials for later use
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

#### Step 4: Setup Project

```bash
# Install dependencies
npm install

# Generate migrations
npm run db:generate

# Seed database with sample data
npm run db:seed

# Start development server
npm run dev
```

#### Step 5: Verify Database

```bash
# View database structure in browser UI
npm run db:studio
```

---

### Option 2: Supabase (For Cloud/Production)

#### Step 1: Configure .env.local

```env
# Use Supabase
DATABASE_TYPE=supabase
DATABASE_URL=postgresql://...

# Your Supabase credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

#### Step 2: Create Tables in Supabase

1. Go to Supabase Dashboard → SQL Editor
2. Run all migrations from `supabase/schema.sql`
3. Or run: `npm run db:migrate:supabase`

#### Step 3: Start Dev Server

```bash
npm run dev
```

---

## 📦 Switching Between Databases

### Switch to Local PostgreSQL

```env
DATABASE_TYPE=local
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bubble_g
```

Then restart: `npm run dev`

### Switch to Supabase

```env
DATABASE_TYPE=supabase
DATABASE_URL=postgresql://...  # Your Supabase URL
```

Then restart: `npm run dev`

**That's it!** The application automatically uses the correct database.

---

## 📁 Project Structure

```
lib/
├── db/
│   ├── index.ts          # Database initialization
│   ├── schema.ts         # Drizzle schema definitions
│   └── adapter.ts        # Unified database operations
├── db-bridge.ts          # Environment-based switching
└── supabase.ts           # Legacy Supabase client (kept for migration)

drizzle.config.ts         # Drizzle configuration
scripts/
├── seed.ts              # Seed sample data
└── setup-local-db.ts    # Local database setup helper

.env.local               # Configuration (not in git)
```

---

## 🔄 Using the Database in API Routes

### Before (Direct Supabase)
```typescript
import { supabase } from '@/lib/supabase';

const { data, error } = await supabase
  .from('products')
  .select('*');
```

### After (Universal Adapter)
```typescript
import { DatabaseAdapter } from '@/lib/db/adapter';

const products = await DatabaseAdapter.getAllProducts();
```

**Benefits:**
- ✅ Works with both local and Supabase
- ✅ Type-safe queries
- ✅ Cleaner API
- ✅ Easier testing

---

## 📚 Available DatabaseAdapter Methods

### Users
```typescript
DatabaseAdapter.getUserById(userId)
DatabaseAdapter.getUserByEmail(email)
DatabaseAdapter.createUser(data)
DatabaseAdapter.updateUser(userId, data)
```

### Categories
```typescript
DatabaseAdapter.getAllCategories()
DatabaseAdapter.getCategoryById(id)
DatabaseAdapter.createCategory(data)
DatabaseAdapter.updateCategory(id, data)
DatabaseAdapter.deleteCategory(id)
```

### Products
```typescript
DatabaseAdapter.getAllProducts()
DatabaseAdapter.getProductById(id)
DatabaseAdapter.getProductsByCategory(categoryId)
DatabaseAdapter.searchProducts(query)
DatabaseAdapter.createProduct(data)
DatabaseAdapter.updateProduct(id, data)
DatabaseAdapter.deleteProduct(id)
```

### Orders
```typescript
DatabaseAdapter.getAllOrders()
DatabaseAdapter.getOrderById(id)
DatabaseAdapter.getUserOrders(customerId)
DatabaseAdapter.getOrdersByStatus(status)
DatabaseAdapter.createOrder(data)
DatabaseAdapter.updateOrder(id, data)
DatabaseAdapter.deleteOrder(id)
```

### Analytics
```typescript
const analytics = await DatabaseAdapter.getAnalytics();
// Returns: { totalProducts, totalOrders, totalUsers, totalRevenue, pendingOrders }
```

---

## 🔍 Database Information

### Get Current Database Type

```typescript
import { DatabaseAdapter } from '@/lib/db/adapter';

const info = DatabaseAdapter.getInfo();
console.log(info);
// Output:
// {
//   type: 'local' | 'supabase',
//   isLocal: boolean,
//   isSupabase: boolean,
//   url: string
// }
```

---

## 🛠️ Common Tasks

### View Database Structure

```bash
npm run db:studio
```
Opens a browser UI showing all tables and data.

### Generate Migrations

```bash
npm run db:generate
```
Creates migration files in the `drizzle/` folder.

### Seed Database

```bash
npm run db:seed
```
Adds sample categories, products, and users.

### Reset Local Database

```bash
# Drop and recreate
psql -U postgres -h localhost -c "DROP DATABASE bubble_g;"
psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"
npm run db:seed
```

---

## ⚙️ Environment Variables Reference

| Variable | Value | Purpose |
|----------|-------|---------|
| `DATABASE_TYPE` | `local` or `supabase` | Which database to use |
| `DATABASE_URL` | PostgreSQL URL | Connection string |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Supabase endpoint |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key | Public API key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key | Admin operations |
| `JWT_SECRET` | Random 32 bytes | Authentication |

---

## 🚨 Troubleshooting

### Connection Error to Local PostgreSQL

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
```bash
# Check PostgreSQL status
sudo service postgresql status

# Start PostgreSQL
sudo service postgresql start  # Linux
brew services start postgresql@15  # Mac
```

### Database Doesn't Exist

```
database "bubble_g" does not exist
```

**Solution:**
```bash
psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"
```

### Schema Mismatch

If tables don't exist:

```bash
npm run db:generate
psql -U postgres -h localhost -d bubble_g -f drizzle/0001_initial.sql
```

### Can't Connect to Supabase

```
Error: SUPABASE_SERVICE_ROLE_KEY not found
```

**Solution:**
- Verify `.env.local` has all Supabase keys
- Check keys are copied correctly (no extra spaces)
- Regenerate keys in Supabase Dashboard if needed

---

## 📊 Example: Update API Route to Use New Adapter

### Before (Supabase):
```typescript
// app/api/products/route.ts
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('products')
    .select('*');
  
  if (error) throw error;
  return Response.json({ data });
}
```

### After (Universal):
```typescript
// app/api/products/route.ts
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';

export async function GET() {
  try {
    await initializeDatabase();
    const data = await DatabaseAdapter.getAllProducts();
    return Response.json({ data }, { status: 200 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

---

## 🎯 Best Practices

1. **Development**: Use `DATABASE_TYPE=local`
   - Faster iterations
   - No internet required
   - Easy to reset
   - Free (no quotas)

2. **Staging**: Use `DATABASE_TYPE=supabase`
   - Test production setup
   - Verify performance
   - Test disaster recovery

3. **Production**: Use `DATABASE_TYPE=supabase`
   - Managed service
   - Automatic backups
   - High availability
   - Monitoring & alerts

4. **Testing**: Use `DATABASE_TYPE=local`
   - Reset for each test
   - Isolated environment
   - No data pollution

---

## 📚 Learn More

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Supabase Docs](https://supabase.com/docs)

---

## ✅ Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `bubble_g` created
- [ ] `.env.local` configured with `DATABASE_TYPE=local`
- [ ] Dependencies installed: `npm install`
- [ ] Database seeded: `npm run db:seed`
- [ ] Dev server running: `npm run dev`
- [ ] Can access [http://localhost:3000](http://localhost:3000)
- [ ] Admin can login and add products
- [ ] Products display on home page

---

**You're all set!** 🎉 Switch between local PostgreSQL and Supabase anytime by changing `DATABASE_TYPE`.
