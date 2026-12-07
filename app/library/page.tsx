import { BUSINESS_PUBLIC_RELEASE } from '@/lib/business-public-release';
import { redirect } from 'next/navigation';
import { gardenPath, gardenStoryUrl, getGardenStory } from '@/components/celestial-library/gardenNavigation';
import LibraryAgeGate from '@/components/celestial-library/LibraryAgeGate';
import './library.css';
export const metadata={title:'Celestial Library — Inner Orbit',robots:{index:false,follow:false}};
export default async function LibraryPage({ searchParams }: {
  searchParams: Promise<{ book?: string | string[]; room?: string | string[] }>;
}) {
  const { book, room } = await searchParams;
  const story = typeof book === 'string' ? getGardenStory(book) : undefined;
  if (story) redirect(gardenStoryUrl(story.id));
  if (room === 'wonder') redirect(BUSINESS_PUBLIC_RELEASE ? '/library' : gardenPath);
  return <><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600;700&display=swap"/><LibraryAgeGate/></>;
}
