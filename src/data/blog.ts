import type { BlogPost } from '@/types';

export const blogPosts: BlogPost[] = [
  {
    slug: 'mens-fashion-trends',
    title: "A Glimpse into Men's Fashion Trends: What's Hot and What's Not",
    excerpt:
      'Discover the latest trends shaping men\'s fashion this season, from bold colors to timeless classics.',
    content: `<p>Fashion is ever-evolving, and men's style is no exception. This season brings a mix of bold experimentation and refined classics that every modern man should know about.</p>
<p>From oversized silhouettes to tailored fits, the runway has spoken. Layering remains a key technique, with lightweight jackets and structured blazers taking center stage.</p>
<p>Accessories are making a statement too — think chunky watches, leather belts, and minimalist jewelry that add personality without overwhelming your look.</p>`,
    image: 'blog/blog-1.jpg',
    date: '2024-08-01',
    category: 'fashion',
    author: 'Sarah Mitchell',
    comments: 2,
    tags: ['fashion', 'men', 'spring'],
  },
  {
    slug: 'layering-art',
    title: 'The Art of Layering: Creating Stylish Outfits for Every Season',
    excerpt:
      'Master the art of layering with these expert tips for building versatile, season-ready outfits.',
    content: `<p>Layering is one of the most versatile styling techniques in fashion. It allows you to adapt to changing temperatures while expressing your personal style.</p>
<p>Start with a quality base layer — a well-fitted tee or blouse. Add a mid-layer like a cardigan or light jacket, then finish with an outer layer for structure and warmth.</p>`,
    image: 'blog/blog-2.jpg',
    date: '2024-08-01',
    category: 'fashion',
    author: 'James Cooper',
    comments: 5,
    tags: ['fashion', 'women', 'winter'],
  },
  {
    slug: 'fashion-dos-donts',
    title: "Fashion Dos and Don'ts Every Woman Should Know",
    excerpt:
      'Essential style rules and common mistakes to avoid for a polished, confident wardrobe.',
    content: `<p>Building a wardrobe you love starts with understanding a few fundamental style principles. Quality over quantity is the golden rule — invest in pieces that last.</p>
<p>Do experiment with proportions. Don't be afraid to mix textures and patterns when they share a color palette.</p>`,
    image: 'blog/blog-3.jpg',
    date: '2024-08-01',
    category: 'beauty',
    author: 'Emma Watson',
    comments: 3,
    tags: ['fashion', 'women', 'dress'],
  },
  {
    slug: 'jewelry-styling-guide',
    title: 'How to Style Jewelry for Every Occasion',
    excerpt:
      'From everyday minimalism to statement pieces, learn how to accessorize with confidence.',
    content: `<p>Jewelry has the power to transform any outfit. The key is knowing when to keep it subtle and when to go bold.</p>
<p>For everyday wear, stick to one or two delicate pieces. For evening events, layer necklaces or opt for a statement earring.</p>`,
    image: 'blog/blog-4.jpg',
    date: '2024-07-15',
    category: 'jewelry',
    author: 'Lisa Park',
    comments: 1,
    tags: ['accessories', 'women'],
  },
  {
    slug: 'skincare-routine',
    title: 'Building Your Perfect Skincare Routine',
    excerpt:
      'A step-by-step guide to creating a skincare regimen that works for your skin type.',
    content: `<p>Great skin starts with consistency. Cleanse, treat, moisturize, and protect — these four steps form the foundation of any effective routine.</p>
<p>Always patch-test new products and introduce one active ingredient at a time to avoid irritation.</p>`,
    image: 'blog/blog-5.jpg',
    date: '2024-07-10',
    category: 'beauty',
    author: 'Dr. Anna Lee',
    comments: 8,
    tags: ['beauty', 'women'],
  },
  {
    slug: 'electronics-buying-guide',
    title: 'Smart Electronics Buying Guide for 2024',
    excerpt:
      'What to look for when shopping for the latest gadgets and wearable tech.',
    content: `<p>The electronics market moves fast. Before making a purchase, consider battery life, ecosystem compatibility, and long-term software support.</p>
<p>Read reviews from multiple sources and compare specs that matter for your specific use case.</p>`,
    image: 'blog/blog-6.jpg',
    date: '2024-06-28',
    category: 'electronics',
    author: 'Mike Torres',
    comments: 4,
    tags: ['electronics', 'men'],
  },
  {
    slug: 'building-a-capsule-wardrobe',
    title: 'Building a Capsule Wardrobe That Works for You',
    excerpt:
      'Create a versatile wardrobe with thoughtful essentials that mix easily and feel distinctly yours.',
    content: `<p>A capsule wardrobe is not about owning as little as possible. It is about choosing pieces that work well together and suit the way you actually live.</p>
<p>Begin with the clothes you reach for most, then look for gaps. A reliable jacket, comfortable trousers, and a few well-made tops can create more outfits than a closet full of pieces that only work once.</p>
<p>Choose a color palette that feels natural to you, and add a few expressive pieces for contrast. The best wardrobe is practical, personal, and easy to wear.</p>`,
    image: 'blog/blog-7.jpg',
    date: '2024-06-15',
    category: 'fashion',
    author: 'Sarah Mitchell',
    comments: 3,
    tags: ['fashion', 'wardrobe', 'style'],
  },
  {
    slug: 'thoughtful-boutique-shopping',
    title: 'A More Thoughtful Way to Shop for Style',
    excerpt:
      'Simple ways to find quality pieces, support independent stores, and make purchases you will keep wearing.',
    content: `<p>Shopping with intention starts with knowing what you need and what you enjoy wearing. A short list can help you focus on pieces that fit your wardrobe instead of impulse buys.</p>
<p>Pay attention to fabric, construction, and fit. When you can, explore independent boutiques: knowledgeable shop owners can offer a personal perspective and introduce you to designers you might not find elsewhere.</p>
<p>Before you buy, consider how a piece will work with what you already own. A thoughtful choice should feel good today and earn its place in your wardrobe over time.</p>`,
    image: 'blog/blog-8.jpg',
    date: '2024-06-01',
    category: 'fashion',
    author: 'James Cooper',
    comments: 2,
    tags: ['fashion', 'shopping', 'style'],
  },
];

export const blogCategories = ['fashion', 'beauty', 'jewelry', 'electronics'] as const;

export function getBlogBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

export function getBlogByCategory(category: string): BlogPost[] {
  return blogPosts.filter((p) => p.category === category);
}
