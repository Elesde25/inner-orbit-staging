import { notFound } from 'next/navigation';
import { BUSINESS_PUBLIC_RELEASE } from '../../lib/business-public-release';
import { BUSINESS_REVIEW } from '../../lib/business-review-only';
import FeaturedGuidePreview from './preview';

export default function Page() {
  // Fictional moderation data: only local development or the private Business Site.
  if (BUSINESS_PUBLIC_RELEASE || (process.env.NODE_ENV === 'production' && !BUSINESS_REVIEW)) notFound();
  return <FeaturedGuidePreview />;
}
