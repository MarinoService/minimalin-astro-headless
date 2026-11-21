import { products } from '@/data/products';

export interface CartLine {
  slug: string;
  variantId?: string;
  quantity: number;
}

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  variantId?: string;
  variant?: string;
}

const CART_KEY = 'minimalin-cart';
const productBySlug = new Map(products.map((product) => [product.slug, product]));
const productById = new Map(products.map((product) => [product.id, product]));

export function getItemKey(id: string, variantId?: string): string {
  return `${id}::${variantId ?? ''}`;
}

function getCartLines(): CartLine[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];

    const saved: unknown = JSON.parse(raw);
    if (!Array.isArray(saved)) throw new Error('Saved cart must be an array.');

    const lines: CartLine[] = [];
    for (const value of saved) {
      if (!value || typeof value !== 'object') continue;
      const item = value as Record<string, unknown>;
      const product = typeof item.slug === 'string'
        ? productBySlug.get(item.slug)
        : typeof item.id === 'string'
          ? productById.get(item.id)
          : undefined;
      if (!product || !Number.isInteger(item.quantity) || Number(item.quantity) < 1) {
        continue;
      }

      const variantId = typeof item.variantId === 'string'
        ? item.variantId
        : typeof item.variant === 'string'
          ? item.variant
          : undefined;
      lines.push({
        slug: product.slug,
        ...(variantId ? { variantId } : {}),
        quantity: Math.min(Number(item.quantity), 99),
      });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(lines));
    return lines;
  } catch (error) {
    console.error('Unable to read the saved cart:', error);
    return [];
  }
}

function resolveCartItem(line: CartLine): CartItem | null {
  const product = productBySlug.get(line.slug);
  if (!product) return null;
  const variantTokens = (line.variantId ?? '').split(' / ').map((token) => token.toLowerCase());
  const color = Object.keys(product.colorImages ?? {}).find((candidate) =>
    variantTokens.includes(candidate.toLowerCase()),
  );
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: color ? product.colorImages?.[color] ?? product.image : product.image,
    quantity: line.quantity,
    ...(line.variantId ? { variantId: line.variantId, variant: line.variantId } : {}),
  };
}

export function getCart(): CartItem[] {
  return getCartLines()
    .map(resolveCartItem)
    .filter((item): item is CartItem => item !== null);
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  const lines: CartLine[] = items.map(({ slug, variantId, variant, quantity }) => ({
    slug,
    ...((variantId ?? variant) ? { variantId: variantId ?? variant } : {}),
    quantity,
  }));
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  window.dispatchEvent(
    new CustomEvent('cart:updated', { detail: { items: getCart() } }),
  );
}

export function addToCart(item: Pick<CartLine, 'slug' | 'variantId'>, quantity = 1): void {
  if (!productBySlug.has(item.slug)) {
    throw new Error(`Cannot add unknown product "${item.slug}" to the cart.`);
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Cart quantity must be a positive whole number.');
  }
  const cart = getCart();
  const productId = productBySlug.get(item.slug)?.id;
  const existing = cart.find((i) => i.id === productId && i.variantId === item.variantId);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, 99);
  } else {
    const product = productBySlug.get(item.slug);
    if (!product) throw new Error(`Cannot add unknown product "${item.slug}" to the cart.`);
    cart.push({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: Math.min(quantity, 99),
      ...(item.variantId ? { variantId: item.variantId, variant: item.variantId } : {}),
    });
  }

  saveCart(cart);
}

export function removeFromCart(id: string, variantId?: string): void {
  saveCart(getCart().filter((item) => getItemKey(item.id, item.variantId) !== getItemKey(id, variantId)));
}

export function updateQuantity(id: string, quantity: number, variantId?: string): void {
  if (quantity <= 0) {
    removeFromCart(id, variantId);
    return;
  }

  const cart = getCart();
  const item = cart.find((cartItem) => getItemKey(cartItem.id, cartItem.variantId) === getItemKey(id, variantId));

  if (item) {
    item.quantity = Math.min(Math.floor(quantity), 99);
    saveCart(cart);
  }
}

export function clearCart(): void {
  saveCart([]);
}

export function getCartCount(): number {
  return getCart().reduce((sum, i) => sum + i.quantity, 0);
}

export function getCartTotal(): number {
  return getCart().reduce((sum, i) => sum + i.price * i.quantity, 0);
}
