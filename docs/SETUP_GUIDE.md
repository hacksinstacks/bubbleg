# 🛍️ My Shop - Complete Setup Guide

Your Next.js e-commerce application is ready! Follow this guide to get everything running.

## 📋 Completed Components

✅ **Frontend** - Next.js 16 with React 19, Tailwind CSS  
✅ **Backend** - RESTful API routes with JWT authentication  
✅ **Database** - Supabase integration ready  
✅ **Internationalization** - English & Hindi translations  
✅ **UI Components** - Fully styled with Tailwind  
✅ **Authentication** - Customer & Admin login/signup  
✅ **Product Management** - Admin can add/edit/delete products  
✅ **Order Management** - Customers can place orders, admin can view/update status  
✅ **Image Upload** - Product images via Cloudinary  

---

## 🚀 Quick Start (5 Steps)

### Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Copy your **Project URL**, **Anon Key**, and **Service Role Key** from Project Settings → API
4. Update `.env.local` with these values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```
   Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. Never rename it with `NEXT_PUBLIC_`.

c
```

This creates `public.users`, `public.products`, and `public.orders`, plus indexes, constraints, updated timestamps, and RLS policies. The signup error `could not find the table 'public.users' in the schema cache` means this schema has not been run yet, or Supabase has not refreshed its API schema cache.

### Step 3: Set Up Cloudinary (for Image Uploads)

1. Go to [cloudinary.com](https://cloudinary.com) and create a free account
2. Go to Dashboard and copy:
   - **Cloud Name**
   - **API Key**
3. Generate an **API Secret** if needed
4. Update `.env.local`:
   ```
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

### Step 4: Generate JWT Secret

Run this command in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and add to `.env.local`:
```
JWT_SECRET=your_generated_secret
```

### Step 5: Create Admin User

1. Go to Supabase → Authentication → Users
2. Click "Create users manually"
3. Add your admin email
4. Go to Supabase → SQL Editor and run:
```sql
insert into public.users (id, email, role)
select id, email, 'admin'
from auth.users
where email = 'your_admin_email@example.com'
on conflict (id)
do update set role = 'admin', email = excluded.email;
```

---

## 🏃 Run Development Server

```bash
cd next-app
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Access Your App

### Customer Flow
1. **Home Page**: [http://localhost:3000](http://localhost:3000)
2. **Register**: [http://localhost:3000/auth/register](http://localhost:3000/auth/register)
3. **Login**: [http://localhost:3000/auth/login](http://localhost:3000/auth/login)
4. **Browse Products**: [http://localhost:3000/customer/products](http://localhost:3000/customer/products)
5. **View Orders**: [http://localhost:3000/customer/orders](http://localhost:3000/customer/orders)

### Admin Flow
1. **Admin Login**: [http://localhost:3000/auth/admin-login](http://localhost:3000/auth/admin-login)
2. **Dashboard**: [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
3. **Manage Products**: [http://localhost:3000/admin/products](http://localhost:3000/admin/products)
4. **View Orders**: [http://localhost:3000/admin/orders](http://localhost:3000/admin/orders)

---

## 📱 Features

### Customer Features
- ✅ Browse all products with images
- ✅ View product details
- ✅ Place orders with delivery address
- ✅ View order history
- ✅ Language switching (EN/HI)
- ✅ No payment required (pay on delivery)

### Admin Features
- ✅ Add new products with images
- ✅ Edit/delete products
- ✅ Upload product images to Cloudinary
- ✅ View all customer orders
- ✅ Update order status (Pending → Confirmed → Shipped → Delivered)
- ✅ View order details and delivery address

---

## 🔐 Authentication

- **JWT based authentication** with HTTP-only cookies
- **Two separate login flows**: customer & admin
- **Role-based access control** for protected routes
- **7-day token expiry**

---

## 🌍 Internationalization (i18n)

The app supports **English (EN)** and **Hindi (HI)**.

- Click the 🌐 button in header to switch languages
- Translation files: `/public/locales/en/common.json` and `/public/locales/hi/common.json`
- To add more strings, edit the translation files and the app will automatically update

---

## 📦 API Endpoints

### Authentication
- `POST /api/auth/signup` - Customer registration
- `POST /api/auth/login` - Customer login
- `POST /api/auth/admin-login` - Admin login
- `POST /api/auth/logout` - Logout

### Products
- `GET /api/products` - Get all products
- `GET /api/products/[id]` - Get single product
- `POST /api/products` - Add product (admin only)
- `PUT /api/products/[id]` - Update product (admin only)
- `DELETE /api/products/[id]` - Delete product (admin only)

### Orders
- `GET /api/orders` - Get customer orders
- `POST /api/orders` - Create order
- `GET /api/orders/admin` - Get all orders (admin only)
- `PUT /api/orders/admin` - Update order status (admin only)

### Upload
- `POST /api/upload` - Upload image to Cloudinary (admin only)

---

## 💡 QR Code Setup

Since you only need ONE QR code:

1. Deploy your app to a domain (e.g., `https://myshop.com`)
2. Generate a QR code pointing to: `https://myshop.com`
3. When customers scan the QR, they'll land on your shop homepage
4. From there, they can browse products and place orders

**Online QR Code Generators:**
- [qr-code-generator.com](https://qr-code-generator.com)
- [goqr.me](https://goqr.me)
- [qrco.de](https://qrco.de)

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your GitHub repository
4. Add environment variables in Vercel dashboard
5. Deploy!

### Environment Variables for Production
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
JWT_SECRET
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## 🐛 Troubleshooting

### "Cannot find module" errors
```bash
pnpm install
pnpm dev
```

### Supabase connection issues
- Check if `.env.local` has correct Supabase URL and keys
- Make sure RLS policies allow public access (update them if needed)

### Images not uploading
- Verify Cloudinary credentials in `.env.local`
- Check Cloudinary folder path matches your settings

### JWT token not working
- Clear browser cookies
- Generate a new JWT secret and restart the dev server

### i18n not switching languages
- Check browser localStorage for "language" key
- Try clearing browser cache
- Verify translation JSON files exist in `/public/locales/`

---

## 📝 File Structure

```
next-app/
├── app/
│   ├── api/
│   │   ├── auth/ (login, signup, logout endpoints)
│   │   ├── products/ (product CRUD endpoints)
│   │   ├── orders/ (order endpoints)
│   │   └── upload/ (image upload endpoint)
│   ├── admin/ (admin dashboard pages)
│   ├── customer/ (customer pages)
│   ├── auth/ (login/register pages)
│   └── page.tsx (home page)
├── components/ (reusable UI components)
├── lib/ (utilities: auth, JWT, Supabase client)
├── public/locales/ (EN/HI translations)
└── .env.local (environment variables)
```

---

## 🎯 Next Steps

1. ✅ Complete the setup above
2. ✅ Test the app locally
3. ✅ Create a few test products
4. ✅ Place a test order
5. ✅ Generate your QR code
6. ✅ Deploy to Vercel
7. ✅ Share QR code with customers!

---

## 💬 Support

For Next.js docs: [nextjs.org](https://nextjs.org)  
For Supabase docs: [supabase.com/docs](https://supabase.com/docs)  
For Tailwind docs: [tailwindcss.com](https://tailwindcss.com)  

---

**Happy selling! 🎉**
