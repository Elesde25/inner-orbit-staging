import { getBook } from './data/library';

export const gardenPath = '/garden-of-wonder';

export function getGardenStory(bookId: string | undefined) {
  const book = bookId ? getBook(bookId) : undefined;
  return book?.roomId === 'wonder' && book.readerMode === 'illustrated' ? book : undefined;
}

export function gardenStoryUrl(bookId: string) {
  return gardenPath + '?' + new URLSearchParams({ book: bookId });
}
