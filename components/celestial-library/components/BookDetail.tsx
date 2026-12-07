import { X, Play, BookOpen, ScrollText, Link2, ShieldCheck, Clock } from 'lucide-react';
import { getBook, getRoom } from '../data/library';
import { bookCompanions, firstGuidePassageId } from '../data/companions';
import type { LibraryStore } from '../hooks/useLibraryStore';
import type { PassageAnchor } from '../data/types';
import RotatableBook from './RotatableBook';

interface Props {
  bookId: string;
  store: LibraryStore;
  onClose: () => void;
  onRead: (bookId: string, chapterId: string, page?: number, direct?: boolean, anchor?: PassageAnchor) => void;
  onOpenBook: (bookId: string) => void;
}

export default function BookDetail({ bookId, store, onClose, onRead, onOpenBook }: Props) {
  const book = getBook(bookId);
  const { store: s } = store;
  if (!book) return null;
  const room = getRoom(book.roomId);
  const savedProgress = s.progress[book.id];
  const prog = book.chapters.some(chapter => chapter.id === savedProgress?.chapterId) ? savedProgress : undefined;
  const readable = book.chapters.length > 0;
  const companion = bookCompanions[book.id];
  const currentChapterIndex = Math.max(0, book.chapters.findIndex((chapter) => chapter.id === prog?.chapterId));
  const visibleGuides = companion?.guides.filter((guide) => s.readerPrefs.spoilerPreference === 'show-all' || book.chapters.findIndex((chapter) => chapter.id === guide.chapterId) <= currentChapterIndex).sort((a, b) => book.chapters.findIndex((chapter) => chapter.id === a.chapterId) - book.chapters.findIndex((chapter) => chapter.id === b.chapterId)) ?? [];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div className="glass ornate-frame flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-28 shrink-0 overflow-hidden sm:h-36">
          <img src={room.image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0722] via-[#0b0722]/60 to-transparent" />
          <button onClick={onClose} className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/50 p-2 text-white backdrop-blur" aria-label="Close book details"><X size={16} /></button>
          <div className="absolute bottom-2 left-5 text-[11px] uppercase tracking-[0.25em]" style={{ color: room.accent }}>{room.name} · {room.subtitle}</div>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center gap-3">
              <RotatableBook book={book} opening={false} compact motion={s.atmosphere==='full' && !s.readerPrefs.motionSafe && !(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)} />
              <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-widest ${book.status === 'forthcoming' ? 'border border-white/20 text-[#a89a7c]' : book.status === 'complete' ? 'bg-[#8fd6a0]/20 text-[#8fd6a0]' : 'bg-[#e8c476]/20 text-[#f7dd9a]'}`}>
                {book.status === 'forthcoming' ? 'Awaiting content' : book.status === 'complete' ? '● Complete' : '◐ Curated selection'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-3xl font-semibold leading-tight text-[#fdf6e3] sm:text-4xl">{book.title}</h2>
              <p className="mt-1 text-sm text-[#a89a7c]">{book.author}</p>
              <p className="mt-1 text-xs italic text-[#8a7c5c]">{book.tradition}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#d8cdb4]">{book.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {book.subjects.map((t) => (<span key={t} className="rounded-full border border-[#e8c476]/30 px-2.5 py-0.5 text-[11px] text-[#e8c476]">{t}</span>))}
                {book.themes.slice(0, 4).map((t) => (<span key={t} className="rounded-full border border-white/12 px-2.5 py-0.5 text-[11px] text-[#a89a7c]">{t}</span>))}
              </div>
              {prog ? (
                <div className="mt-3 flex items-center gap-2 text-xs text-[#a89a7c]">
                  <Clock size={13} /> Resume: {prog.chapterTitle} · {Math.round(prog.percent * 100)}%
                  <button onClick={() => onRead(book.id, prog.chapterId)} className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#e8c476]/20 px-3 py-1 font-medium text-[#f7dd9a] transition hover:bg-[#e8c476]/35"><Play size={12} /> Resume</button>
                </div>
              ) : book.readerMode === 'illustrated' && readable ? (
                <div className="mt-4">
                  <button onClick={() => onRead(book.id, book.chapters[0].id)} className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#c4832c] to-[#f4cf7a] px-5 py-2 text-sm font-bold text-[#1a1030] shadow-[0_0_20px_rgba(246,184,104,0.3)] transition hover:brightness-110">
                    <BookOpen size={15} /> Open Illustrated Storybook
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {companion && (
            <section className="mt-6 rounded-2xl border border-[#e8c476]/25 bg-black/30 p-4 sm:p-5" aria-labelledby="reading-companion-title">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 id="reading-companion-title" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#e8c476]"><BookOpen size={13} /> The Essence Reading Companion</h3>
                  <p className="mt-1 text-[11px] text-[#a89a7c]">Inner Orbit summaries and interpretations · separate from the source text or translation.</p>
                </div>
                <div className="shrink-0" role="group" aria-label="Spoiler preference">
                  <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#8a7c5c]">Spoiler preference</span>
                  <div className="flex gap-1 rounded-full border border-white/10 p-1">
                    <button type="button" aria-pressed={s.readerPrefs.spoilerPreference === 'avoid-ahead'} onClick={() => store.setReaderPrefs({ spoilerPreference: 'avoid-ahead' })} className={`rounded-full px-3 py-1.5 text-[11px] transition ${s.readerPrefs.spoilerPreference === 'avoid-ahead' ? 'bg-[#e8c476] text-[#1a1030]' : 'text-[#c9bda0] hover:bg-white/5'}`}>Hide ahead</button>
                    <button type="button" aria-pressed={s.readerPrefs.spoilerPreference === 'show-all'} onClick={() => store.setReaderPrefs({ spoilerPreference: 'show-all' })} className={`rounded-full px-3 py-1.5 text-[11px] transition ${s.readerPrefs.spoilerPreference === 'show-all' ? 'bg-[#e8c476] text-[#1a1030]' : 'text-[#c9bda0] hover:bg-white/5'}`}>Show all</button>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#fdf6e3]">Central meaning · Inner Orbit summary</h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#d8cdb4]">{companion.centralMeaning}</p>
                </div>
                <div>
                  <h4 className="font-display text-lg font-semibold text-[#fdf6e3]">Historical context</h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#d8cdb4]">{companion.historicalContext}</p>
                  {companion.source && <a className="mt-2 inline-flex text-xs text-[#f7dd9a] underline decoration-[#e8c476]/40 underline-offset-4" href={companion.source.href} target="_blank" rel="noreferrer">Context source: {companion.source.label}</a>}
                </div>
              </div>
              <div className="mt-4">
                <h4 className="font-display text-lg font-semibold text-[#fdf6e3]">Important interpretations</h4>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {companion.perspectives.map((perspective) => <div key={perspective.label} className="rounded-xl border border-white/10 bg-black/25 p-3"><div className="text-[10px] font-semibold uppercase tracking-widest text-[#e8c476]">{perspective.label}</div><p className="mt-1 text-xs leading-relaxed text-[#c9bda0]">{perspective.text}</p></div>)}
                </div>
              </div>
              <div className="mt-4">
                <h4 className="font-display text-lg font-semibold text-[#fdf6e3]">Chapter summaries and passage notes</h4>
                <p className="mt-1 text-xs text-[#a89a7c]">Summaries condense each linked chapter. Passage notes explain a focus for reading; neither replaces the cited edition.</p>
                {visibleGuides.length ? <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {visibleGuides.map((guide) => {
                    const chapter = book.chapters.find((item) => item.id === guide.chapterId);
                    if (!chapter) return null;
                    const passageId = firstGuidePassageId(chapter);
                    return <article key={guide.chapterId} className="rounded-xl border border-[#e8c476]/15 bg-black/25 p-3"><h5 className="font-display text-[15px] font-semibold text-[#f7dd9a]">{chapter.title}</h5><p className="mt-1 text-xs leading-relaxed text-[#d8cdb4]"><strong className="text-[#fdf6e3]">Summary:</strong> {guide.summary}</p><p className="mt-1 text-xs leading-relaxed text-[#c9bda0]"><strong className="text-[#f7dd9a]">Passage focus:</strong> {guide.passageFocus}</p>{chapter.citations?.length ? <nav aria-label={`Sources for ${chapter.title}`} className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#e8c476]">{chapter.citations.map((citation) => <a key={citation.url} href={citation.url} target="_blank" rel="noopener noreferrer" className="underline decoration-current/40 underline-offset-2 hover:decoration-current">{citation.title} ↗</a>)}</nav> : null}<button type="button" onClick={() => onRead(book.id, chapter.id, undefined, true, passageId ? { passageId, offset: 0 } : undefined)} className="mt-2 rounded-full border border-[#e8c476]/30 px-3 py-1 text-[11px] text-[#f7dd9a] transition hover:bg-[#e8c476]/10">Open source passage</button></article>;
                  })}
                </div> : <p className="mt-2 rounded-lg border border-dashed border-white/10 p-3 text-xs text-[#a89a7c]">Chapter notes begin with your current reading. Choose “Show all” to reveal notes for later chapters.</p>}
              </div>
            </section>
          )}

          {/* TOC */}
          <div className="mt-6">
            <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#e8c476]"><ScrollText size={13} /> {readable ? `Contents · ${book.chapters.length} readings` : 'Contents'} {book.pagesEstimate && <span className="font-normal normal-case text-[#8a7c5c]">— {book.pagesEstimate}</span>}</h3>
            {readable ? (
              <div className="mt-2.5 space-y-2">
                {book.chapters.map((c, i) => {
                  const isCurrent = prog?.chapterId === c.id;
                  return (
                    <button key={c.id} onClick={() => onRead(book.id, c.id)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${isCurrent ? 'border-[#e8c476]/60 bg-[#e8c476]/10' : 'border-white/8 bg-black/25 hover:border-[#e8c476]/40 hover:bg-[#e8c476]/5'}`}>
                      <span className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e8c476]/40 text-sm text-[#f7dd9a]">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-display block truncate text-[16px] font-semibold text-[#fdf6e3]">{c.title}</span>
                        <span className="block truncate text-xs text-[#a89a7c]">{c.subtitle ?? c.sourceLabel}{c.livingPage ? ' · ✦ Living Page' : ''}</span>
                      </span>
                      <BookOpen size={16} className="shrink-0 text-[#e8c476]" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2.5 rounded-xl border border-dashed border-white/15 bg-black/25 p-5 text-center">
                <p className="font-display text-lg italic text-[#a89a7c]">This volume still sleeps in the vaults.</p>
                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#8a7c5c]">No readable content yet — this entry is an honest placeholder, never a false promise. Verified public-domain or original text will appear here with full Essence layers. Explore the related works below meanwhile.</p>
              </div>
            )}
          </div>

          {/* rights registry */}
          <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
            <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#8a7c5c]"><ShieldCheck size={13} /> Content rights registry</h3>
            <dl className="mt-2.5 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
              <div><dt className="text-[#8a7c5c]">Work</dt><dd className="text-[#d8cdb4]">{book.title} — {book.author}</dd></div>
              {book.edition.translator && <div><dt className="text-[#8a7c5c]">Translator</dt><dd className="text-[#d8cdb4]">{book.edition.translator}</dd></div>}
              <div><dt className="text-[#8a7c5c]">Edition</dt><dd className="text-[#d8cdb4]">{book.edition.edition}</dd></div>
              <div><dt className="text-[#8a7c5c]">Source</dt><dd className="text-[#d8cdb4]">{book.edition.source}</dd></div>
              <div><dt className="text-[#8a7c5c]">Rights</dt><dd className="text-[#d8cdb4]">{book.edition.rights}</dd></div>
              <div><dt className="text-[#8a7c5c]">Completeness</dt><dd className="text-[#d8cdb4]">{book.edition.completeness}</dd></div>
            </dl>
          </div>

          {/* related */}
          {book.related.length > 0 && (
            <div className="mt-6">
              <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#e8c476]"><Link2 size={13} /> Cross-library connections</h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {book.related.map((r) => {
                  const rb = getBook(r.bookId);
                  if (!rb) return null;
                  return (
                    <button key={r.bookId} onClick={() => onOpenBook(r.bookId)} className="rounded-xl border border-white/8 bg-black/25 p-3 text-left transition hover:border-[#e8c476]/40 hover:bg-[#e8c476]/5">
                      <div className="font-display text-[15px] font-semibold text-[#fdf6e3]">{rb.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#a89a7c]">{rb.author}</div>
                      <div className="mt-1.5 text-xs italic leading-snug text-[#8a7c5c]">Why: {r.reason}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
