import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { booksInRoom, getRoom } from '../data/library';
import { WONDER_LANTERN_WHISPERS } from '../data/wonder';
import type { LibraryStore } from '../hooks/useLibraryStore';
import type { RoomId } from '../data/types';
import Starfield from './Starfield';
import BookCover from './BookCover';
import { playWonderEffect } from './WonderAudio';

interface Props {
  roomId: RoomId;
  store: LibraryStore;
  onBack?: () => void;
  onOpenBook?: (bookId: string) => void;
  onOpenChapter: (bookId: string, chapterId: string) => void;
}

const WONDER_THEMES = [
  { id: 'all', label: 'All Reading Nooks' },
  { id: 'Joy', label: 'Joy & Play' },
  { id: 'Mindfulness', label: 'Sensory Calm' },
  { id: 'Empathy', label: 'Kindness & Comfort' },
  { id: 'Calm', label: 'Gentle Letting Go' },
] as const;

const LANTERN_POSITIONS = [
  { left: '8%', drop: 30, delay: '0s' },
  { left: '34%', drop: 54, delay: '0.9s' },
  { left: '63%', drop: 38, delay: '1.7s' },
  { left: '86%', drop: 58, delay: '0.4s' },
];

export default function RoomView({ roomId, store, onBack, onOpenBook, onOpenChapter }: Props) {
  const room = getRoom(roomId);
  const { store: s } = store;
  const books = booksInRoom(roomId);
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState<string>('all');
  const [status, setStatus] = useState<'all' | 'readable' | 'forthcoming'>('all');
  const [activeLantern, setActiveLantern] = useState<number>(0);

  const motionOff =
    s.readerPrefs.motionSafe ||
    s.atmosphere === 'minimal' ||
    (typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const subjects = useMemo(() => ['all', ...Array.from(new Set(books.flatMap((b) => b.subjects)))], [books]);
  const filtered = books.filter((b) => {
    if (subject !== 'all' && !b.subjects.includes(subject)) return false;
    if (status === 'readable' && b.chapters.length === 0) return false;
    if (status === 'forthcoming' && b.chapters.length > 0) return false;
    if (q.trim()) {
      const t = (b.title + b.author + b.tradition + b.description + b.themes.join(' ')).toLowerCase();
      if (!t.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  if (roomId === 'wonder') {
    const activeWhisper = WONDER_LANTERN_WHISPERS[activeLantern] ?? WONDER_LANTERN_WHISPERS[0];
    const wonderFiltered = books.filter((b) => {
      if (subject === 'all') return true;
      return b.subjects.includes(subject) || b.themes.some((t) => t.toLowerCase().includes(subject.toLowerCase()));
    });

    return (
      <div className="wonder-sanctuary relative isolate min-h-screen overflow-hidden">
        {/* Enchanted woodland sanctuary backdrop */}
        <div className="fixed inset-0 -z-10">
          <img src={room.image} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070b18]/72 via-[#090d1a]/56 to-[#070614]" />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 18%, rgba(246,184,104,0.24), transparent 62%)' }} />
        </div>
        <Starfield atmosphere={s.atmosphere} density={0.85} />

        {/* Soft woodland fireflies */}
        {!motionOff && (
          <div className="wonder-fireflies pointer-events-none fixed inset-0 -z-5 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="wonder-firefly"
                style={{
                  left: `${6 + ((i * 7.1) % 88)}%`,
                  top: `${16 + ((i * 13.7) % 72)}%`,
                  animationDelay: `${(i * 0.65) % 5}s`,
                  animationDuration: `${5.5 + (i % 4) * 1.4}s`,
                }}
              />
            ))}
          </div>
        )}

        <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 sm:pt-24">
          {onBack && <button onClick={onBack} className="glass inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#f6b868]/35 px-4 py-2 text-xs font-semibold text-[#f7dd9a] transition hover:bg-[#f6b868]/15">
            <ArrowLeft size={14} /> Grand Atrium
          </button>}

          {/* Hero + Hanging Celestial Lanterns */}
          <section className="animate-rise mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#f6b868]/40 bg-[#f6b868]/12 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f9dfa2]">
                <Sparkles size={12} /> Tree of Wisdom · Children’s Sanctuary
              </div>
              <h1 className="font-display mt-3 text-4xl font-semibold leading-tight text-[#fdf6e3] sm:text-6xl">
                {room.name}
              </h1>
              <p className="font-display mt-1.5 text-xl italic text-[#f6b868] sm:text-2xl">{room.subtitle}</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e4d7bc] sm:text-[15.5px]">
                {room.description}
              </p>
              <p className="font-display mt-2.5 text-[15px] italic text-[#b9ae95]">“{room.motto}”</p>
            </div>

            {/* Interactive Hanging Celestial Lanterns Panel */}
            <div className="wonder-lantern-bough glass relative overflow-hidden rounded-3xl border border-[#f6b868]/35 bg-[#110c21]/75 p-5 shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#f6b868]">
                  Celestial Lanterns
                </span>
                <span className="text-[11px] text-[#b9ae95]">Tap a lantern to listen</span>
              </div>

              {/* Hanging lanterns row */}
              <div className="relative mt-2 h-28 w-full">
                {/* Soft woodland branch curve */}
                <svg viewBox="0 0 360 32" className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full opacity-55" aria-hidden="true">
                  <path d="M 4 14 Q 100 2, 190 12 T 356 8" stroke="#c89a52" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                </svg>
                {WONDER_LANTERN_WHISPERS.map((lantern, idx) => {
                  const pos = LANTERN_POSITIONS[idx] ?? LANTERN_POSITIONS[0];
                  const isActive = idx === activeLantern;
                  return (
                    <button
                      key={lantern.id}
                      type="button"
                      onClick={() => {
                        setActiveLantern(idx);
                        playWonderEffect('lantern-chime');
                      }}
                      aria-pressed={isActive}
                      aria-label={`Light ${lantern.label}`}
                      className={`wonder-lantern-btn group absolute top-2 flex -translate-x-1/2 flex-col items-center focus:outline-none ${
                        motionOff ? '' : 'wonder-lantern-sway'
                      }`}
                      style={{ left: pos.left, animationDelay: pos.delay }}
                    >
                      <span
                        className="block w-px bg-gradient-to-b from-[#d8a75d] to-[#f6c978]"
                        style={{ height: pos.drop }}
                      />
                      <span
                        className={`relative flex h-11 w-9 items-center justify-center rounded-xl border transition-all duration-300 ${
                          isActive
                            ? 'scale-110 border-[#ffe7a6] bg-gradient-to-b from-[#ffe7a3] via-[#f6b868] to-[#c97622] text-[#2a1503] shadow-[0_0_26px_rgba(246,184,104,0.85)]'
                            : 'border-[#f6b868]/50 bg-[#2a1c12]/80 text-[#f6c978] hover:scale-105 hover:border-[#ffe7a6] hover:shadow-[0_0_16px_rgba(246,184,104,0.5)]'
                        }`}
                      >
                        <span className="h-3.5 w-3.5 rounded-full bg-[#fff6d6]/90 shadow-[0_0_10px_#fff2b2]" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Lantern Whisper */}
              <div className="mt-2 rounded-2xl border border-[#f6b868]/25 bg-black/35 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7dd9a]">
                    {activeWhisper.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenChapter(activeWhisper.bookId, 'story')}
                    className="rounded-full bg-[#f6b868]/20 px-3 py-1 text-[11px] font-semibold text-[#ffe3a3] transition hover:bg-[#f6b868]/35"
                  >
                    Open Story →
                  </button>
                </div>
                <p className="font-display mt-1.5 text-[17px] italic leading-snug text-[#fdf6e3]">
                  {activeWhisper.whisper}
                </p>
              </div>
            </div>
          </section>

          {/* Cozy Theme Filter Pills */}
          <section className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filter reading nooks by theme">
            {WONDER_THEMES.map((t) => {
              const active = subject === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubject(t.id)}
                  className={`min-h-[42px] rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'border-[#f6b868] bg-gradient-to-r from-[#c4832c] to-[#f4cf7a] text-[#1a1030] shadow-[0_0_18px_rgba(246,184,104,0.35)]'
                      : 'border-[#f6b868]/30 bg-[#0f0b1d]/75 text-[#e6d8b9] hover:border-[#f6b868]/60 hover:text-[#fdf6e3]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </section>

          {/* 4 Cozy Reading Nooks */}
          <section className="mt-6 grid gap-6 md:grid-cols-2" aria-label="Reading Nooks">
            {wonderFiltered.map((b, i) => {
              const savedProgress = s.progress[b.id];
              const prog = b.chapters.some(chapter => chapter.id === savedProgress?.chapterId) ? savedProgress : undefined;
              const pageCount = b.illustratedPages?.length ?? 10;
              const nook = b.readingNook;
              return (
                <article
                  key={b.id}
                  className="animate-rise wonder-nook-card glass group relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-[#f6b868]/30 bg-[#100b20]/78 p-5 transition hover:-translate-y-1 hover:border-[#f6b868]/65 hover:shadow-[0_18px_45px_rgba(0,0,0,0.45)] sm:flex-row sm:p-6"
                  style={{ animationDelay: `${i * 75}ms` }}
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-25 blur-3xl"
                    style={{ background: nook?.accent ?? '#f6b868' }}
                  />

                  <button
                    type="button"
                    onClick={() => onOpenChapter(b.id, prog?.chapterId ?? b.chapters[0].id)}
                    className="mx-auto shrink-0 transition group-hover:-translate-y-1 sm:mx-0"
                    aria-label={`Read ${b.title}`}
                  >
                    <BookCover bookId={b.id} cover={b.cover} title={b.title} author={b.author} size="md" status={b.status} />
                  </button>

                  <div className="relative flex min-w-0 flex-1 flex-col text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                      {nook && (
                        <span
                          className="rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em]"
                          style={{
                            borderColor: `${nook.accent}66`,
                            backgroundColor: `${nook.accent}1f`,
                            color: '#fdf3dc',
                          }}
                        >
                          {nook.name}
                        </span>
                      )}
                      <span className="rounded-full bg-[#8fd6a0]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a7e6b6]">
                        {b.ageRange ?? 'Ages 4–8'} · {pageCount} pages
                      </span>
                    </div>

                    <h2 className="font-display mt-2 text-2xl font-semibold text-[#fdf6e3] sm:text-[27px]">
                      {b.title}
                    </h2>
                    <p className="text-xs text-[#b9ae95]">
                      By {b.author} · {b.tradition}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#dfd2b6]">
                      {b.description}
                    </p>

                    {nook && (
                      <div className="mt-3 inline-flex items-center justify-center gap-1.5 self-center rounded-full border border-[#f6b868]/30 bg-black/30 px-3 py-1 text-[11px] font-medium text-[#f9dfa2] sm:self-start">
                        <Sparkles size={12} className="shrink-0 text-[#f6b868]" />
                        <span>Interactive: {nook.featureLabel}</span>
                      </div>
                    )}

                    {prog && (
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] text-[#b9ae95]">
                          <span>{prog.chapterTitle}</span>
                          <span>{Math.round(prog.percent * 100)}%</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#c4832c] to-[#f9dfa2]"
                            style={{ width: `${Math.round(prog.percent * 100)}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap justify-center gap-2.5 pt-1 sm:mt-auto sm:justify-start">
                      <button
                        type="button"
                        onClick={() => onOpenChapter(b.id, prog?.chapterId ?? b.chapters[0].id)}
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#c4832c] to-[#f4cf7a] px-5 py-2.5 text-sm font-bold text-[#1a1030] shadow-[0_0_20px_rgba(246,184,104,0.3)] transition hover:brightness-110"
                      >
                        <BookOpen size={15} />
                        <span>{prog ? 'Continue Storybook' : 'Read Storybook'}</span>
                      </button>
                      {onOpenBook && <button
                        type="button"
                        onClick={() => onOpenBook?.(b.id)}
                        className="inline-flex min-h-[46px] items-center rounded-full border border-[#f6b868]/40 bg-black/25 px-4 py-2.5 text-xs font-semibold text-[#f7dd9a] transition hover:bg-[#f6b868]/15"
                      >
                        Family Guide
                      </button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <img src={room.image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060312]/78 via-[#060312]/62 to-[#060312]" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 20%, ${room.glow}, transparent 60%)` }} />
      </div>
      <Starfield atmosphere={s.atmosphere} density={0.9} />

      <main className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pt-24">
        <button onClick={onBack} className="glass flex items-center gap-1.5 rounded-full px-4 py-2 text-xs text-[#e8c476] transition hover:bg-[#e8c476]/10">
          <ArrowLeft size={14} /> Grand Atrium
        </button>

        <section className="animate-rise mt-6 max-w-3xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: room.accent }}>Inner Orbit · Celestial Library</div>
          <h1 className="font-display mt-2 text-4xl font-semibold leading-tight text-[#fdf6e3] sm:text-6xl">{room.name}</h1>
          <p className="font-display mt-1 text-xl italic" style={{ color: room.accent }}>{room.subtitle}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#d8cdb4] sm:text-[15px]">{room.description}</p>
          <p className="font-display mt-2 text-[15px] italic text-[#a89a7c]">“{room.motto}”</p>
        </section>

        {/* catalog controls */}
        <section className="glass mt-8 rounded-2xl p-3 sm:p-4" aria-label="Catalog controls">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <label className="flex flex-1 items-center gap-2 rounded-xl border border-[#e8c476]/25 bg-black/40 px-3.5 py-2.5">
              <Search size={16} className="shrink-0 text-[#e8c476]" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search within ${room.name}…`} className="w-full bg-transparent text-sm text-[#fdf6e3] outline-none placeholder:text-[#8a7c5c]" aria-label={`Search within ${room.name}`} />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-[#8a7c5c]"><SlidersHorizontal size={13} /> Subject</span>
              <select value={subject} onChange={(e) => setSubject(e.target.value)} className="rounded-lg border border-white/12 bg-black/50 px-2.5 py-2 text-xs text-[#d8cdb4] outline-none" aria-label="Filter by subject">
                {subjects.map((t) => (<option key={t} value={t}>{t === 'all' ? 'All subjects' : t}</option>))}
              </select>
              <div className="flex overflow-hidden rounded-lg border border-white/12" role="group" aria-label="Filter by availability">
                {(['all', 'readable'] as const).map((v) => (
                  <button key={v} onClick={() => setStatus(v)} className={`px-3 py-2 text-xs capitalize transition ${status === v ? 'bg-[#e8c476]/25 text-[#f7dd9a]' : 'text-[#a89a7c] hover:bg-white/5'}`}>{v === 'all' ? 'All' : v}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-2 px-1 text-[11px] text-[#8a7c5c]">{filtered.length} of {books.length} volumes · {filtered.reduce((n, b) => n + b.chapters.length, 0)} readings shown</div>
        </section>

        {/* shelves */}
        <section className="mt-6 space-y-4" aria-label="Catalog">
          {filtered.length === 0 && (
            <div className="glass rounded-2xl p-8 text-center">
              <p className="font-display text-xl italic text-[#a89a7c]">No volumes answer to that seeking.</p>
              <button onClick={() => { setQ(''); setSubject('all'); setStatus('all'); }} className="mt-3 rounded-full border border-[#e8c476]/40 px-4 py-1.5 text-xs text-[#e8c476]">Clear filters</button>
            </div>
          )}
          {filtered.map((b, i) => {
            const savedProgress = s.progress[b.id];
            const prog = b.chapters.some(chapter => chapter.id === savedProgress?.chapterId) ? savedProgress : undefined;
            const readable = b.chapters.length > 0;
            return (
              <article key={b.id} className="animate-rise glass group flex flex-col gap-4 rounded-2xl p-4 transition hover:border-[#e8c476]/50 sm:flex-row sm:gap-6 sm:p-5" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
                <button onClick={() => onOpenBook?.(b.id)} className="mx-auto shrink-0 transition group-hover:-translate-y-1 sm:mx-0" aria-label={`View details of ${b.title}`}>
                  <BookCover bookId={b.id} cover={b.cover} title={b.title} author={b.author} size="md" status={b.status} />
                </button>
                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${readable ? 'bg-[#8fd6a0]/15 text-[#8fd6a0]' : 'border border-white/15 text-[#8a7c5c]'}`}>
                      {readable ? `${b.chapters.length} readings` : 'Awaiting content'}
                    </span>
                    {b.edition.contentType === 'original' && <span className="rounded-full bg-[#c9a8ff]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#c9a8ff]">Inner Orbit original</span>}
                    {b.edition.contentType === 'public-domain' && <span title="U.S. public-domain basis; verify territory, source transcription, and artwork before distribution." className="rounded-full bg-[#7fb8ff]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#7fb8ff]">Rights review</span>}
                  </div>
                  <h2 className="font-display mt-1.5 text-2xl font-semibold text-[#fdf6e3] sm:text-[26px]">{b.title}</h2>
                  <p className="text-xs text-[#a89a7c]">{b.author} · {b.tradition}</p>
                  <p className="mx-auto mt-2 line-clamp-3 max-w-2xl text-[13px] leading-relaxed text-[#c9bda0] sm:mx-0">{b.description}</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                    {b.subjects.map((t) => (<span key={t} className="rounded-full border border-white/10 px-2 py-0.5 text-[11px] text-[#a89a7c]">{t}</span>))}
                  </div>
                  {prog && readable && (
                    <div className="mx-auto mt-2 h-1 max-w-md overflow-hidden rounded-full bg-white/10 sm:mx-0">
                      <div className="h-full bg-gradient-to-r from-[#8a5a1c] to-[#f7dd9a]" style={{ width: `${Math.round(prog.percent * 100)}%` }} />
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {readable ? (
                      <>
                        <button onClick={() => onOpenChapter(b.id, prog?.chapterId ?? b.chapters[0].id)} className="rounded-full bg-gradient-to-r from-[#8a5a1c] to-[#c99a3f] px-5 py-2 text-[13px] font-semibold text-[#120b2e] transition hover:brightness-110">
                          {prog ? `Resume · ${prog.chapterTitle}` : `Begin · ${b.chapters[0].title}`}
                        </button>
                        <button onClick={() => onOpenBook?.(b.id)} className="rounded-full border border-[#e8c476]/40 px-5 py-2 text-[13px] text-[#e8c476] transition hover:bg-[#e8c476]/10">Details & contents</button>
                      </>
                    ) : (
                      <button onClick={() => onOpenBook?.(b.id)} className="rounded-full border border-white/20 px-5 py-2 text-[13px] text-[#c9bda0] transition hover:border-[#e8c476]/40 hover:text-[#f7dd9a]">Preview entry (no text yet)</button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
