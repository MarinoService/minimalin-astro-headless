import type { NavItem } from '@/types';

export const mainNav: NavItem[] = [
  {
    label: 'Home',
    href: '/',
    children: [
      { label: 'Fashion 1', href: '/' },
      { label: 'Fashion 2', href: '/home-2' },
      { label: 'Fashion 3', href: '/home-3' },
      { label: 'Beauty', href: '/home-4' },
      { label: 'Jewelry', href: '/home-5' },
      { label: 'T-shirt', href: '/home-6' },
      { label: 'Electronics', href: '/home-7' },
      { label: 'Single Product', href: '/home-8' },
      { label: 'Home Dark', href: '/home-9' },
    ],
  },
  {
    label: 'Shop',
    href: '/products',
    badge: 'New',
    isStatic: true,
    isMega: true,
    children: [
      {
        label: "Women's Fashion",
        href: '/products',
        children: [
          { label: 'Dresses', href: '/products' },
          { label: 'Tops & Blouses', href: '/products' },
          { label: 'Jackets & Coats', href: '/products' },
          { label: 'Pants & Jeans', href: '/products' },
        ],
      },
      {
        label: "Men's Fashion",
        href: '/products',
        children: [
          { label: 'Shirts', href: '/products' },
          { label: 'T-Shirts & Polos', href: '/products', badge: 'Hot', badgeClass: 'hot__color' },
          { label: 'Jeans', href: '/products' },
          { label: 'Suits & Formal wear', href: '/products' },
        ],
      },
      {
        label: 'Accessories',
        href: '/products',
        children: [
          { label: 'Bags & Purses', href: '/products' },
          { label: 'Jewelry', href: '/products' },
          { label: 'Watches', href: '/products' },
          { label: 'Sunglasses', href: '/products', badge: 'New' },
        ],
      },
      {
        label: 'Footwear',
        href: '/products',
        children: [
          { label: 'Sneakers & Athletic', href: '/products' },
          { label: 'Dress Shoes', href: '/products' },
          { label: 'Boots', href: '/products' },
          { label: 'Sandals', href: '/products' },
        ],
      },
    ],
  },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog', children: [{ label: 'Blog Details', href: '/blog' }] },
  {
    label: 'Pages',
    children: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Services', href: '/services' },
      { label: 'Our Team', href: '/our-team' },
      { label: 'Order History', href: '/account' },
      { label: 'Checkout', href: '/checkout' },
      { label: 'Wishlist', href: '/wishlist' },
      { label: 'Compare', href: '/compare' },
    ],
  },
];

export function isActive(href: string | undefined, currentPath: string): boolean {
  if (!href) return false;
  if (href === '/') return currentPath === '/';
  return currentPath === href || currentPath.startsWith(`${href}/`);
}
