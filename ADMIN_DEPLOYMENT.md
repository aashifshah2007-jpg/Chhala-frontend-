# CHHALA admin deployment notes

## What is in this change
- A standalone CHHALA-styled admin console under `/admin-site/`.
- Supabase email/password sign-in.
- Admin API requests use the signed-in user's access token.
- Backend checks the user UUID against `public.admins`; the browser cannot grant itself admin access.
- Separate Overview, Orders, Products and Sales pages.
- Sales periods: last day, week, month, 3 months and year.
- Product ranking uses revenue from orders whose payment and order statuses are both `Verified` and `Completed`.
- Product links open the matching CHHALA product detail page.

## Before deployment
1. Review and run `supabase/chhala-admin-migration.sql` in the CHHALA Supabase project. It is additive, but confirm the existing `orders` columns and constraints first. Do not run the BASEIC fresh-install script on an existing CHHALA project.
2. Ensure each product ID in `public.products` matches the ID sent in checkout item payloads. Product names/prices are verified server-side.
3. In Supabase Auth, create the admin login. Insert that user's UUID into `public.admins(user_id)`. Do not use user-editable metadata for authorization.
4. Configure `admin-site/config.js` with the Supabase project URL, public anon key, and deployed backend URL. Never add the service-role key to frontend files.
5. Deploy the frontend with the `admin-site` folder as its own static site/root, or configure a separate hostname such as `admin.your-domain` to serve this folder. The storefront remains on its own domain.
6. Set backend `FRONTEND_URL` to the exact admin origin plus storefront origin, comma-separated. Keep existing backend secrets in the backend host only.
7. Set the frontend storefront's order endpoint to the same CHHALA backend deployment and configure its public Supabase settings separately where required.

## Backend environment
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `FRONTEND_URL` (comma-separated allowed origins)
- Existing email variables if order email notifications are enabled.

## Important limits
- The current sales endpoint reads up to 10,000 orders within the selected period. For stores with larger volumes, replace this with paginated aggregation or a database RPC.
- Historical item revenue uses the price snapshot saved in each order's `items` JSON.
- The least-earning list currently includes products with zero sales; interpret it as lowest recorded revenue, not poor product quality.
- DNS/subdomain routing and deployment settings must be configured in the hosting provider; GitHub changes cannot create DNS records or deploy the service.
