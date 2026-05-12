# Bubble-G Project TLDR

## What This App Is

Bubble-G is a Next.js 16 App Router web app for a local retail shop. Customers can browse products such as atta, chawal, dal, masale and packing items, place pay-on-delivery orders, and view order history. Admin users can add products, upload product images, view orders, and update delivery status.

## Current Stack

- Next.js 16.2.2, React 19, TypeScript, Tailwind CSS 4
- Supabase Auth for email/password users
- Supabase Postgres for `public.users`, `public.products`, `public.orders`
- Custom app JWT cookies for app sessions: `auth_token` and `admin_token`
- Cloudinary for product image upload
- English/Hindi i18n through `i18next`

## Immediate Signup Error

The error `could not find the table 'public.users' in the schema cache` means Supabase cannot see the table the signup API inserts into.

The signup route does this:

1. Creates a Supabase Auth user with `supabase.auth.signUp`.
2. Inserts/upserts a matching profile row into `public.users`.
3. Creates the app JWT cookie.

So `public.users` must exist before signup works. Run [supabase/schema.sql](../supabase/schema.sql) in the Supabase SQL Editor.

After creating a table in Supabase, if the same error persists, wait a few seconds or reload the Supabase API schema cache from Project Settings/API. Most of the time running the schema file fixes it.

## Required Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
JWT_SECRET=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Important: `SUPABASE_SERVICE_ROLE_KEY` must never be exposed with `NEXT_PUBLIC_`. It is used only by server route handlers for table reads/writes.

## Database Tables

`public.users`

- One row per Supabase Auth user
- `id` references `auth.users(id)`
- `role` is either `customer` or `admin`
- Needed by signup, login role lookup, admin login, products `created_by`, and orders `customer_id`

`public.products`

- Products shown in the customer catalog
- Used by customer product listing/detail pages and admin CRUD
- `created_by` references `public.users(id)`

`public.orders`

- Customer orders
- `customer_id` references `public.users(id)`
- `product_id` references `public.products(id)`
- `status` is one of `pending`, `confirmed`, `shipped`, `delivered`

## Database Query Review

Auth routes:

- `POST /api/auth/signup`: Supabase Auth signup, then upserts `public.users`.
- `POST /api/auth/login`: Supabase Auth login, then reads `public.users` for role.
- `POST /api/auth/admin-login`: Supabase Auth login, then requires `public.users.role = 'admin'`.
- `GET /api/auth/me`: Reads the app JWT cookie and returns the session user.

Product routes:

- `GET /api/products`: reads all products ordered by newest first.
- `GET /api/products/[id]`: reads one product by id.
- `POST /api/products`: admin-only insert.
- `PUT /api/products/[id]`: admin-only update.
- `DELETE /api/products/[id]`: admin-only delete.

Order routes:

- `GET /api/orders`: customer-only list filtered by JWT `userId`.
- `POST /api/orders`: customer-only order create, calculates `total_price` from current product price.
- `GET /api/orders/admin`: admin-only list with joined product name/price.
- `PUT /api/orders/admin`: admin-only status update with allowed status validation.

Upload route:

- `POST /api/upload`: admin-only Cloudinary upload.

## Important Design Choice

The app uses custom JWT cookies, not Supabase browser sessions. Because of that, Supabase Row Level Security cannot use `auth.uid()` for these API calls. The safer architecture is:

- Supabase Auth anon key for signup/login.
- Supabase service role key for server-only table reads/writes.
- App route handlers enforce customer/admin access before touching data.
- RLS stays enabled to block direct anon table access.

That is now reflected in `lib/supabase.ts`.

## First Admin Setup

1. Run [supabase/schema.sql](../supabase/schema.sql).
2. Create your admin user in Supabase Dashboard -> Authentication -> Users.
3. Run this SQL with your real email:

```sql
insert into public.users (id, email, role)
select id, email, 'admin'
from auth.users
where email = 'your_admin_email@example.com'
on conflict (id)
do update set role = 'admin', email = excluded.email;
```

4. Sign in at `/auth/admin-login`.

## Future Steps

- Add categories and units to products: kg, packet, box, piece.
- Add stock quantity and reorder level to `products`.
- Add order item snapshots so old orders keep historical product names/prices.
- Add customer profile fields so checkout can prefill phone/address.
- Add admin search/filter for products and orders.
- Add CSV export for stock and sales reports.
- Add rate limiting to auth/order endpoints.
- Add Supabase migrations instead of manually running SQL from docs.
- Add seed data for common Bubble-G retail categories.
- Add tests for auth, product CRUD, and order creation.
