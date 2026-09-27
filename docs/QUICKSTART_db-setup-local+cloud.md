# ⚡ Quick Start Guide - Dual Database Setup

## 🎯 Choose Your Path

### Path 1: Local PostgreSQL (Fastest for Development) ⚡

**Best for:** Learning, development, testing locally without internet

```bash
# 1. Install PostgreSQL (if not already installed)
# Mac: brew install postgresql@15
# Linux: sudo apt-get install postgresql
# Windows: Download from postgresql.org

# 2. Create database
psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"

# 3. Install dependencies
npm install

# 4. Configure environment
# Edit .env.local and ensure:
DATABASE_TYPE=local
DATABASE_URL=postgresql://postgres:1234@localhost:5432/bubble_g

# 5. Generate migrations and seed data
npm run db:generate
npm run db:seed

# 6. Start development server
npm run dev

# Visit http://localhost:3000
```

**Time to setup:** ~5-10 minutes  
**Resources needed:** Your computer's disk  
**Cost:** Free

---

### Path 2: Supabase (Cloud Database) ☁️

**Best for:** Production, team collaboration, managed service

```bash
# 1. Create account at https://supabase.com

# 2. Create new project in Supabase

# 3. Get your connection string from Supabase dashboard
# Project Settings → Database → Connection String

# 4. Update .env.local:
DATABASE_TYPE=supabase
DATABASE_URL=postgresql://[user]:[password]@[host]:5432/postgres

# 5. Install dependencies
npm install

# 6. Generate migrations
npm run db:generate

# 7. Create tables (run SQL in Supabase SQL editor)
# Copy all SQL from drizzle/ folder

# 8. Start dev server
npm run dev
```

**Time to setup:** ~10-15 minutes  
**Resources needed:** Internet connection, Supabase account  
**Cost:** Free tier available (4 GB database)

---

## 📋 Verification Checklist

### For Local PostgreSQL:

- [ ] PostgreSQL installed: `psql --version`
- [ ] Database created: `psql -U postgres -l | grep bubble_g`
- [ ] Dependencies installed: `npm install`
- [ ] `.env.local` configured with `DATABASE_TYPE=local`
- [ ] Dev server running: `npm run dev`
- [ ] Can visit http://localhost:3000

### For Supabase:

- [ ] Supabase account created
- [ ] Project created in Supabase
- [ ] Connection string copied
- [ ] `.env.local` configured with `DATABASE_TYPE=supabase`
- [ ] Migrations run in SQL editor
- [ ] Dependencies installed: `npm install`
- [ ] Dev server running: `npm run dev`

---

## 🚀 First Steps (After Setup)

### 1. Admin Login

1. Go to http://localhost:3000/auth/admin-login
2. Create admin account
3. Add a new category
4. Add a new product to that category
5. See products on home page ✨

### 2. Customer Experience

1. Go to http://localhost:3000 (home page)
2. See featured products
3. Browse /customer/products
4. View individual product details
5. Place an order

---

## 🔄 Switching Databases

### Switch from Local to Supabase:

```env
# In .env.local, change:
DATABASE_TYPE=local
# to:
DATABASE_TYPE=supabase
```

Then restart: `npm run dev`

### Switch from Supabase to Local:

```env
# In .env.local, change:
DATABASE_TYPE=supabase
# to:
DATABASE_TYPE=local
```

Then restart: `npm run dev`

**Note:** Each database has separate data. Data added in one database won't appear in the other.

---

## 💾 Useful Commands

```bash
# View database in browser UI
npm run db:studio

# Generate migrations
npm run db:generate

# Seed sample data
npm run db:seed

# Reset local database
psql -U postgres -h localhost -c "DROP DATABASE bubble_g;"
psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"
npm run db:seed
```

---

## ❓ Troubleshooting

### "Can't connect to PostgreSQL"

```bash
# Check if PostgreSQL is running
sudo service postgresql status

# Start PostgreSQL
sudo service postgresql start  # Linux
brew services start postgresql@15  # Mac
```

### "database bubble_g does not exist"

```bash
psql -U postgres -h localhost -c "CREATE DATABASE bubble_g;"
```

### "Module not found: DatabaseAdapter"

```bash
npm install
npm run db:generate
```

### "Can't connect to Supabase"

1. Check `.env.local` has correct DATABASE_URL
2. Verify all credentials are copied exactly (no extra spaces)
3. Ensure SQL migrations ran in Supabase console

---

## 📚 Learn More

- [Full Setup Guide](./DATABASE_SETUP.md)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

---

## ✨ Feature Highlights

✅ **Admin System**: Add categories and products  
✅ **Product Catalog**: Browse products by category  
✅ **Shopping Cart**: Place orders (locally integrated)  
✅ **Dual Database**: Switch between local and cloud anytime  
✅ **Type-Safe**: Full TypeScript support with Drizzle ORM  
✅ **i18n Ready**: English and Hindi translations

---

**Ready?** Pick your path above and get started! 🚀

Got stuck? Check the [full setup guide](./DATABASE_SETUP.md) or troubleshooting section.
