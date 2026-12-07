import { getBook, rooms } from './data/library';
import type { PassageAnchor, RoomId } from './data/types';

export type LibraryView =
  | { name: 'atrium' }
  | { name: 'room'; roomId: RoomId }
  | { name: 'reader'; bookId: string; chapterId: string };

export interface LibraryRoute {
  view: LibraryView;
  anchor?: PassageAnchor;
  /** "1" opens the notebook list; another value identifies a saved note. */
  ledger: string | null;
}

const editionChapterIds: Readonly<Record<string, string>> = {
  'ttc-1': 'legge-1', 'ttc-8': 'legge-8', 'ttc-11': 'legge-11', 'ttc-25': 'legge-25',
  'gita-setting': 'telang-1', 'gita-2': 'telang-2', 'dhp-1': 'muller-1', 'dhp-2': 'muller-2',
  'med-2': 'long-2', 'med-4': 'long-4', 'med-5': 'long-5',
  'ench-1': 'long-manual-1', 'ench-2': 'long-manual-2',
  'eccl-1': 'kjv-1', 'eccl-3': 'kjv-3', 'vj-myst': 'james-11', 'vj-sick': 'james-5',
};

/** Resolve only catalog-backed locations; untrusted links never select arbitrary content. */
export function readLibraryRoute(search: string): LibraryRoute {
  const params = new URLSearchParams(search);
  const ledger = params.has('ledger') ? params.get('ledger') || '1' : null;
  const book = getBook(params.get('book') || '');
  const chapterId = params.get('chapter');
  const chapter = chapterId !== null
    ? book?.chapters.find(c => c.id === chapterId || c.id === editionChapterIds[chapterId])
    : book?.chapters[0];
  if (book && chapter) {
    const passage = chapter.verses.flatMap(v => v.lines).find(p => p.id === params.get('passage'));
    const rawOffset = Number(params.get('offset') || 0);
    const offset = Number.isSafeInteger(rawOffset) && rawOffset >= 0 ? Math.min(rawOffset, passage?.text.length ?? 0) : 0;
    return {
      view: { name: 'reader', bookId: book.id, chapterId: chapter.id },
      ...(passage ? { anchor: { passageId: passage.id, offset } } : {}),
      ledger,
    };
  }
  const room = rooms.find(r => r.id === params.get('room'));
  return { view: room ? { name: 'room', roomId: room.id } : { name: 'atrium' }, ledger };
}

export function libraryRouteUrl({ view, anchor, ledger }: LibraryRoute): string {
  const params = new URLSearchParams();
  if (view.name === 'reader') {
    params.set('book', view.bookId);
    params.set('chapter', view.chapterId);
    if (anchor) {
      params.set('passage', anchor.passageId);
      if (anchor.offset > 0) params.set('offset', String(anchor.offset));
    }
  } else if (view.name === 'room') params.set('room', view.roomId);
  if (ledger !== null) params.set('ledger', ledger);
  return '/library' + (params.size ? '?' + params.toString() : '');
}
