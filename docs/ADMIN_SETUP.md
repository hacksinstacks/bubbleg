# Admin Setup Guide

## 🚀 Quick Start

Your admin system is now fully set up! Follow these steps to activate the admin user.

---

## Step 1: Create Auth User in Supabase

1. Go to your Supabase Dashboard → **Authentication** → **Users**
2. Click **"Create user manually"**
3. Enter email: `kunalsharma7678@gmail.com`
4. Enter password: `$Mummy@1210$`
5. Click **"Create user"**

---

## Step 2: Make User an Admin

1. Go to your Supabase Dashboard → **SQL Editor**
2. Copy and run this SQL command:

```sql
INSERT INTO public.users (id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'kunalsharma7678@gmail.com'
ON CONFLICT (id)
DO UPDATE SET role = 'admin', email = excluded.email;
```

✅ **Done!** The user is now an admin.

---

## Step 3: Update Database Schema

If you haven't already, run the complete schema:

1. Go to **SQL Editor** in Supabase
2. Open the file: `supabase/schema.sql` from your project
3. Copy all content and paste it into SQL Editor
4. Click **Run**

**This creates:**
- ✅ `users` table with roles
- ✅ `categories` table (NEW!)
- ✅ `products` table with category support
- ✅ `orders` table

---

## Step 4: Test Admin Login

1. Go to [http://localhost:3000/auth/admin-login](http://localhost:3000/auth/admin-login)
2. Enter:
   - Email: `kunalsharma7678@gmail.com`
   - Password: `$Mummy@1210$`
3. Click **Login**

---

## 📁 Admin Features Available

### 1. **Dashboard** 
- Overview of total products, orders, and revenue
- Quick stats

### 2. **Categories Management** ⭐ NEW!
- **URL:** [http://localhost:3000/admin/categories](http://localhost:3000/admin/categories)
- Add new categories
- Edit category details
- Delete categories
- Add category images

### 3. **Products Management** 
- **URL:** [http://localhost:3000/admin/products](http://localhost:3000/admin/products)
- Add products with:
  - Name, description, price
  - **Category assignment** ⭐ NEW!
  - Stock quantity tracking
  - Product image
- Edit product details
- Delete products
- View all products in a table

### 4. **Orders Management**
- View all customer orders
- Update order status (pending → confirmed → shipped → delivered)
- Track customer information

### 5. **Admin Dashboard**
- View all analytics
- See total products, orders, pending orders, and revenue

---

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Admin role verification on all protected routes
- ✅ Session cookies (httpOnly, secure)
- ✅ Supabase RLS (Row Level Security) policies
- ✅ Service role authentication for database operations

---

## API Endpoints (For Reference)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/[id]` - Update category (admin only)
- `DELETE /api/categories/[id]` - Delete category (admin only)

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/[id]` - Update product (admin only)
- `DELETE /api/products/[id]` - Delete product (admin only)

### Orders
- `GET /api/orders` - Get customer's orders
- `GET /api/orders/admin` - Get all orders (admin only)
- `PUT /api/orders/[id]` - Update order status (admin only)

---

## 🎯 Workflow for Adding Products

1. **Login as Admin** → [Admin Login](http://localhost:3000/auth/admin-login)
2. **Create Categories** → [Categories](http://localhost:3000/admin/categories)
   - Example: "Groceries", "Spices", "Household"
3. **Add Products** → [Products](http://localhost:3000/admin/products)
   - Select category for each product
   - Add name, price, description
   - Upload image via Cloudinary
   - Set stock quantity

4. **Verify on Customer App**
   - Customer sees products by category
   - Products display on [http://localhost:3000/customer/products](http://localhost:3000/customer/products)

---

## 🆘 Troubleshooting

### Admin Login Not Working
- Verify user exists in Supabase Authentication
- Check that role is set to 'admin' in `public.users` table
- Ensure cookies are enabled
- Check `.env.local` has JWT_SECRET and SUPABASE_SERVICE_ROLE_KEY

### Can't See Categories Dropdown
- Go to `/admin/categories` and create at least one category first
- Refresh the product form

### Products Not Showing on Customer App
- Check products are created with status `active` (if applicable)
- Verify category_id is set correctly
- Clear browser cache and refresh

---

## 📝 Admin Credentials

- **Email:** kunalsharma7678@gmail.com
- **Password:** $Mummy@1210$

**Keep these safe!** Consider updating the password after first login.

---

## ✅ All Features Ready

Your admin system now has:
- ✅ 2 roles: User & Admin
- ✅ Category management
- ✅ Product management with categories
- ✅ Order tracking
- ✅ Stock quantity tracking
- ✅ Admin dashboard with analytics
- ✅ Secure authentication & authorization

**Happy admin work!** 🎉
