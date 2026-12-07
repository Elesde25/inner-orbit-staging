'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import '../../public/preview-destination.css';
import { canApplyForFeatured, featuredEligibility, rotateFeaturedSlots, updateLowRatingStreak, type FeaturedGuide, type FeaturedPlacement, type FeaturedTermDays } from '@/lib/guide-featured-rotation';

const DAY = 86_400_000;
const STORAGE_KEY = 'io:034:featured-preview:v1';
const syntheticReviews = [{ rating: 5, status: 'published' as const }, { rating: 4, status: 'published' as const }];
function freshFixtures(now: number): FeaturedGuide[] {
  return [
    { guideId: 'guide-aurora', approved: true, reviews: syntheticReviews, previouslyQueued: true, queuedAt: now - 3 * DAY, lastFeaturedEndedAt: null, lastPlacement: null },
    { guideId: 'guide-river', approved: true, reviews: [{ rating: 4, status: 'published' }, { rating: 4, status: 'published' }], previouslyQueued: true, queuedAt: now - DAY, lastFeaturedEndedAt: null, lastPlacement: null },
    { guideId: 'guide-starlight', approved: true, reviews: [{ rating: 2, status: 'published' }, { rating: 3, status: 'published' }], previouslyQueued: true, queuedAt: now - 2 * DAY, lastFeaturedEndedAt: null, lastPlacement: null },
    { guideId: 'guide-newcomer', approved: true, reviews: syntheticReviews, previouslyQueued: false, queuedAt: null, lastFeaturedEndedAt: null, lastPlacement: null },
    { guideId: 'guide-cooldown', approved: true, reviews: syntheticReviews, previouslyQueued: false, queuedAt: null, lastFeaturedEndedAt: now - 10 * DAY, lastPlacement: { startedAt: now - 40 * DAY, endsAt: now - 10 * DAY, termDays: 30, runStartedAt: now - 40 * DAY } },
  ];
}
function initialPlacements(now: number): FeaturedPlacement[] {
  return [{ guideId: 'guide-aurora', slot: 1, startedAt: now - DAY, endsAt: now + 6 * DAY, termDays: 7, runStartedAt: now - DAY }];
}
const organicGuides = [
  { guideId: 'guide-meadow', name: 'Meadow · organic directory result', approach: 'Grounded reflection and mindful practice' },
  { guideId: 'guide-sky', name: 'Sky · organic directory result', approach: 'Creative inquiry and gentle journaling' },
];
const guideNames: Record<string, string> = {
  'guide-aurora': 'Aurora Vale', 'guide-river': 'River Sage', 'guide-starlight': 'Starlight Rowan',
  'guide-newcomer': 'Nova Sol', 'guide-cooldown': 'Juniper Moon',
};
const displayName = (id: string) => guideNames[id] || id;
const guideArt = ['/assets/destinations-v22/connections.webp','/assets/destinations-v22/journey.webp','/assets/destinations-v22/blueprint.webp'];
const averageRating = (guide: FeaturedGuide) => {
  const published = guide.reviews.filter(review => review.status === 'published');
  return published.length ? (published.reduce((sum, review) => sum + review.rating, 0) / published.length).toFixed(1) : 'Unrated';
};

