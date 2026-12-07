'use client';

import { lazy, Suspense, useEffect, useState } from 'react';
import { emptySnapshot } from './accountPersistence';
import { gardenPath, gardenStoryUrl, getGardenStory } from './gardenNavigation';
import { useLibraryStore } from './hooks/useLibraryStore';
import RoomView from './components/RoomView';

const LivingTome = lazy(() => import('./components/LivingTome'));
const sessionOnly = { load: emptySnapshot, save: () => {} };

export default function GardenReader({ initialBook }: { initialBook?: string }) {
  const store = useLibraryStore(sessionOnly);
  const [book, setBook] = useState(() => getGardenStory(initialBook));
  const [skipCover, setSkipCover] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    const restoreStory = () => {
      const id = new URLSearchParams(location.search).get('book');
      setBook(getGardenStory(id ?? undefined));
      setSkipCover(true);
    };
    window.addEventListener('popstate', restoreStory);
    return () => window.removeEventListener('popstate', restoreStory);
  }, []);

  function openStory(id: string) {
    const story = getGardenStory(id);
    if (!story) return;
    setSkipCover(false);
    setBook(story);
    window.history.pushState(window.history.state, '', gardenStoryUrl(story.id));
  }

  function closeStory() {
    setBook(undefined);
    window.history.replaceState(window.history.state, '', gardenPath);
  }

  return (
    <div className="celestial-library min-h-screen" data-library-room="wonder">
      {!ready ? <p role="status" className="p-8">Opening the Garden of Wonder…</p> : book ? (
        <Suspense fallback={<p role="status" className="p-8">Opening your storybook…</p>}>
          <LivingTome
            key={book.id}
            bookId={book.id}
            chapterId={book.chapters[0].id}
            store={store}
            onClose={closeStory}
            onNavigate={openStory}
            skipCover={skipCover}
            recordedNarrationOnly
          />
        </Suspense>
      ) : (
        <RoomView roomId="wonder" store={store} onOpenChapter={openStory} />
      )}
    </div>
  );
}
