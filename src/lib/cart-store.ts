// ============================================================
//  Client cart store — vanilla (no framework).
//  Single source of truth for the live Shopify cart on the client.
//  All mutations hit same-origin /api/cart/* (server-side Shopify
//  with the private token); state is broadcast via a `cart:updated`
//  CustomEvent so the header badge, drawer, and PDP stay in sync.
//
//  Astro bundles each component <script> separately but dedupes
//  shared imports into one chunk, so this module's state is a true
//  singleton across the header, the drawer, and product pages.
// ============================================================
import type { Cart, Money } from '@/lib/shopify/types';

const EVENT = 'cart:updated';

let cart: Cart | null = null;
let busy = false;
let initialized = false;
let ready = false;

function emit(): void {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { cart, busy } }));
}

export function getCartData(): Cart | null {
  return cart;
}

/** Total item quantity — drives the header badge. */
export function getCartCount(): number {
  return cart?.totalQuantity ?? 0;
}

export function isCartBusy(): boolean {
  return busy;
}

/**
 * True once the first `/api/cart` hydration has settled. Consumers must not
 * treat a null cart as "empty" before this flips — otherwise the empty state
 * flashes on every load while the fetch is in flight.
 */
export function isCartReady(): boolean {
  return ready;
}

/** Format a Shopify Money on the client (mirrors the server adapter). */
export function formatMoney(m?: Money | null): string {
  if (!m) return '';
  const amount = Number(m.amount);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: m.currencyCode || 'USD',
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${m.currencyCode} ${m.amount}`;
  }
}

interface CartResponse {
  cart?: Cart | null;
  userErrors?: { message: string }[];
  /** Shopify accepted the change but altered it (e.g. quantity capped by stock). */
  warnings?: { code: string; message: string; target?: string | null }[];
  error?: string;
}

/**
 * Last message worth showing the shopper — a Shopify warning, a userError, or
 * a transport failure. Cleared at the start of every mutation so a stale
 * notice never outlives the action that caused it.
 */
let notice: string | null = null;

export function getCartNotice(): string | null {
  return notice;
}

export function clearCartNotice(): void {
  notice = null;
}

async function call(url: string, body?: unknown): Promise<CartResponse> {
  const init: RequestInit =
    body === undefined
      ? { headers: { accept: 'application/json' } }
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        };
  const res = await fetch(url, init);
  const data = (await res.json()) as CartResponse;
  // Surface anything that made the result differ from what was asked for.
  // Warnings first: Shopify uses them for "capped by stock", which is the
  // case a shopper is most likely to read as a broken button.
  notice = data.warnings?.[0]?.message ?? data.userErrors?.[0]?.message ?? null;
  // Only overwrite when the server actually returned a cart field.
  if ('cart' in data) {
    cart = data.cart ?? null;
    emit();
  }
  return data;
}

/** Hydrate the cart once (first page load). */
export async function initCart(): Promise<void> {
  if (initialized) return;
  initialized = true;
  try {
    await call('/api/cart');
  } catch {
    /* offline / first load — leave cart null */
  } finally {
    ready = true;
    emit();
  }
}

/** Open the slide-over drawer (ADAPT: the drawer component sets window.__openCart). */
export function openCart(): void {
  (window as unknown as { __openCart?: () => void }).__openCart?.();
}

/** Add a variant; opens the drawer on success by default. */
export async function addItem(
  merchandiseId: string,
  quantity = 1,
  options: { open?: boolean } = {},
): Promise<CartResponse> {
  const { open = true } = options;
  busy = true;
  notice = null;
  emit();
  try {
    const data = await call('/api/cart/add', { merchandiseId, quantity });
    if (open && data.cart) openCart();
    return data;
  } catch {
    notice = 'Could not add to cart. Please try again.';
    return { cart, error: notice };
  } finally {
    busy = false;
    emit();
  }
}

/** Add then redirect straight to Shopify's hosted checkout. */
export async function buyNow(merchandiseId: string, quantity = 1): Promise<void> {
  busy = true;
  notice = null;
  emit();
  try {
    const data = await call('/api/cart/add', { merchandiseId, quantity });
    const url = data.cart?.checkoutUrl;
    if (url) window.location.href = url;
  } finally {
    busy = false;
    emit();
  }
}

export async function updateItem(lineId: string, quantity: number): Promise<CartResponse> {
  busy = true;
  notice = null;
  emit();
  try {
    return await call('/api/cart/update', { lineId, quantity });
  } finally {
    busy = false;
    emit();
  }
}

export async function removeItem(lineId: string): Promise<CartResponse> {
  busy = true;
  notice = null;
  emit();
  try {
    return await call('/api/cart/remove', { lineId });
  } finally {
    busy = false;
    emit();
  }
}

/** Empty the whole cart (removes every line). */
export async function clearCart(): Promise<CartResponse> {
  const ids = (cart?.lines ?? []).map((l) => l.id);
  if (!ids.length) return { cart };
  busy = true;
  notice = null;
  emit();
  try {
    return await call('/api/cart/remove', { lineIds: ids });
  } finally {
    busy = false;
    emit();
  }
}

/** Jump to Shopify's hosted checkout for the current cart. */
export function checkout(): void {
  const url = cart?.checkoutUrl;
  if (url) window.location.href = url;
}

/** Subscribe to cart changes; returns an unsubscribe fn. */
export function onCartChange(cb: (cart: Cart | null) => void): () => void {
  const handler = () => cb(cart);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

// Auto-hydrate on first import (client only).
if (typeof window !== 'undefined') {
  void initCart();
}
