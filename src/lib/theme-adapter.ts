import type { Product as ThemeProduct } from '@/types';
import type { Product as ShopifyProduct, ProductCard as ShopifyProductCard } from '@/lib/shopify';

export function formatShopifyPrice(amount: string): number {
  const value = Number(amount);
  return Number.isFinite(value) ? value : 0;
}

export function toThemeProductCard(product: ShopifyProductCard): ThemeProduct {
  const price = formatShopifyPrice(product.priceRange.minVariantPrice.amount);
  const compareAmount = product.compareAtPriceRange?.minVariantPrice?.amount;
  const image = product.featuredImage?.url ?? '/images/placeholder.png';

  return {
    id: product.id,
    slug: product.handle,
    variantId: product.defaultVariantId ?? undefined,
    name: product.title,
    price,
    compareAtPrice: compareAmount ? formatShopifyPrice(compareAmount) : undefined,
    image,
    secondaryImage: image,
    category: product.productType || 'shop',
    vendor: product.vendor,
    type: product.productType,
    inStock: product.availableForSale ? 1 : 0,
  };
}

export function toThemeProduct(product: ShopifyProduct): ThemeProduct {
  const card = toThemeProductCard({
    id: product.id,
    title: product.title,
    handle: product.handle,
    vendor: product.vendor,
    productType: product.productType,
    availableForSale: product.availableForSale,
    featuredImage: product.featuredImage,
    priceRange: product.priceRange,
    compareAtPriceRange: product.compareAtPriceRange,
  });
  const colors = product.options.find((option) => option.name.toLowerCase() === 'color')?.optionValues.map((v) => v.name);
  const sizes = product.options.find((option) => option.name.toLowerCase() === 'size')?.optionValues.map((v) => v.name);

  return {
    ...card,
    variantId: product.variants.find((variant) => variant.availableForSale)?.id ?? product.variants[0]?.id,
    description: product.description || undefined,
    colors,
    sizes,
    gallery: product.images.map((image) => image.url),
  };
}
