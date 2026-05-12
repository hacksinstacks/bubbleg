# 🗄️ Dual Database Architecture - Complete Overview

## Executive Summary

Your application now supports **two database configurations** seamlessly:

- **Local PostgreSQL**: Direct installation for development (fastest, free, no internet required)
- **Supabase**: Cloud-hosted PostgreSQL for production (managed, scalable, backed up)

**Switch between them** by changing one environment variable. Same code works for both. Data stays isolated per database.

---

## Architecture Diagram

```
┌─────────────────────────────────┐
│  Your Application (Next.js)     │
│  - API Routes                   │
│  - Components                   │
│  - Pages                        │
└────────────┬────────────────────┘
             │
             ↓
   ┌─────────────────────┐
   │ DatabaseAdapter     │
   │ (Unified Interface) │
   │ lib/db/adapter.ts   │
   └────────┬────────────┘
            │
    ┌───────┴────────┐
    ↓                ↓
┌─────────────┐  ┌───────────────┐
│ Local PG    │  │ Supabase      │
│ postgresql: │  │ postgresql:   │
│ localhost   │  │ ...amazonaws  │
│ :5432       │  │ :5432         │
└─────────────┘  └───────────────┘
    (Dev)           (Prod)
```

---

## File Structure

```
lib/db/
├── index.ts           # Database initialization & connection
├── schema.ts          # Drizzle ORM schema definitions
└── adapter.ts         # Unified CRUD operations

lib/db-bridge.ts       # Environment-aware exports

app/api/
├── products/
│   ├── route.ts       # Uses DatabaseAdapter
│   └── [id]/route.ts  # Uses DatabaseAdapter
├── categories/
│   ├── route.ts       # Uses DatabaseAdapter
│   └── [id]/route.ts  # Uses DatabaseAdapter
└── orders/
    ├── route.ts       # Uses DatabaseAdapter
    └── admin/route.ts # Uses DatabaseAdapter

scripts/
├── seed.ts            # Populate sample data
└── setup-local-db.ts  # Local PostgreSQL setup helper

Documentation:
├── DATABASE_SETUP.md  # Comprehensive setup guide
├── QUICKSTART.md      # Quick start paths
└── DUAL_DB_ARCH.md   # This file
```

---

## Database Configuration

### Environment Variables

```env
# Choose which database to use
DATABASE_TYPE=local  # or 'supabase'

# PostgreSQL connection string
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bubble_g

# Supabase credentials (only needed if DATABASE_TYPE=supabase)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### Dynamic Configuration

The system automatically detects which database to use:

```typescript
// In lib/db/index.ts
function getDatabaseConfig() {
  const type = process.env.DATABASE_TYPE || 'supabase';
  const url = process.env.DATABASE_URL || 'postgresql://...';
  
  return { type, url };
}
```

---

## Database Schema

All tables use UUID primary keys and timestamps:

### Users
```sql
id (UUID)
email (UNIQUE)
password_hash
role (customer|admin)
created_at
updated_at
```

### Categories
```sql
id (UUID)
name (UNIQUE)
description
image_url
created_by (FK → users.id)
created_at
updated_at
```

### Products
```sql
id (UUID)
name
description
price (DECIMAL)
category_id (FK → categories.id)
image_url
stock_quantity
created_by (FK → users.id)
created_at
updated_at
```

### Orders
```sql
id (UUID)
customer_id (FK → users.id)
product_id (FK → products.id)
quantity
total_price
customer_name
phone
address
city
state
pincode
status (pending|confirmed|shipped|delivered)
created_at
updated_at
```

---

## DatabaseAdapter API

### Usage Pattern

```typescript
// In any API route
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';

export async function GET() {
  // Initialize database (automatically detects local vs supabase)
  await initializeDatabase();
  
  // Use the adapter - works with both databases
  const products = await DatabaseAdapter.getAllProducts();
  
  return Response.json({ data: products });
}
```

### Available Methods

**Users:**
- `getUserById(id)`
- `getUserByEmail(email)`
- `createUser(data)`
- `updateUser(id, data)`

**Categories:**
- `getAllCategories()`
- `getCategoryById(id)`
- `createCategory(data)`
- `updateCategory(id, data)`
- `deleteCategory(id)`

**Products:**
- `getAllProducts()`
- `getProductById(id)`
- `getProductsByCategory(categoryId)`
- `searchProducts(query)`
- `createProduct(data)`
- `updateProduct(id, data)`
- `deleteProduct(id)`

**Orders:**
- `getAllOrders()`
- `getOrderById(id)`
- `getUserOrders(customerId)`
- `getOrdersByStatus(status)`
- `createOrder(data)`
- `updateOrder(id, data)`
- `deleteOrder(id)`

**Analytics:**
- `getAnalytics()` → Returns stats (products count, orders count, revenue, etc.)

---

## Setup Paths

### 🏃 Quick Setup (Local PostgreSQL)

1. **Install PostgreSQL**
   ```bash
   # Mac
   brew install postgresql@15
   
   # Linux
   sudo apt-get install postgresql postgresql-contrib
   ```

2. **Create Database**
   ```bash
   psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"
   ```

3. **Configure**
   ```env
   DATABASE_TYPE=local
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bubble_g
   ```

4. **Setup**
   ```bash
   npm install
   npm run db:seed
   npm run dev
   ```

### ☁️ Supabase Setup

1. **Create Account** at [supabase.com](https://supabase.com)

2. **Get Connection String**
   - Dashboard → Settings → Database → Connection String

3. **Configure**
   ```env
   DATABASE_TYPE=supabase
   DATABASE_URL=postgresql://...
   ```

4. **Setup**
   ```bash
   npm install
   npm run db:generate
   # Run migrations in Supabase SQL editor
   npm run dev
   ```

---

## Switching Databases

### At Development Time

Simply change `.env.local`:

```env
# Before (using local)
DATABASE_TYPE=local
DATABASE_URL=postgresql://localhost:5432/bubble_g

