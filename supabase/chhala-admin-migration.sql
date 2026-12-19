-- CHHALA admin + order compatibility migration.
-- Review your existing Supabase schema before running. This is additive:
-- it does not drop tables, policies, products, orders, or storage objects.
-- Backend uses SUPABASE_SERVICE_ROLE_KEY server-side only.

create extension if not exists pgcrypto;

-- Existing CHHALA storefront schema has products, product_images and admins.
-- Ensure the orders table matches the current backend contract.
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

-- Admin identity is allowlisted by auth user UUID in public.admins.
-- The backend verifies the Supabase access token and then checks this table.
-- Never allow clients to set their own admin role.
alter table public.admins enable row level security;
alter table public.orders enable row level security;

-- Browser users receive no direct order access. Backend service_role bypasses RLS.
revoke all on public.orders from anon, authenticated;
revoke all on public.admins from anon, authenticated;

-- Ensure the backend's private proof bucket exists.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('payment-screenshots','payment-screenshots',false,5242880,
       array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set
  public=false,
  file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

-- Product images are publicly readable by the storefront; admin uploads should
-- be done via the backend or authenticated admin policies already present.
insert into storage.buckets(id,name,public)
values('product-images','product-images',true)
on conflict(id) do update set public=true;


-- Seed the exact catalogue used by js/products.js. IDs are the checkout IDs.
insert into public.products (id, name, category, price, description, active) values
  ('h1','Form Hoodie','Outerwear',2499,'A relaxed hoodie with a graphic-led finish.',true),
  ('h2','Navy Studio Hoodie','Outerwear',2499,'A deep navy layer with an easy silhouette.',true),
  ('h3','Burgundy Graphic Hoodie','Outerwear',2499,'A rich burgundy hoodie with expressive artwork.',true),
  ('h4','Botanical Hoodie','Outerwear',2499,'An artful floral print on a soft, versatile base.',true),
  ('c1','Collar Sweatshirt','Outerwear',1899,'A smart-casual sweatshirt with a contrasting collar.',true),
  ('s1','Relaxed Sweatpants','Bottoms',1599,'Relaxed terry-cotton bottoms for everyday wear.',true),
  ('t1','Move On Tee','Tops',950,'An oversized tee with a typographic back print.',true),
  ('t2','Matcha Tee','Tops',950,'A soft cotton tee with a handwritten graphic.',true),
  ('t3','Bad Choices Tee','Tops',950,'A washed-look tee with an expressive statement.',true)
on conflict (id) do update set
  name=excluded.name,
  category=excluded.category,
  price=excluded.price,
  description=excluded.description;
-- Images are intentionally not fabricated here. Upload the real CHHALA
-- product photos to the product-images bucket and add their object paths to
-- public.product_images.image_url for the matching product_id.

-- Keep existing policies intact; inspect Supabase Policies after migration.
