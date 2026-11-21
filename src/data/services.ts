import type { Service } from '@/types';

export const services: Service[] = [
  {
    slug: 't-shirt-design',
    title: 'T-shirt Design',
    excerpt:
      'It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout.',
    content: `<p>Our T-shirt design service brings your creative vision to life. From concept sketches to production-ready artwork, we handle every step of the design process.</p>
<p>Whether you need custom prints for your brand, event merchandise, or personal projects, our team delivers high-quality designs that stand out.</p>`,
    image: 'service/service__1.png',
  },
  {
    slug: 'knitting-sewing',
    title: 'Knitting & Sewing',
    excerpt:
      'Expert craftsmanship in knitting and sewing for bespoke garments and textile products.',
    content: `<p>Our knitting and sewing specialists create custom garments tailored to your specifications. From hand-knitted sweaters to precision-sewn formal wear.</p>`,
    image: 'service/service__2.png',
  },
  {
    slug: 'cosmetic-ideas',
    title: 'Cosmetic Ideas',
    excerpt:
      'Innovative cosmetic product development and branding consultation for beauty brands.',
    content: `<p>We help beauty brands develop compelling product lines with market research, formulation guidance, and packaging design.</p>`,
    image: 'service/service__3.png',
  },
  {
    slug: 'jewelry-design',
    title: 'Jewelry Design',
    excerpt:
      'Custom jewelry design services from concept to finished piece.',
    content: `<p>Our jewelry designers work with precious metals and gemstones to create unique pieces for individuals and retailers.</p>`,
    image: 'service/service__4.png',
  },
  {
    slug: 'barber-ideas',
    title: 'Barber Ideas',
    excerpt:
      'Styling and grooming consultation services for modern barbershops.',
    content: `<p>From shop interior concepts to service menu development, we help barbershops create memorable client experiences.</p>`,
    image: 'service/service__5.png',
  },
  {
    slug: 'gift-ideas',
    title: 'Gift Ideas',
    excerpt:
      'Curated gift collections and packaging solutions for every occasion.',
    content: `<p>Our gift curation team assembles thoughtful product bundles with premium packaging for corporate and personal gifting.</p>`,
    image: 'service/service__6.png',
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
