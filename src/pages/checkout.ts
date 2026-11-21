// GET /checkout — hand the shopper to Shopify's hosted checkout.
// The Cart API *is* the checkout: Shopify collects address, shipping,
// payment and tax on cart.checkoutUrl. Any old Stripe checkout page
// (address form, Payment Element) is replaced by this redirect.
import type { APIRoute } from 'astro';
import { readCart, safeClientAddress } from '@/lib/cart-server';

export const prerender = false;

export const GET: APIRoute = async (ctx) => {
  try {
    const { cart } = await readCart(ctx.cookies, safeClientAddress(ctx));
    if (cart?.checkoutUrl && cart.lines.length > 0) {
      return ctx.redirect(cart.checkoutUrl, 303);
    }
  } catch (err) {
    console.error('[checkout] could not read cart:', (err as Error).message);
  }
  return ctx.redirect('/cart', 303); // ADAPT: the project's cart page
};
