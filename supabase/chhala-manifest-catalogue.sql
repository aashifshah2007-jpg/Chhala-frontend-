-- CHHALA manifest catalogue migration (2026-12-19)
-- Run after uploading the manifest's WebP files to the public "product-images" bucket.
-- Storage object paths must match the paths below exactly.
-- Product prices are intentionally NULL: set verified NPR prices before enabling checkout.
-- Existing orders are retained; legacy hoodie/tee products are deactivated, not deleted.

create extension if not exists pgcrypto;

insert into storage.buckets(id,name,public)
values ('product-images','product-images',true)
on conflict (id) do update set public=true;

update public.products
set active=false
where id in ('h1','h2','h3','h4','c1','s1','t1','t2','t3','t4','t5','t6','t7');

insert into public.products (id,name,category,price,description,active) values
('bag-toscana-valley','Toscana Valley','Bags',5800,'A considered everyday silhouette with room for the essentials. Its understated profile brings a quiet finish to daily dressing.',true),
('bag-amore','Amore','Bags',4900,'A statement-making shape for days that call for a little more character. It brings an expressive note to an everyday edit.',true),
('bag-quiet-beauty','Quiet Beauty','Bags',6500,'A refined, understated piece with a clean visual presence. It sits naturally alongside everyday and occasion looks.',true),
('bag-tan-leather-tote','Tan Leather Tote','Bags',5600,'A warm-toned classic with a simple, versatile silhouette. An easy companion for daily routines and considered styling.',true),
('gloves-second-skin','Second Skin','Gloves',3900,'A close-fitting silhouette designed for a streamlined finish. A distinctive accessory for cooler days and considered layering.',true),
('jacket-bomber','Bomber','Jackets',7900,'A familiar jacket shape with a contemporary point of view. Designed to bring structure and character to everyday looks.',true),
('jacket-tan-quilted-biker','Tan Quilted Biker','Jackets',8900,'A biker-inspired silhouette in a warm tan tone. Quilted detailing gives this piece a distinctive place in the CHHALA edit.',true),
('jacket-trucker-fur-collar','Trucker Fur Collar','Jackets',10500,'A relaxed trucker-inspired shape with a contrasting collar detail. An expressive layer for adding character to everyday dressing.',true),
('jacket-noir-biker','Noir Biker','Jackets',9500,'A classic biker profile in a deep noir finish. Clean lines and considered details create a confident everyday layer.',true),
('jacket-oxblood-biker','Oxblood Biker','Jackets',8200,'A biker-inspired silhouette in a rich oxblood tone. A deeper colour choice for adding warmth and character to an outfit.',true)
on conflict (id) do update set
  name=excluded.name,
  category=excluded.category,
  price=excluded.price,
  description=excluded.description,
  active=true;

-- Rebuild only image rows belonging to the ten manifest products.
delete from public.product_images
where product_id in (
 'bag-toscana-valley','bag-amore','bag-quiet-beauty','bag-tan-leather-tote',
 'gloves-second-skin','jacket-bomber','jacket-tan-quilted-biker',
 'jacket-trucker-fur-collar','jacket-noir-biker','jacket-oxblood-biker'
);

