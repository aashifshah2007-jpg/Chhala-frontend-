# CHHALA project structure and repeatable setup

## Repositories

- `Chhala-frontend-`: static storefront and admin UI, deployed to Cloudflare Workers.
- `Chhala-backend`: Express API, deployed to Render.
- Supabase: Postgres, Auth, and Storage.

## Runtime configuration

Keep environment-specific values out of source files.

### Frontend
`js/config.js` is the single public configuration entry point. It may contain:
- public storefront/API URL
- Supabase project URL
- Supabase anon/publishable key
- public store name and currency

Never put a Supabase service-role key, database password, or Render secret in frontend code.

### Backend
Configure these in Render environment variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FRONTEND_URL` (comma-separated exact origins where needed)
- `PORT` (provided by Render)

The backend service-role key must remain server-side. CORS origins should be exact deployed origins, not wildcarded.

## Suggested reusable layout

Keep the deployed entry points stable while moving implementation into focused modules:

```text
frontend/
  index.html
  admin.html
  product.html
  js/
    config.js
    core/
      api-client.js
      format.js
      validation.js
    storefront/
      catalogue.js
      product-detail.js
      cart.js
      checkout.js
    admin/
      auth.js
      dashboard.js
      orders.js
      products.js
      inventory.js
      reviews.js
  assets/
  docs/
    SETUP.md

backend/
  server.js                 # app bootstrap only
  src/
    config/
      env.js
      cors.js
    middleware/
      auth.js
      rate-limit.js
      errors.js
    routes/
      public/
      admin/
        products.js
        inventory.js
        orders.js
    services/
      products.js
      orders.js
      storage.js
    repositories/
      products-repository.js
  supabase/
    migrations/
  tests/
```

## Rules for future changes

1. Route handlers validate input, call a service, and return a consistent JSON shape.
2. Services own business rules; repositories own Supabase queries.
3. Frontend API access goes through one authenticated API client.
4. Reuse formatters, validators, product-card renderers, and upload helpers.
5. Add a Supabase migration for schema changes; never silently assume columns exist.
6. Keep order item snapshots independent from current product rows so historical orders remain readable.
7. Add tests for each route/service before deploying.
8. Keep `admin.html`, `admin.js`, and the Cloudflare asset deployment path stable until the refactor is complete.

## Deploy checklist

- Run frontend tests and syntax checks.
- Run backend tests and syntax checks.
- Confirm Supabase migrations are applied.
- Deploy backend to Render and wait for a healthy/live deployment.
- Deploy the frontend assets to the intended Cloudflare Worker.
- Verify storefront catalogue, product detail, checkout, admin login, product save, archive/restore, and order colour display.
- Verify browser CORS preflight for GET, POST, PATCH, and DELETE.