# After (using supabase)
DATABASE_TYPE=supabase
DATABASE_URL=postgresql://[user]:[pass]@[host]:5432/postgres
```

Restart: `npm run dev`

### Important Notes

- ⚠️ **Data is NOT synced** between databases
- Each database maintains its own data
- In production, use `DATABASE_TYPE=supabase`
- For development, use `DATABASE_TYPE=local`
- You can test both by temporarily switching

### Workflow Example

```
Local Development:
✅ DATABASE_TYPE=local
✅ Make changes, test with local data

Pre-Production Test:
✅ Change to DATABASE_TYPE=supabase
✅ Test with cloud database
✅ Verify deployment will work

Back to Development:
✅ Change to DATABASE_TYPE=local
✅ Continue coding

Production Deploy:
✅ Ensure DATABASE_TYPE=supabase in production
✅ Use production Supabase project
✅ Enable backups and monitoring
```

---

## API Route Migration Example

### Before (Direct Supabase)
```typescript
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('products')
    .select('*');
  
  if (error) throw error;
  return Response.json({ data });
}
```

### After (Universal Adapter)
```typescript
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';

export async function GET() {
  await initializeDatabase();
  const data = await DatabaseAdapter.getAllProducts();
  return Response.json({ data });
}
```

**Benefits:**
- ✅ Works with both local and supabase
- ✅ Type-safe with TypeScript
- ✅ Error handling built-in
- ✅ Relations automatically loaded
- ✅ Consistent interface

---

## Production Checklist

- [ ] `DATABASE_TYPE=supabase` in production environment
- [ ] Use Supabase production project URL in `DATABASE_URL`
- [ ] Generate strong JWT_SECRET
- [ ] Enable Supabase backups
- [ ] Configure Supabase RLS policies if needed
- [ ] Test all API routes with cloud database
- [ ] Monitor Supabase performance dashboard
- [ ] Setup monitoring/alerts for database
- [ ] Document backup and disaster recovery procedures

---

## Development Best Practices

1. **Use Local PostgreSQL**
   - Faster iteration
   - No internet dependency
   - Easy reset for testing
   - Free (no quotas)

2. **Regular Testing with Supabase**
   - Monthly: Switch to Supabase
   - Verify production setup works
   - Test connection strings
   - Check migration compatibility

3. **Data Migration**
   - Export local data: `npm run db:studio`
   - Import to Supabase via SQL
   - Verify data consistency

4. **Schema Changes**
   - Make changes locally first
   - Test thoroughly
   - Apply to Supabase after testing
   - Document migration steps

---

## Troubleshooting

### Connection Errors

**Local PostgreSQL:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432

Solution: Start PostgreSQL
sudo service postgresql start  # Linux
brew services start postgresql@15  # Mac
```

**Supabase:**
```
Error: Invalid connection string

Solution: Verify DATABASE_URL in .env.local
- Copy exact connection string from Supabase
- Check for typos (especially password)
- Ensure DATABASE_TYPE=supabase
```

### Schema Mismatches

```
Error: column "X" does not exist

Solution:
1. Check schema.ts matches your database
2. Run migrations: npm run db:generate
3. For local: psql -d bubble_g -f drizzle/...sql
4. For supabase: Run in SQL editor
```

### Type Errors

```typescript
// Wrong (old way)
const { data, error } = await supabase.from('products').select();

// Right (new way)
const data = await DatabaseAdapter.getAllProducts();
```

---

## Performance Tips

### Local PostgreSQL
- Runs on your computer
- Fastest query response (sub-millisecond)
- No network latency
- Limited by your RAM

### Supabase
- Network latency (5-50ms typical)
- Managed backups (daily)
- Automatic scaling
- DDoS protection

### Optimization
- Use indexes on frequently searched columns
- Connection pooling (built-in)
- Cache products in React (useState/SWR)
- Pagination for large datasets

---

## Monitoring & Maintenance

### Local PostgreSQL
```bash
# Check database size
psql -U postgres -d bubble_g -c "SELECT pg_size_pretty(pg_database_size(current_database()));"

# Backup
pg_dump -U postgres -h localhost bubble_g > backup.sql

# Restore
psql -U postgres -h localhost bubble_g < backup.sql
```

### Supabase
- Dashboard → Database → Monitoring
- Automatic daily backups
- Point-in-time recovery
- Performance insights

---

## Summary

You have a **production-ready dual database setup** that:

✅ Supports local development with PostgreSQL  
✅ Scales to cloud with Supabase  
✅ Uses identical code for both  
✅ Switches seamlessly via one environment variable  
✅ Maintains data isolation per environment  
✅ Provides type-safe database operations  
✅ Includes comprehensive admin system  
✅ Ready for team collaboration  

**Get started:** See [QUICKSTART.md](./QUICKSTART.md) for immediate setup steps.

**Need help?** See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed information.
