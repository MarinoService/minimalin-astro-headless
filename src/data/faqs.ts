import type { Faq } from '@/types';

export const faqs: Faq[] = [
  {
    id: '1',
    question: 'What is your return policy?',
    answer:
      'We offer a 30-day return policy on all unworn items with original tags attached. Simply contact our support team to initiate a return.',
    category: 'orders',
  },
  {
    id: '2',
    question: 'How long does shipping take?',
    answer:
      'Standard shipping takes 5-7 business days. Express shipping (2-3 business days) is available at checkout. Free shipping on orders over $100.',
    category: 'shipping',
  },
  {
    id: '3',
    question: 'Do you ship internationally?',
    answer:
      'Yes, we ship to over 50 countries worldwide. International shipping rates and delivery times vary by destination.',
    category: 'shipping',
  },
  {
    id: '4',
    question: 'How can I track my order?',
    answer:
      'Once your order ships, you will receive a confirmation email with a tracking number. You can also track your order from your account dashboard.',
    category: 'orders',
  },
  {
    id: '5',
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards, PayPal, Apple Pay, and Google Pay. All transactions are secured with SSL encryption.',
    category: 'payment',
  },
  {
    id: '6',
    question: 'How do I find my size?',
    answer:
      'Each product page includes a detailed size chart. If you need additional help, our customer service team is happy to assist with sizing recommendations.',
    category: 'products',
  },
];