insert into public.product_images(product_id,image_url,position) values
('bag-toscana-valley','bags/toscana-valley_01.webp',0),
('bag-toscana-valley','bags/toscana-valley_02.webp',1),
('bag-amore','bags/amore_01.webp',0),
('bag-amore','bags/amore_02.webp',1),
('bag-amore','bags/amore_03.webp',2),
('bag-amore','bags/amore_04.webp',3),
('bag-quiet-beauty','bags/quiet-beauty_01.webp',0),
('bag-tan-leather-tote','bags/tan-leather-tote_01.webp',0),
('gloves-second-skin','gloves/second-skin_01.webp',0),
('gloves-second-skin','gloves/second-skin_02.webp',1),
('gloves-second-skin','gloves/second-skin_03.webp',2),
('gloves-second-skin','gloves/second-skin_04.webp',3),
('gloves-second-skin','gloves/second-skin_05.webp',4),
('gloves-second-skin','gloves/second-skin_06.webp',5),
('jacket-bomber','jackets/bomber_01.webp',0),
('jacket-bomber','jackets/bomber_02.webp',1),
('jacket-bomber','jackets/bomber_03.webp',2),
('jacket-bomber','jackets/bomber_04.webp',3),
('jacket-bomber','jackets/bomber_05.webp',4),
('jacket-bomber','jackets/bomber_06.webp',5),
('jacket-bomber','jackets/bomber_07.webp',6),
('jacket-bomber','jackets/bomber_08.webp',7),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_01.webp',0),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_02.webp',1),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_03.webp',2),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_04.webp',3),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_05.webp',4),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_06.webp',5),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_07.webp',6),
('jacket-tan-quilted-biker','jackets/tan-quilted-biker_08.webp',7),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_01.webp',0),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_02.webp',1),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_03.webp',2),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_04.webp',3),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_05.webp',4),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_06.webp',5),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_07.webp',6),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_08.webp',7),
('jacket-trucker-fur-collar','jackets/trucker-fur-collar_09.webp',8),
('jacket-noir-biker','jackets/noir-biker_01.webp',0),
('jacket-noir-biker','jackets/noir-biker_02.webp',1),
('jacket-noir-biker','jackets/noir-biker_03.webp',2),
('jacket-noir-biker','jackets/noir-biker_04.webp',3),
('jacket-noir-biker','jackets/noir-biker_05.webp',4),
('jacket-noir-biker','jackets/noir-biker_06.webp',5),
('jacket-noir-biker','jackets/noir-biker_07.webp',6),
('jacket-noir-biker','jackets/noir-biker_08.webp',7),
('jacket-noir-biker','jackets/noir-biker_09.webp',8),
('jacket-noir-biker','jackets/noir-biker_10.webp',9),
('jacket-oxblood-biker','jackets/oxblood-biker_01.webp',0),
('jacket-oxblood-biker','jackets/oxblood-biker_02.webp',1),
('jacket-oxblood-biker','jackets/oxblood-biker_03.webp',2),
('jacket-oxblood-biker','jackets/oxblood-biker_04.webp',3),
('jacket-oxblood-biker','jackets/oxblood-biker_05.webp',4),
('jacket-oxblood-biker','jackets/oxblood-biker_06.webp',5),
('jacket-oxblood-biker','jackets/oxblood-biker_07.webp',6),
('jacket-oxblood-biker','jackets/oxblood-biker_08.webp',7);

-- Add lookbook media separately; it is not part of the sellable product catalogue.
create table if not exists public.lookbook_media (
 id uuid primary key default gen_random_uuid(),
 collection text not null,
 image_url text not null,
 position integer not null default 0,
 unique(collection,image_url)
);
insert into public.lookbook_media(collection,image_url,position) values
('noir-street','lookbook/noir-street_01.webp',0),
('noir-street','lookbook/noir-street_02.webp',1),
('noir-street','lookbook/noir-street_03.webp',2),
('noir-street','lookbook/noir-street_04.webp',3),
('noir-street','lookbook/noir-street_05.webp',4),
('noir-street','lookbook/noir-street_06.webp',5),
('cafe-hours','lookbook/cafe-hours_01.webp',0),
('cafe-hours','lookbook/cafe-hours_02.webp',1),
('cafe-hours','lookbook/cafe-hours_03.webp',2),
('cafe-hours','lookbook/cafe-hours_04.webp',3),
('stair-light','lookbook/stair-light_01.webp',0),
('stair-light','lookbook/stair-light_02.webp',1),
('stair-light','lookbook/stair-light_03.webp',2),
('stair-light','lookbook/stair-light_04.webp',3)
on conflict (collection,image_url) do update set position=excluded.position;

alter table public.lookbook_media enable row level security;
drop policy if exists "public read lookbook media" on public.lookbook_media;
create policy "public read lookbook media" on public.lookbook_media for select using(true);
