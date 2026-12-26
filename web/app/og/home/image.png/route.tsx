import { socialCard } from '@/lib/og';
import { site } from '@/lib/site';

export const revalidate = false;

export function GET() {
  return socialCard({
    title: site.tagline,
    description:
      'One company and one environment at a time. Anything it wants to change waits for you.',
    context: 'reckon open acme/prod',
  });
}
