# CHHALA storefront

A reusable, static storefront built with semantic HTML, CSS and native JavaScript modules. There is no frontend build step or framework.

## Project structure

- `index.html`, `collections.html`, `product.html`, `checkout.html` and other root HTML files are the storefront pages.
- `css/` contains shared storefront styles and design tokens.
- `js/` contains reusable storefront modules for products, cart, checkout, inventory, reviews and API access.
- `admin.html`, `admin.css` and `admin.js` are the private administration interface. The admin page reuses the shared browser-safe configuration and formatting helpers.
- `data/chhala-media-manifest.json` documents the CHHALA media catalogue.
- `supabase/` contains database setup and migration SQL.
- `tests/` contains Node.js unit tests.

## Run locally

Use Node.js 20+ and Python 3:

```sh
npm start
```

Then open http://localhost:8080. Do not open the HTML files directly from the filesystem; ES modules require an HTTP server.

## Tests

```sh
npm test
```

The optional browser test command requires Playwright to be installed and a corresponding E2E spec to exist.

## Deployment

Deploy the repository root as the Netlify publish directory. No build command is required. The backend is a separate Node.js service in the `Chhala-backend` repository.

## Configuration and security

- Browser configuration lives in `js/config.js`. Only public values belong here, such as the Supabase project URL and publishable/anon key.
- Never put a Supabase service-role key, Resend API key, database password or other private secret in this repository or any browser JavaScript.
- Backend secrets belong in the Render service environment.
- Admin access is enforced by the backend. A successful Supabase sign-in alone does not grant administrator permissions; the authenticated user must be present in the backend's admin allowlist.
- Keep payment verification and order-status changes on the backend/database side. A customer-uploaded payment image is not proof that a transfer was received.

## Reusing this project for another store

1. Copy the repository and change the store identity, copy, logo and design tokens.
2. Replace the public configuration in `js/config.js` with that client's own Supabase project URL, publishable key and backend URL.
3. Create the client's database using the reviewed SQL in `supabase/`.
4. Deploy a separate backend and set its private environment variables in the hosting provider.
5. Configure the storefront and admin allowed origins on the backend.
6. Test checkout, order status, inventory, reviews, admin authorization and email delivery before launch.

Do not reuse another client's credentials, database, admin users, storage buckets or API secrets.
