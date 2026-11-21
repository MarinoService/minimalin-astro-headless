export interface Product {
  id: string;
  slug: string;
  variantId?: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  secondaryImage?: string;
  category: string;
  badge?: 'new' | 'sale';
  salePercent?: number;
  description?: string;
  sku?: string;
  vendor?: string;
  type?: string;
  countdown?: string;
  inStock?: number;
  colors?: string[];
  colorImages?: Partial<Record<string, string>>;
  sizes?: string[];
  gallery?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: string;
  category: string;
  author: string;
  comments?: number;
  tags?: string[];
}

export interface Service {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
}

export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  image: string;
  bio?: string;
  social?: { platform: string; url: string }[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role?: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavItem[];
  badge?: string;
  badgeClass?: string;
  isMega?: boolean;
  isStatic?: boolean;
}

export interface HeroSlide {
  title: string;
  subtitle: string;
  image: string;
  ctaHref: string;
  ctaLabel: string;
}
