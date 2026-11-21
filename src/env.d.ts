/// <reference types="astro/client" />

interface Window {
  __minimalinOpenCart?: (trigger?: HTMLElement) => void;
  __openCart?: () => void;
  jQuery?: JQueryStatic;
}

interface JQueryCollection {
  length: number;
  hasClass(className: string): boolean;
  slick(options: Record<string, unknown> | 'setPosition'): JQueryCollection;
  magnificPopup(options: Record<string, unknown>): JQueryCollection;
}

interface JQueryStatic {
  (selector: string | HTMLElement | (() => void)): JQueryCollection;
}

interface ImportMetaEnv {
  APP_URL?: string;
  SHOPIFY_SHOP_DOMAIN?: string;
  SHOPIFY_STOREFRONT_PRIVATE_TOKEN?: string;
  SHOPIFY_API_VERSION?: string;
  SHOPIFY_SHOP_ID?: string;
  CUSTOMER_ACCOUNT_API_CLIENT_ID?: string;
  CUSTOMER_ACCOUNT_API_VERSION?: string;
}
