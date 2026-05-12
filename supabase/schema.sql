-- Bubble-G Supabase schema
-- Run this in Supabase SQL Editor before using signup, products, or orders.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  image_url text,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price integer not null check (price >= 0),
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  stock_quantity integer default 0,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  total_price integer not null check (total_price >= 0),
  customer_name text not null,
  phone_number text not null,
  address text not null,
  city text,
  state text,
  pincode text,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'shipped', 'delivered')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create index if not exists users_email_idx on public.users (email);
create index if not exists categories_created_at_idx on public.categories (created_at desc);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_created_at_idx on public.products (created_at desc);
create index if not exists orders_customer_created_at_idx on public.orders (customer_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status);

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- The Next.js API uses SUPABASE_SERVICE_ROLE_KEY for table access, so it
-- bypasses RLS safely on the server. These policies keep direct anon access off.
drop policy if exists "No direct anon user access" on public.users;
create policy "No direct anon user access"
on public.users
for all
using (false)
with check (false);

drop policy if exists "No direct anon category access" on public.categories;
create policy "No direct anon category access"
on public.categories
for all
using (false)
with check (false);

drop policy if exists "No direct anon product access" on public.products;
create policy "No direct anon product access"
on public.products
for all
using (false)
with check (false);

drop policy if exists "No direct anon order access" on public.orders;
create policy "No direct anon order access"
on public.orders
for all
using (false)
with check (false);

-- First admin helper:
-- 1. Create an auth user from Supabase Dashboard -> Authentication -> Users.
-- 2. Replace the email below and run this block.
--
-- insert into public.users (id, email, role)
-- select id, email, 'admin'
-- from auth.users
-- where email = 'your_admin_email@example.com'
-- on conflict (id)
-- do update set role = 'admin', email = excluded.email;

-- To make kunalsharma7678@gmail.com an admin, run:
-- insert into public.users (id, email, role)
-- select id, email, 'admin'
-- from auth.users
-- where email = 'kunalsharma7678@gmail.com'
-- on conflict (id)
-- do update set role = 'admin', email = excluded.email;
