import { notFound } from 'next/navigation';
import { BUSINESS_PUBLIC_RELEASE } from '@/lib/business-public-release';
import GardenReader from '@/components/celestial-library/GardenReader';
import { gardenPath } from '@/components/celestial-library/gardenNavigation';
import '../library/library.css';

export const metadata = {
  title: 'Garden of Wonder',
  alternates: { canonical: gardenPath },
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function GardenPage({ searchParams }: {
  searchParams: Promise<{ book?: string | string[] }>;
}) {
  if (BUSINESS_PUBLIC_RELEASE) notFound();
  const { book } = await searchParams;
  return <GardenReader initialBook={typeof book === 'string' ? book : undefined} />;
}