export default function FeaturedGuidePreview() {
  const [now, setNow] = useState(0);
  const [termDays, setTermDays] = useState<FeaturedTermDays>(7);
  const [guides, setGuides] = useState<FeaturedGuide[]>([]);
  const [placements, setPlacements] = useState<FeaturedPlacement[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    queueMicrotask(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : null;
        if (parsed?.version === 1 && Array.isArray(parsed.guides) && Array.isArray(parsed.placements) && (parsed.termDays === 7 || parsed.termDays === 30)) {
          setGuides(parsed.guides as FeaturedGuide[]);
          setPlacements(parsed.placements as FeaturedPlacement[]);
          setTermDays(parsed.termDays);
        } else {
          setGuides(freshFixtures(currentTime));
          setPlacements(initialPlacements(currentTime));
        }
      } catch {
        setGuides(freshFixtures(currentTime));
        setPlacements(initialPlacements(currentTime));
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated || !now) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, guides, placements, termDays })); }
    catch { /* storage remains optional; the interface still states this is only a local preview */ }
  }, [hydrated, now, guides, placements, termDays]);

  const result = useMemo(() => rotateFeaturedSlots({ slotCount: 4, now, termDays, guides, currentPlacements: placements }), [termDays, guides, placements, now]);
  const statusFor = (guideId: string) => {
    const active = result.placements.find(item => item.guideId === guideId);
    if (active) return `Active · ends ${new Date(active.endsAt).toLocaleDateString('en-US', { timeZone: 'UTC' })}`;
    if (result.waitlistedGuideIds.includes(guideId)) return 'Queued · waiting for an eligible slot';
    const guide = guides.find(item => item.guideId === guideId)!;
    const eligibility = featuredEligibility({ ...guide, queuedAt: null }, now, termDays);
    if (!canApplyForFeatured(guide.reviews)) return `Not eligible · ${eligibility.reason}`;
    if (!eligibility.eligible && guide.lastPlacement?.termDays === 30) return `On cooldown · ${eligibility.reason}`;
    return eligibility.eligible ? 'Eligible · request a 7- or 30-day slot' : `Not eligible · ${eligibility.reason}`;
  };
  function requestSlot(guideId: string) {
    const guide = guides.find(item => item.guideId === guideId)!;
    const eligibility = featuredEligibility(guide, now, termDays);
    if (!eligibility.eligible) { setMessage(`${displayName(guideId)} cannot request a slot: ${eligibility.reason}`); return; }
    const queued = { ...guide, previouslyQueued: true, queuedAt: now };
    const nextGuides = guides.map(item => item.guideId === guideId ? queued : item);
    setGuides(nextGuides);
    const next = rotateFeaturedSlots({ slotCount: 4, now, termDays, guides: nextGuides, currentPlacements: placements });
    setPlacements(next.placements);
    setMessage(next.placements.some(item => item.guideId === guideId)
      ? `${termDays}-day slot selected.`
      : `${displayName(guideId)} added to the waitlist.`);
  }
  function resetPreview() {
    const currentTime = Date.now();
    setNow(currentTime);
    setTermDays(7);
    setGuides(freshFixtures(currentTime));
    setPlacements(initialPlacements(currentTime));
    setMessage('Placement selections reset.');
  }
  const adminFlags = guides.flatMap(guide => {
    const published = guide.reviews.filter(review => review.status === 'published');
    const average = published.length ? published.reduce((sum, review) => sum + review.rating, 0) / published.length : null;
    const streak = updateLowRatingStreak(now - 8 * DAY, average, now);
    return streak.flagForHumanReview ? [{ guide, average }] : [];
  });

  return <main className="io-destination">
    <header className="io-hero" style={{'--io-art': "url('/assets/destinations-v22/connections.webp')"} as React.CSSProperties}>
      <div className="io-wide">
        <Link className="io-brand" href="/#home"><span aria-hidden="true">✧</span> Inner Orbit</Link>
        <div className="io-intro"><p className="io-kicker">Spirit Guides · The directory</p><h1>Find your <em>guide.</em></h1>
          <p>Astrology, reflection, and ritual. Find a practitioner whose way of working feels right for you.</p>
          <div className="io-actions"><a className="io-control io-control--primary" href="#directory-heading">Explore the directory</a><a className="io-control" href="#request-heading">Try guide placement</a></div></div>
      </div>
    </header>
    <div className="io-wide io-content">
      {!hydrated ? <p className="io-note" role="status">Loading guides…</p> : <>
        <section aria-labelledby="directory-heading" className="io-panel io-panel--gold">
          <span className="io-kicker">Spirit Guides</span><h2 id="directory-heading">Featured Spirit Guides</h2>
          <p>Paid promotion · featured listings are separate from the directory below.</p>
          <div className="io-grid">{result.placements.map((placement, index) => <article key={`${placement.slot}-${placement.guideId}`} className="io-tile">
            <img src={guideArt[index % guideArt.length]} alt="" width={600} height={240} className="mb-4 aspect-[5/2] w-full rounded-xl object-cover"/>
            <span className="io-kicker">Featured guide · Slot {placement.slot}</span><h3>{displayName(placement.guideId)}</h3><p>{placement.termDays}-day term · {statusFor(placement.guideId)}</p>
          </article>)}</div>{!result.placements.length && <p>No active featured placements.</p>}
        </section>
        <section aria-labelledby="organic-heading" className="io-panel">
          <span className="io-kicker">Browse by practice</span><h2 id="organic-heading">Explore the directory</h2>
          <div className="io-grid">{organicGuides.map((guide, index) => <article key={guide.guideId} className="io-tile">
            <img src={guideArt[(index + 1) % guideArt.length]} alt="" width={600} height={200} className="mb-4 aspect-[3/1] w-full rounded-xl object-cover"/>
            <h3>{guide.name.split(' · ')[0]}</h3><p>{guide.approach}</p>
          </article>)}</div>
        </section>
        <section aria-labelledby="request-heading" className="io-panel">
          <span className="io-kicker">Guide studio</span><h2 id="request-heading">Request a featured slot</h2>
          <p>Choose a 7- or 30-day placement.</p>
          <label className="io-actions">Requested term <select className="io-control" value={termDays} onChange={event => setTermDays(Number(event.target.value) as FeaturedTermDays)}><option value={7}>7 days</option><option value={30}>30 days</option></select></label>
          <p role="status" aria-live="polite" className="io-message">{message}</p>
          <div className="io-grid">{guides.map(guide => <article key={guide.guideId} className="io-tile">
            <h3>{displayName(guide.guideId)}</h3><p className="io-subtle">Rating: {averageRating(guide)}</p><p>{statusFor(guide.guideId)}</p>
            <button className="io-control" disabled={!featuredEligibility(guide, now, termDays).eligible} onClick={() => requestSlot(guide.guideId)}>Request featured slot</button>
          </article>)}</div>
          <div className="io-actions"><button className="io-control" onClick={resetPreview}>Reset selections</button></div>
        </section>
        <details className="io-panel">
          <summary className="io-control">Ratings review</summary>
          <section aria-labelledby="admin-heading" className="mt-5">
            <h2 id="admin-heading">Ratings flagged for review</h2><p>Ratings below three stars for more than seven days appear here.</p>
            {adminFlags.length ? adminFlags.map(({ guide, average }) => <article key={guide.guideId} className="io-tile"><h3>{displayName(guide.guideId)}</h3><p>Published rating {average?.toFixed(2)} · below 3 stars for more than seven days.</p></article>) : <p>No review flags.</p>}
          </section>
        </details>
      </>}
    </div>
  </main>;
}
