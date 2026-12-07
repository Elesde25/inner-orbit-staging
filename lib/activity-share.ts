type Activity = 'alchemy' | 'library';

export function offerActivityShare(activity: Activity, book?: { id: string; title: string }) {
  window.dispatchEvent(new CustomEvent('inner-orbit-activity', {
    detail: { activity, bookId: book?.id, bookTitle: book?.title },
  }));
}
