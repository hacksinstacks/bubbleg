# 📦 Product Management - Complete Testing Guide

## ✅ Build Status

Your app is now **fully built** and ready to test! ✓

---

## 🚀 Quick Start - Test Product Addition

### **Step 1: Start the App**
```bash
cd /home/kunal/Desktop/2026/agency/next-app
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000)

### **Step 2: Login as Admin**
1. Go to [http://localhost:3000/auth/admin-login](http://localhost:3000/auth/admin-login)
2. Email: `kunalsharma7678@gmail.com`
3. Password: `$Mummy@1210$`
4. Click **Login**

### **Step 3: Create a Category (First Time Only)**
1. Go to [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
2. Click **📁 Categories** button
3. Click **+ Add Category**
4. Enter:
   - Category Name: `Groceries`
   - Description: `Fresh grocery items`
   - Image URL: (optional, leave blank for now)
5. Click **Add Category**

### **Step 4: Add a Product**
1. Go to [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
2. Click **+ Add Product** button
3. Fill in the form:
   - **Product Name**: `Organic Wheat` (required)
   - **Category**: Select `Groceries`
   - **Description**: `High quality wheat flour`
   - **Price**: `250` (required)
   - **Stock Quantity**: `100`
   - **Image URL**: (Leave blank or use Cloudinary link)
4. Click **Add Product**

### **Step 5: Verify Product Appears**
- ✅ Product should appear on [http://localhost:3000/customer/products](http://localhost:3000/customer/products)
- ✅ Product should appear on [http://localhost:3000/](http://localhost:3000/) (home page in Featured Products section)
- ✅ Click product to see details

---

## 🔍 Troubleshooting

### **Issue: Admin Login Fails**
**Solution:**
1. Go to Supabase Dashboard → Authentication → Users
2. Verify user exists: `kunalsharma7678@gmail.com`
3. If not, create manually:
   - Email: `kunalsharma7678@gmail.com`
   - Password: `$Mummy@1210$`
4. Then run this SQL in Supabase SQL Editor:
```sql
INSERT INTO public.users (id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'kunalsharma7678@gmail.com'
ON CONFLICT (id)
DO UPDATE SET role = 'admin', email = excluded.email;
```

### **Issue: Can't See Categories Dropdown**
**Solution:**
1. Create at least one category first: [http://localhost:3000/admin/categories](http://localhost:3000/admin/categories)
2. Refresh product form
3. Dropdown should now show categories

### **Issue: Product Form Doesn't Submit**
**Solution:**
1. Check browser console (F12) for errors
2. Verify:
   - Product Name is filled (required)
   - Price is filled (required)
   - You're logged in as admin
   - JWT_SECRET is set in `.env.local`
3. If still failing, check network tab to see API response

### **Issue: Product Doesn't Appear on Home Page**
**Solution:**
1. Verify product was created: Check [http://localhost:3000/admin/products](http://localhost:3000/admin/products)
2. Verify product has name and price set
3. Refresh home page [http://localhost:3000](http://localhost:3000/)
4. Products show at the bottom in "Featured Products" section
5. Check browser console for fetch errors

### **Issue: Product Not Showing on Customer Products Page**
**Solution:**
1. Check if product exists in database
2. Try refreshing [http://localhost:3000/customer/products](http://localhost:3000/customer/products)
3. Check browser Network tab in DevTools to see if API returns data
4. Verify no errors in console

---

## 📋 Complete Product Addition Workflow

### **Database Setup (One-time)**
```sql
-- Already in schema.sql, run if not done:
INSERT INTO public.users (id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'kunalsharma7678@gmail.com';
```

### **Category → Products → Display Flow**

```
┌─────────────────────────────────────────────┐
│ 1. Create Category                          │
│    /admin/categories → + Add Category       │
└─────────────────┬───────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│ 2. Add Product (Select Category)            │
│    /admin/products/new → Choose Category    │
│    Fill Name, Price, Stock, Image           │
└─────────────────┬───────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│ 3. Product Saved to Database                │
│    POST /api/products → Success             │
└─────────────────┬───────────────────────────┘
                  ↓
┌─────────────────────────────────────────────┐
│ 4. Display on Multiple Locations:           │
│    • /customer/products (Full Catalog)      │
│    • / (Home Page - Top 6)                  │
│    • /admin/products (Admin List)           │
└─────────────────────────────────────────────┘
```

---

## 🧪 Test Scenarios

### **Scenario 1: Add One Product**
- ✅ Create category "Spices"
- ✅ Add product "Turmeric"
- ✅ Verify appears on home page
- ✅ Verify appears on /customer/products
- ✅ Verify appears on /admin/products

### **Scenario 2: Add Multiple Products**
- ✅ Create 3 categories
- ✅ Add 8-10 products across categories
- ✅ Verify home page shows up to 6 products
- ✅ Verify /customer/products shows all

### **Scenario 3: Edit Product**
- ✅ Go to /admin/products
- ✅ Click Edit on a product
- ✅ Change price, name, or stock
- ✅ Verify changes appear immediately

### **Scenario 4: Delete Product**
- ✅ Go to /admin/products
- ✅ Click Delete on a product
- ✅ Confirm deletion
- ✅ Verify product no longer appears

---

## 📱 Admin Pages URLs

| Feature | URL |
|---------|-----|
| **Admin Dashboard** | [/admin/dashboard](http://localhost:3000/admin/dashboard) |
| **Categories** | [/admin/categories](http://localhost:3000/admin/categories) |
| **Add Category** | [/admin/categories/new](http://localhost:3000/admin/categories/new) |
| **Add Product** | [/admin/products/new](http://localhost:3000/admin/products/new) |
| **All Products** | [/admin/products](http://localhost:3000/admin/products) |

---

## 👥 Customer Pages URLs

| Feature | URL |
|---------|-----|
| **Home Page** | [/](http://localhost:3000/) |
| **All Products** | [/customer/products](http://localhost:3000/customer/products) |
| **Product Detail** | [/customer/products/[id]](http://localhost:3000/customer/products) |

---

## 🔐 API Endpoints (For Reference)

### **Products API**
```
GET  /api/products           - Get all products
POST /api/products           - Create product (admin)
PUT  /api/products/[id]      - Update product (admin)
DELETE /api/products/[id]    - Delete product (admin)
```

### **Categories API**
```
GET  /api/categories         - Get all categories
POST /api/categories         - Create category (admin)
PUT  /api/categories/[id]    - Update category (admin)
DELETE /api/categories/[id]  - Delete category (admin)
```

---

## 🐛 Debug Tips

### **Check Admin Token**
Open browser console and run:
```javascript
document.cookie.split(';').find(c => c.includes('admin_token'))
```
Should show your JWT token if logged in.

### **Test API Directly**
```bash
# Get all products
curl http://localhost:3000/api/products

# Get categories
curl http://localhost:3000/api/categories
```

### **Check Database Directly (Supabase)**
1. Go to Supabase Dashboard
2. Click **SQL Editor**
3. Run:
```sql
SELECT * FROM public.products;
SELECT * FROM public.categories;
SELECT * FROM public.users WHERE role = 'admin';
```

---

## ✨ What's Working Now

- ✅ Admin authentication
- ✅ Category management
- ✅ Product management
- ✅ Product display on home page
- ✅ Product display on catalog page
- ✅ Product editing
- ✅ Product deletion
- ✅ Database persistence

---

## 📞 Still Having Issues?

1. **Check if build succeeded**: `npm run build`
2. **Check console errors**: F12 → Console tab
3. **Check network requests**: F12 → Network tab
4. **Verify Supabase credentials**: Check `.env.local`
5. **Check database tables exist**: Visit Supabase dashboard

---

## 🎉 You're All Set!

Your product management system is **ready to use**. Start adding products and watch them display on the home page and customer catalog!

Happy selling! 🛒
