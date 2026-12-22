# Minimalin — Astro eCommerce Theme

A production-ready Astro theme for fashion, beauty, cosmetic, electronics, and jewelry stores. Includes nine distinct homepage layouts, a vanilla JS cart, typed data files, and server-rendered checkout APIs.

## Features

- 9 distinct homepage layouts plus storefront, Shopify customer accounts and order history, blog, and supporting pages
- Vanilla JS cart with slide-in drawer and localStorage persistence
- Shopify Storefront API cart with secure, hosted Shopify checkout
- Mobile off-canvas navigation with inline dropdowns
- Self-hosted Poppins fonts, with selected layout fonts loaded from Google Fonts
- Typed content in `src/data/*.ts` (no CMS required)
- SEO: sitemap, Open Graph absolute URLs, canonical links
- Scroll-reveal animations via IntersectionObserver
- Original template CSS preserved with override layer in `global.css`

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home 1 — hero, banners, best sellers, features, blog |
| `/home-2` | Home 2 — fashion storefront |
| `/home-3` | Home 3 — alternate storefront layout |
| `/home-4` | Home 4 — beauty storefront |
| `/home-5` | Home 5 — jewelry storefront |
| `/home-6` | Home 6 — alternate storefront layout |
| `/home-7` | Home 7 — alternate storefront layout |
| `/home-8` | Home 8 — alternate storefront layout |
| `/home-9` | Home 9 — dark fashion storefront |
| `/about` | About us, video, testimonials, brands |
| `/products` | Shop with sidebar filters |
| `/products/[slug]` | Product detail with add-to-cart |
| `/cart` | Shopping cart |
| `/checkout` | Checkout with dynamic cart |
| `/account` | Shopify Customer Account API profile and order history |
| `/account/orders/[id]` | Customer's Shopify order details and tracking |
| `/wishlist` | Saved products |
| `/compare` | Product comparison |
| `/search` | Product search |
| `/services` | Services grid |
| `/services/[slug]` | Service detail |
| `/blog` | Blog listing with sidebar |
| `/blog/[slug]` | Blog article |
| `/blog/category/[category]` | Category archive |
| `/our-team` | Team members |
| `/contact` | Contact form |
| `/401` | Unauthorized page |
| `/404` | Not found |
| `/template-info/style-guide` | Design tokens preview |
| `/template-info/changelog` | Version history |
| `/template-info/licenses` | License information |

## Getting started

Use Node.js 22.23.4 or newer.

```bash
cd minimalin-astro-headless
cp .env.example .env
npm ci
npm run dev
```

Set the required Shopify Storefront API values in `.env` (copy `.env.example` first). Customer account sign-in also requires the optional Customer Account API values. Open [http://localhost:4321](http://localhost:4321).

### Build

```bash
npm run check   # TypeScript + Astro diagnostics
npm run build   # Build for the selected host (Cloudflare by default)
npm run deploy  # Build and deploy to Cloudflare with Wrangler
```

### Deploying to Cloudflare, Vercel, or Netlify

The project includes Astro adapters for Cloudflare Workers, Vercel, and Netlify. Vercel and Netlify are selected automatically from their build environment. Cloudflare is the default. To choose explicitly, set `ASTRO_DEPLOY_TARGET` to `cloudflare`, `vercel`, or `netlify` in the host's build environment before running `npm run build`.

No application database is required. For local development, copy `.env.example` to `.env` and set:

- `SHOPIFY_SHOP_DOMAIN` — the store's `*.myshopify.com` domain, without `https://`.
- `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` — private Storefront API token; keep it server-side.
- `SHOPIFY_SHOP_ID` and `CUSTOMER_ACCOUNT_API_CLIENT_ID` — required only to enable Customer Account API sign-in and order history.

Set the Shopify private token as a host secret, not a plain-text variable. `SHOPIFY_API_VERSION` defaults to `2026-04`; `CUSTOMER_ACCOUNT_API_VERSION` defaults to `2025-01`. The Customer Account API client ID is public by design, but configure it as a server-side environment variable to match the supplied setup.

Run `npm run shopify:check` after configuring `.env` to check the Storefront API connection, cart permissions, and Customer Account API shop ID.

For Customer Account API sign-in, register the exact URLs for the hostname you use in Shopify Admin → Settings → Customer accounts → Customer Account API:

```text
Callback URI:       https://<your-host>/account/authorize
JavaScript origin:  https://<your-host>
Logout URI:         https://<your-host>/
```

The callback and logout URLs must match the deployed hostname exactly. For local development, use the local origin and register it in the Shopify app configuration if Shopify allows that origin for your store. Shopify's hosted checkout collects delivery, tax, and payment details; configure payment providers and shipping rates in Shopify Admin.

Use `npm run build` as the build command on the host. On Cloudflare Workers, deploy the resulting Worker with `npx wrangler deploy`; Vercel and Netlify deploy through their normal project integrations. No application database, D1 binding, or KV namespace is required.

The cart uses Shopify's Cart API as its source of truth. Product variants and prices are loaded from the connected Shopify store; checkout redirects to Shopify's hosted checkout. Customer sign-in uses Shopify's OAuth Customer Account API, and shoppers can view only their own profile and orders. Do not commit `.env` or the Shopify private access token.

If account sign-in fails, verify that the callback URI, JavaScript origin, and logout URI are registered exactly as shown above, and that `SHOPIFY_SHOP_ID` and `CUSTOMER_ACCOUNT_API_CLIENT_ID` belong to the same store. Inspect Cloudflare Worker logs with `npx wrangler tail`; never share private tokens in logs or support requests.

## Customization

### Products, blog, services

Edit typed arrays in `src/data/`:

- `products.ts` — catalog and `/products/[slug]` routes
- `blog.ts` — posts and categories
- `services.ts` — service pages
- `nav.ts` — header navigation

### Design tokens

Override colors and design tokens in the custom override section at the bottom of `src/styles/global.css` (do not edit copied source CSS).

### Images

Place files in `src/assets/images/` and reference via `getImageUrl('path/to/image.png')`.

### Site URL

Update `site` in `astro.config.mjs` and `homepage` in `package.json` before deploy.

## Tech stack

| Tool | Version |
|------|---------|
| Astro | 7.x |
| Tailwind CSS | 4.x (`@tailwindcss/vite`) |
| TypeScript | strict |
| Shopify | Storefront API cart and hosted checkout |
| Runtime | Cloudflare Workers, Vercel, or Netlify |
| Database | Not required |
| Sitemap | `@astrojs/sitemap` |
| Cart | Vanilla JS + localStorage |

## Author

**Marino Themes** — [marinothemes.com](https://marinothemes.com/) — marino.themes@gmail.com

## License

Proprietary commercial license. Only Marino Themes or a party authorized in
writing may sell or redistribute the Theme itself. Purchasers receive a limited
license to create one end product, subject to any mandatory marketplace
license terms. See [LICENSE](LICENSE).
