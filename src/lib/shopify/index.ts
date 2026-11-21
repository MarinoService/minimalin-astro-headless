// ============================================================
//  Shopify lib barrel — import everything from "@/lib/shopify"
// ============================================================
export * from './types';
export { ShopifyError, shopifyFetch, shopifyConfig, isShopifyConfigured } from './client';

// Services
export * from './services/products';
export * from './services/collections';
export * from './services/cart';

// UI helpers
export * from './sort-options';
