import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';
import { fileURLToPath } from 'node:url';

const deployTarget = process.env.ASTRO_DEPLOY_TARGET
  ?? (process.env.VERCEL ? 'vercel' : process.env.NETLIFY ? 'netlify' : 'cloudflare');

const adapters = {
  cloudflare: () => cloudflare({ imageService: 'passthrough' }),
  netlify: () => netlify(),
  vercel: () => vercel(),
};

if (!Object.hasOwn(adapters, deployTarget)) {
  throw new Error(`Unsupported ASTRO_DEPLOY_TARGET "${deployTarget}". Use cloudflare, vercel, or netlify.`);
}

export default defineConfig({
  site: 'https://minimalin.com',
  integrations: [sitemap()],
  compressHTML: true,
  output: 'server',
  adapter: adapters[deployTarget](),
  session: false,
  env: {
    schema: {
      APP_URL: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
      SHOPIFY_SHOP_DOMAIN: envField.string({ context: 'server', access: 'secret', optional: true }),
      SHOPIFY_STOREFRONT_PRIVATE_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      SHOPIFY_API_VERSION: envField.string({ context: 'server', access: 'secret', optional: true }),
      SHOPIFY_SHOP_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      CUSTOMER_ACCOUNT_API_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      CUSTOMER_ACCOUNT_API_VERSION: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: { cssMinify: true, minify: true },
    server: { allowedHosts: true },
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
      tsconfigPaths: true,
    },
  },
});
