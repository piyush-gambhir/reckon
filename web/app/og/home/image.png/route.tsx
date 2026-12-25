import { socialCard } from '@/lib/og';
import { site } from '@/lib/site';

export const revalidate = false;

export function GET() {
  return socialCard({
    title: site.tagline,
    description: site.description,
    context: 'reckon open acme/prod',
  });
}
