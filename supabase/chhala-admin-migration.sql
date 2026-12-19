-- CHHALA luxury catalogue + admin/order compatibility migration.
-- Additive and non-destructive: does not drop existing tables, policies, orders,
-- product images, or storage objects. Review schema before running.
-- Backend service_role key must remain server-side only.

create extension if not exists pgcrypto;

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  phone_number text not null,
  address text not null,
  city text not null,
  payment_method text not null check (payment_method in ('cod','bank')),
  customer_note text not null default '',
  order_status text not null default 'In process'
    check (order_status in ('In process','Completed','Returned')),
  payment_status text not null default 'In process'
    check (payment_status in ('In process','Verified','Rejected')),
  items jsonb not null check (jsonb_typeof(items)='array'),
  total_amount numeric(12,2) not null check (total_amount>=0),
  screenshot_url text,
  screenshot_path text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(order_status,payment_status);

alter table public.admins enable row level security;
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
revoke all on public.admins from anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('payment-screenshots','payment-screenshots',false,5242880,
       array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

insert into storage.buckets(id,name,public)
values('product-images','product-images',true)
on conflict(id) do update set public=true;

-- CHHALA's original catalogue names, IDs and luxury NPR pricing.
-- Existing order item prices remain unchanged for historical reporting.
insert into public.products (id, name, category, price, description, active) values
  ('h1','Money Comes Back Hoodie','Outerwear',18999,'A statement hoodie from the CHHALA collection.',true),
  ('h2','Stoli Navy Hoodie','Outerwear',17999,'A refined navy hoodie with an understated silhouette.',true),
  ('h3','Good Luck Burgundy Hoodie','Outerwear',17999,'A burgundy graphic hoodie from the CHHALA collection.',true),
  ('h4','Botanical Art Hoodie','Outerwear',18999,'An art-led hoodie featuring botanical artwork.',true),
  ('c1','Premium Collar Sweatshirt','Outerwear',14999,'A premium sweatshirt with a contrasting collar.',true),
  ('s1','Baggy Sweatpants','Bottoms',12999,'Relaxed-fit sweatpants from the CHHALA collection.',true),
  ('t1','Move On Tee','Tops',7999,'An oversized tee with a typographic back print.',true),
  ('t2','Matcha Tee','Tops',7999,'A graphic tee with a handwritten-inspired design.',true),
  ('t3','Bad Choices Tee','Tops',7999,'A graphic tee with an expressive statement.',true),
  ('t4','Line Art Intuition Tee','Tops',7999,'A graphic tee from the CHHALA collection.',true),
  ('t5','Blond Stripes Tee','Tops',7999,'A striped tee from the CHHALA collection.',true),
  ('t6','Ace Leopard Tee','Tops',7999,'A graphic tee from the CHHALA collection.',true),
  ('t7','Modernity Tee','Tops',7999,'A graphic tee from the CHHALA collection.',true)
on conflict (id) do update set
  name=excluded.name,
  category=excluded.category,
  price=excluded.price,
  description=excluded.description,
  active=excluded.active;

-- Existing product_images rows and storage paths are deliberately preserved.
