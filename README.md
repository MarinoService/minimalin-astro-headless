# Minimalin — Astro eCommerce Theme

A production-ready Astro theme for fashion, beauty, cosmetic, electronics, and jewelry stores. Includes nine distinct homepage layouts, a vanilla JS cart, typed data files, and server-rendered checkout APIs.

## Features

- 9 distinct homepage layouts plus storefront, email-verified order history, blog, and supporting pages
- Vanilla JS cart with slide-in drawer and localStorage persistence
- Stripe Embedded Checkout with payment-verified order confirmation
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
| `/order-confirmation` | Payment-verified order confirmation |
| `/account` | Email-verified Stripe order history |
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

```bash
cd minimalin-astro-headless
cp .env.example .env
npm ci
npm run dev
```

Set the required Stripe values in `.env` (copy `.env.example` first). Open [http://localhost:4321](http://localhost:4321).

### Build

```bash
npm run check   # TypeScript + Astro diagnostics
npm run build   # Build for the selected host (Cloudflare by default)
npm run deploy  # Build and deploy to Cloudflare with Wrangler
```

### Deploying to Cloudflare, Vercel, or Netlify

The project includes Astro adapters for Cloudflare Workers, Vercel, and Netlify. Vercel and Netlify are selected automatically from their build environment. Cloudflare is the default. To choose explicitly, set `ASTRO_DEPLOY_TARGET` to `cloudflare`, `vercel`, or `netlify` in the host's build environment before running `npm run build`.

No database is required. For local development, copy `.env.example` to `.env` and set:

- `STRIPE_SECRET_KEY` — Stripe secret key; keep it server-side.
- `PUBLIC_STRIPE_PUBLISHABLE_KEY` — matching Stripe publishable key; this is public and must be set as a build variable on Cloudflare.
- `ACCOUNT_TOKEN_SECRET` — random value of at least 32 characters for signing order-history links and sessions.
- `RESEND_API_KEY` and `ACCOUNT_FROM_EMAIL` — Resend key and sender address on a verified domain.

Set the secret values as host secrets, not plain text variables. The publishable key is intentionally public and is inlined at build time. `PUBLIC_CURRENCY` defaults to USD; `PUBLIC_LOCALE` defaults to en-US. `STRIPE_CHECKOUT_MODE` defaults to `embedded`, `STRIPE_AUTOMATIC_TAX` defaults to `false`, and `ACCOUNT_MODE` defaults to `on`. `STRIPE_WEBHOOK_SECRET` is only needed if a webhook is added; this storefront has no webhook or external fulfillment handler. `ORDER_STORE=none` keeps Stripe as the order source of truth and needs no database.

Generate `ACCOUNT_TOKEN_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and keep the same value across deployments so existing email sign-in sessions remain valid. The older `STRIPE_PUBLISHABLE_KEY`, `STRIPE_CURRENCY`, `ORDER_HISTORY_FROM_EMAIL`, and `ORDER_HISTORY_SECRET` names are temporarily accepted for migration; configure the canonical names above in new deployments.

`APP_URL` is an optional server-side override for the origin used in sign-in links; it defaults to the incoming request origin. `STRIPE_ALLOWED_SHIPPING_COUNTRIES` is an optional comma-separated country-code list and defaults to `US`.

Use `npm run build` as the build command on the host. On Cloudflare Workers, deploy the resulting Worker with `npx wrangler deploy`; Vercel and Netlify deploy through their normal project integrations. No database, D1 binding, or KV namespace is required.

### Shopify Customer Account sign-in

Set `SHOPIFY_SHOP_ID` and `CUSTOMER_ACCOUNT_API_CLIENT_ID` in the production runtime environment. For Shopify Customer Account API sign-in, register the deployed callback URL in the store's Customer Account API settings:

```text
https://<deployed-host>/account/authorize
```

The URL must match exactly, including `https://`, hostname, and path. For example, the Worker URL `https://minimalin-astro-headless.marino-service24.workers.dev` requires this redirect URL:

```text
https://minimalin-astro-headless.marino-service24.workers.dev/account/authorize
```

If the storefront is served from a custom domain, register and use that domain consistently instead. If Shopify also asks for a post-logout redirect URL, register `https://<deployed-host>/`. A Shopify `redirect_uri mismatch` means the callback sent by the site is not in the Customer Account API's registered redirect URLs; changing the Cloudflare runtime variables alone will not add it.

Test payments with Stripe test keys before switching to live keys. Successful payments are recorded in Stripe and are visible in the merchant's Stripe Dashboard. Product prices come from `src/data/products.ts`; update the shipping amounts in `src/pages/api/checkout-session.ts` to match the store's policy.

### Stripe checkout and orders

The cart stores product slugs, selected options, and quantities; the server reprices each line from the trusted catalog. With both Stripe keys unset, checkout runs in Demo Mode and clearly states that no payment or order was placed. Real Checkout Sessions always create a Stripe Customer, so paid sessions can be found later. The order confirmation page is a read-only receipt and clears the cart once per order reference. The `/account` page sends a short-lived sign-in link through Resend; after the customer proves access to the checkout email, the server resolves matching Stripe Customers and retrieves their paid Checkout Sessions directly from Stripe. No password, application database, webhook, or Stripe Connect OAuth is required for this storefront.

Email sign-in sessions use a signed HttpOnly cookie and expire after 30 days; email verification links expire after 15 minutes. Do not commit `.env`, live Stripe keys, Resend API keys, or `ACCOUNT_TOKEN_SECRET`. No separate application database is used; Stripe stores Checkout customer and payment details.

If `/account` cannot load orders on Cloudflare, the account API reports missing or invalid configuration by variable name only; it never returns secret values. For “Missing Cloudflare secret: set `ACCOUNT_TOKEN_SECRET`”, add that Worker secret (at least 32 characters), or use the legacy `ORDER_HISTORY_SECRET` name. If the message says account history is disabled, set `ACCOUNT_MODE` to `on` or remove it. Also verify that `STRIPE_SECRET_KEY` is a Worker secret, `PUBLIC_STRIPE_PUBLISHABLE_KEY` is set as a Workers Builds build variable, and both Stripe keys use the same mode (test or live). Magic-link requests also require `RESEND_API_KEY` and `ACCOUNT_FROM_EMAIL`. Inspect Worker logs with `npx wrangler tail`; order-history errors are logged without customer email or secret values.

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
| Stripe | Embedded Checkout |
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
