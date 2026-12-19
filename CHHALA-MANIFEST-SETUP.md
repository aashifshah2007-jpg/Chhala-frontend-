# CHHALA manifest catalogue setup

This project now uses the supplied CHHALA media manifest instead of the old hoodie/T-shirt sample catalogue.

## Catalogue in the manifest

The manifest is at `data/chhala-media-manifest.json` and contains 71 portrait image records:
- 10 sellable collections: 4 bags, 1 gloves collection and 5 jacket collections.
- 3 lookbook collections: Noir Street, Cafe Hours and Stair Light.
- Each record includes its full-size `file` path, `thumb` path, category, collection, dimensions and orientation.

Product IDs used by the storefront and database:
`bag-toscana-valley`, `bag-amore`, `bag-quiet-beauty`, `bag-tan-leather-tote`, `gloves-second-skin`, `jacket-bomber`, `jacket-tan-quilted-biker`, `jacket-trucker-fur-collar`, `jacket-noir-biker`, `jacket-oxblood-biker`.

## Supabase setup order

1. In a brand-new Supabase project, run `supabase/schema.sql` first to create the base catalogue, image, review and admin tables/policies. If the project already has these tables, inspect its schema first; do not blindly replace existing policies or data.
2. Run `supabase/chhala-admin-migration.sql` to add the CHHALA order/admin support and private payment screenshot bucket.
3. Create/confirm a **public** Storage bucket named `product-images`.
4. Upload every full-size image and thumbnail from your source asset folder, preserving the exact flat object paths in the manifest. For example, the object path must be `bags/amore_01.webp` (not `bags/amore/amore_01.webp`). Product images are stored directly inside their category folder; lookbook images are directly inside `lookbook/`; thumbnails remain directly inside `thumbs/`. The manifest lists the paths; it does not contain the binary image files.
5. After upload, run `supabase/chhala-manifest-catalogue.sql`. This deactivates the old sample hoodie/tee product IDs, creates the ten manifest products, adds their image paths to `public.product_images`, and stores the lookbook collection paths in `public.lookbook_media`. It does not delete historical orders.
6. Set actual selling prices in `public.products.price` before accepting orders. Prices are intentionally NULL because no retail prices were provided. The storefront displays “Price to be confirmed” and disables add-to-bag until a price is set.

Example price update (replace the example amount with the real agreed price):
```sql
update public.products
set price = 12500
where id = 'bag-amore';
```

## Frontend configuration

In `js/config.js`, set:
- `supabaseUrl`: your Supabase project URL.
- `orders.endpoint`: your deployed CHHALA backend URL plus `/api/orders`.

In `admin-site/config.js`, set:
- `supabaseUrl`: the same Supabase project URL.
- `supabaseAnonKey`: the Supabase public anon/publishable key.
- `apiUrl`: your deployed backend URL.
- `storefrontUrl`: your storefront URL.

These are browser-safe public settings. **Never put the Supabase service-role key in either frontend config file.**

## Backend configuration

Set these in the backend host's environment:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server secret only)
- `FRONTEND_URL` (comma-separated exact origins for storefront and admin)
- `CLIENT_EMAIL`, `RESEND_API_KEY` and `RESEND_FROM` if order emails are enabled.

Add your admin's Supabase Auth user UUID to `public.admins(user_id)`. Do not use an email address in that table.

## Important launch checks

- The storefront product images are resolved from the public `product-images` bucket using the flat category paths in the manifest (for example, `bags/amore_01.webp`).
- The admin API resolves relative image paths from `public.product_images` into public Storage URLs.
- The lookbook page reads the same JSON manifest and renders the three editorial collections.
- The backend verifies product names and prices against Supabase; it does not trust browser-submitted prices.
- The new product IDs must be used consistently in cart/order item IDs. Existing historical order items retain their old IDs and recorded prices.
- Do not accept live orders until real prices are set and the storefront, backend and Supabase have been tested together.
