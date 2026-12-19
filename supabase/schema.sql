-- CHHALA schema. Apply in Supabase SQL editor. Never expose service_role keys.
create extension if not exists pgcrypto;
create table if not exists public.products (
 id text primary key, name text not null, category text not null, price numeric,
 description text, active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.product_images (
 id uuid primary key default gen_random_uuid(), product_id text not null references public.products(id) on delete cascade,
 image_url text not null, position integer not null default 0
);
create table if not exists public.reviews (
 id uuid primary key default gen_random_uuid(), display_name text not null, rating integer not null check(rating between 1 and 5),
 body text not null, status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table if not exists public.admins (
 user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now()
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.admins where user_id=auth.uid()); $$;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.reviews enable row level security;
alter table public.admins enable row level security;
drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products for select using(active or public.is_admin());
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public read product images" on public.product_images;
create policy "public read product images" on public.product_images for select using(true);
drop policy if exists "admin manage product images" on public.product_images;
create policy "admin manage product images" on public.product_images for all using(public.is_admin()) with check(public.is_admin());
drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews for select using(status='approved' or public.is_admin());
drop policy if exists "public submit pending reviews" on public.reviews;
create policy "public submit pending reviews" on public.reviews for insert with check(status='pending');
drop policy if exists "admin moderate reviews" on public.reviews;
create policy "admin moderate reviews" on public.reviews for update using(public.is_admin()) with check(public.is_admin());
drop policy if exists "admin read admins" on public.admins;
create policy "admin read admins" on public.admins for select using(user_id=auth.uid() or public.is_admin());
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict(id) do nothing;
drop policy if exists "public view product images bucket" on storage.objects;
create policy "public view product images bucket" on storage.objects for select using(bucket_id='product-images');
drop policy if exists "admins manage product images bucket" on storage.objects;
create policy "admins manage product images bucket" on storage.objects for all using(bucket_id='product-images' and public.is_admin()) with check(bucket_id='product-images' and public.is_admin());
