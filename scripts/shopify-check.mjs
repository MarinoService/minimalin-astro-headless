// Shopify connection check — run BEFORE `astro dev` / `astro build`.
//
//   node --env-file=.env scripts/shopify-check.mjs
//
// Verifies, with the exact values from .env:
//   1. Storefront API token + domain + version  (shop + products query)
//   2. Cart scope                               (creates a throwaway empty cart)
//   3. Customer Account API config              (discovery endpoint, shop id match)
// Prints what is wrong and where to fix it. Never prints secrets.

const env = process.env;
const DOMAIN = env.SHOPIFY_SHOP_DOMAIN;
const TOKEN = env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
const VERSION = env.SHOPIFY_API_VERSION || '2026-04';

let failed = false;
const ok = (m) => console.log(`  ✔ ${m}`);
const warn = (m) => console.log(`  ! ${m}`);
const bad = (m) => { failed = true; console.log(`  ✘ ${m}`); };

async function storefront(query, variables = {}) {
  const res = await fetch(`https://${DOMAIN}/api/${VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Shopify-Storefront-Private-Token': TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} ${JSON.stringify(json.errors ?? json).slice(0, 200)}`);
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

console.log('\n1. Storefront API');
if (!DOMAIN || !TOKEN) {
  bad('SHOPIFY_SHOP_DOMAIN and SHOPIFY_STOREFRONT_PRIVATE_TOKEN must be set in .env');
} else if (!/^[a-z0-9-]+\.myshopify\.com$/.test(DOMAIN)) {
  bad(`SHOPIFY_SHOP_DOMAIN must be the *.myshopify.com domain (no https://, no custom domain). Got "${DOMAIN}"`);
} else {
  try {
    const d = await storefront(`{
      shop { name primaryDomain { url } paymentSettings { currencyCode } }
      products(first: 3) { edges { node { handle variants(first: 1) { edges { node { id } } } } } }
    }`);
    ok(`Connected to "${d.shop.name}" (${d.shop.primaryDomain.url}), currency ${d.shop.paymentSettings.currencyCode}, API ${VERSION}`);
    const handles = d.products.edges.map((e) => e.node.handle);
    if (handles.length) ok(`Products visible: ${handles.join(', ')}`);
    else warn('0 products visible — publish products to the Headless sales channel (Product → Publishing).');
  } catch (e) {
    bad(`Storefront query failed: ${e.message}`);
    console.log('    → 401/403: wrong token, or it is the PUBLIC token. Use the PRIVATE token from Headless → Storefront → Manage API access.');
    console.log('    → 404: wrong domain or API version.');
  }

  console.log('\n2. Cart (checkout) scope');
  try {
    const d = await storefront(`mutation { cartCreate(input: {}) { cart { id checkoutUrl } userErrors { message } } }`);
    const cart = d.cartCreate.cart;
    if (cart?.checkoutUrl) ok(`cartCreate works — checkout host: ${new URL(cart.checkoutUrl).host}`);
    else bad(`cartCreate returned no cart: ${JSON.stringify(d.cartCreate.userErrors)}`);
  } catch (e) {
    bad(`cartCreate failed: ${e.message} — enable the cart/checkout permissions on the Storefront API token.`);
  }
}

console.log('\n3. Customer Account API (accounts + order history)');
const SHOP_ID = env.SHOPIFY_SHOP_ID;
const CLIENT_ID = env.CUSTOMER_ACCOUNT_API_CLIENT_ID;
if (!SHOP_ID && !CLIENT_ID) {
  warn('Not configured — /account routes will not work. Skip if the shop has no accounts.');
} else {
  if (!SHOP_ID || !/^\d+$/.test(SHOP_ID)) bad('SHOPIFY_SHOP_ID must be the numeric shop id.');
  if (!CLIENT_ID) bad('CUSTOMER_ACCOUNT_API_CLIENT_ID is missing.');
  // Best effort: the shop's OpenID discovery document names the auth endpoint,
  // which contains the shop id. A mismatch means SHOPIFY_SHOP_ID is wrong.
  if (DOMAIN && SHOP_ID) {
    try {
      const res = await fetch(`https://${DOMAIN}/.well-known/openid-configuration`);
      const doc = await res.json();
      const found = String(doc.authorization_endpoint ?? '').match(/authentication\/(\d+)/)?.[1];
      if (!found) warn('Discovery endpoint gave no shop id — is "new customer accounts" turned on?');
      else if (found === SHOP_ID) ok(`SHOPIFY_SHOP_ID matches the store (${found})`);
      else bad(`SHOPIFY_SHOP_ID is ${SHOP_ID} but the store reports ${found}. Use ${found}.`);
    } catch {
      warn('Could not read the discovery endpoint; check the shop id by hand.');
    }
  }
  if (CLIENT_ID) ok('Client id present (validated at first login — redirect URI / origin must be registered).');
}

console.log(failed ? '\n✘ Fix the items above, then re-run.\n' : '\n✔ Shopify is wired. Run `npm run dev`.\n');
process.exit(failed ? 1 : 0);
