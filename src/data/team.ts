import type { TeamMember } from '@/types';

export const teamMembers: TeamMember[] = [
  {
    slug: 'sarah-mitchell',
    name: 'Sarah Mitchell',
    role: 'Creative Director',
    image: 'team/team-sarah.jpg',
    bio: 'Sarah leads our creative vision with over 15 years of experience in fashion and retail design.',
    social: [
      { platform: 'twitter', url: '#' },
      { platform: 'instagram', url: '#' },
    ],
  },
  {
    slug: 'james-cooper',
    name: 'James Cooper',
    role: 'Head of Operations',
    image: 'team/team-james.jpg',
    bio: 'James ensures seamless operations across our global supply chain and fulfillment network.',
    social: [
      { platform: 'linkedin', url: '#' },
      { platform: 'twitter', url: '#' },
    ],
  },
  {
    slug: 'emma-watson',
    name: 'Emma Watson',
    role: 'Lead Stylist',
    image: 'team/team-emma.jpg',
    bio: 'Emma curates our seasonal collections and oversees the styling direction for all campaigns.',
    social: [
      { platform: 'instagram', url: '#' },
      { platform: 'pinterest', url: '#' },
    ],
  },
  {
    slug: 'michael-chen',
    name: 'Michael Chen',
    role: 'Technology Lead',
    image: 'team/team-michael.jpg',
    bio: 'Michael drives our eCommerce platform innovation and customer experience technology.',
    social: [
      { platform: 'github', url: '#' },
      { platform: 'twitter', url: '#' },
    ],
  },
];

export function getTeamMemberBySlug(slug: string): TeamMember | undefined {
  return teamMembers.find((m) => m.slug === slug);
}
