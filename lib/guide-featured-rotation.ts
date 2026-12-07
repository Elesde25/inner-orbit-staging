// IO-034 local domain rules for paid featured-guide placement. No billing, jobs,
// persistence, publication workflow, or public result mutation is performed here.
export const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_FEATURED_SLOTS = 5;
export const MIN_FEATURED_SLOTS = 4;
export const MAX_CONTINUOUS_MS = 30 * DAY_MS;
export const FULL_TERM_COOLDOWN_MS = 14 * DAY_MS;
export type FeaturedTermDays = 7 | 30;

export interface FeaturedReview { rating: number; status: 'published' | 'draft' | 'hidden' }
export interface FeaturedPlacement {
  guideId: string;
  slot: number;
  startedAt: number;
  endsAt: number;
  termDays: FeaturedTermDays;
  runStartedAt: number;
}
export interface FeaturedGuide {
  guideId: string;
  approved: boolean;
  reviews: FeaturedReview[];
  /** True only for an application already waiting for an available slot. */
  previouslyQueued: boolean;
  queuedAt: number | null;
  lastFeaturedEndedAt: number | null;
  lastPlacement: Pick<FeaturedPlacement, 'startedAt' | 'endsAt' | 'termDays' | 'runStartedAt'> | null;
}
export interface FeaturedRotationResult {
  placements: FeaturedPlacement[];
  waitlistedGuideIds: string[];
}

export function publishedRatingAverage(reviews: FeaturedReview[]): number | null {
  const ratings = reviews.filter(review => review.status === 'published' && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5).map(review => review.rating);
  return ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : null;
}

export function canApplyForFeatured(reviews: FeaturedReview[]): boolean {
  const average = publishedRatingAverage(reviews);
  return average !== null && average >= 4;
}

function termEnd(now: number, days: FeaturedTermDays): number {
  return now + days * DAY_MS;
}

function canStartTerm(guide: FeaturedGuide, now: number, termDays: FeaturedTermDays): { allowed: boolean; runStartedAt: number } {
  const prior = guide.lastPlacement;
  if (!prior) return { allowed: true, runStartedAt: now };
  // A fresh application must be placed in the queue after the prior term ends;
  // an old waitlist row cannot silently renew an expired paid placement.
  if (guide.queuedAt === null || guide.queuedAt < prior.endsAt || guide.queuedAt > now) return { allowed: false, runStartedAt: now };
  if (prior.termDays === 30 && now < prior.endsAt + FULL_TERM_COOLDOWN_MS) return { allowed: false, runStartedAt: now };
  // An immediately adjacent term is a continuation, not a way around the 30-day cap.
  const continues = now <= prior.endsAt;
  const runStartedAt = continues ? prior.runStartedAt : now;
  return { allowed: termEnd(now, termDays) <= runStartedAt + MAX_CONTINUOUS_MS, runStartedAt };
}

export function featuredEligibility(guide: FeaturedGuide, now: number, termDays: FeaturedTermDays): { eligible: boolean; reason: string } {
  if (!guide.approved) return { eligible: false, reason: 'Only approved guides can apply.' };
  if (!canApplyForFeatured(guide.reviews)) return { eligible: false, reason: 'Requires a published review average of at least 4.0.' };
  if (guide.queuedAt !== null) return { eligible: false, reason: guide.previouslyQueued ? 'Already queued or active.' : 'Application already pending.' };
  const { allowed } = canStartTerm(guide, now, termDays);
  if (!allowed) {
    const prior = guide.lastPlacement;
    if (prior?.termDays === 30 && now < prior.endsAt + FULL_TERM_COOLDOWN_MS) return { eligible: false, reason: `On cooldown until ${new Date(prior.endsAt + FULL_TERM_COOLDOWN_MS).toISOString()}.` };
    return { eligible: false, reason: 'The requested term would exceed the 30-day continuous placement cap.' };
  }
  return { eligible: true, reason: 'Eligible for the selected term.' };
}

/**
 * Fill configured paid slots from an explicit application queue. Existing paid
 * terms remain through their end even if ratings fall; expired terms are never
 * automatically renewed. Featured results are returned separately from organic
 * results by design. No money is collected or inferred by this planner.
 */
export function rotateFeaturedSlots(input: {
  slotCount: number;
  now: number;
  termDays: FeaturedTermDays;
  guides: FeaturedGuide[];
  currentPlacements: FeaturedPlacement[];
}): FeaturedRotationResult {
  const { slotCount, now, termDays } = input;
  if (!Number.isInteger(slotCount) || slotCount < MIN_FEATURED_SLOTS || slotCount > MAX_FEATURED_SLOTS) throw new Error('Featured slot count must be 4 or 5.');
  if (termDays !== 7 && termDays !== 30) throw new Error('Featured terms are 7 or 30 days.');
  const placements = input.currentPlacements
    .filter(p => p.slot >= 1 && p.slot <= slotCount && p.startedAt <= now && p.endsAt > now)
    .sort((a, b) => a.slot - b.slot)
    .slice(0, slotCount);
  const occupied = new Set(placements.map(p => p.slot));
  const freeSlots = Array.from({ length: slotCount }, (_, i) => i + 1).filter(slot => !occupied.has(slot));
  const activeGuideIds = new Set(placements.map(p => p.guideId));
  const candidates = input.guides
    .filter(g => g.approved && g.queuedAt !== null && g.queuedAt <= now && !activeGuideIds.has(g.guideId) && canApplyForFeatured(g.reviews))
    .map(guide => ({ guide, run: canStartTerm(guide, now, termDays) }))
    .filter(item => item.run.allowed)
    .sort((a, b) => {
      const rank = (g: FeaturedGuide) => g.previouslyQueued ? 0 : g.lastFeaturedEndedAt === null ? 1 : 2;
      return (rank(a.guide) - rank(b.guide)) || (a.guide.queuedAt! - b.guide.queuedAt!) || a.guide.guideId.localeCompare(b.guide.guideId);
    });
  const selected = candidates.slice(0, freeSlots.length);
  const next = selected.map(({ guide, run }, index): FeaturedPlacement => ({
    guideId: guide.guideId,
    slot: freeSlots[index],
    startedAt: now,
    endsAt: termEnd(now, termDays),
    termDays,
    runStartedAt: run.runStartedAt,
  }));
  const chosen = new Set(next.map(p => p.guideId));
  const waiting = candidates.filter(item => !chosen.has(item.guide.guideId)).map(item => item.guide.guideId);
  return { placements: [...placements, ...next], waitlistedGuideIds: waiting };
}

export interface RatingStreakState { belowThreeSince: number | null; flagForHumanReview: boolean }
/** Strictly below 3.0 for strictly more than seven consecutive days flags review only. */
export function updateLowRatingStreak(previousSince: number | null, average: number | null, now: number): RatingStreakState {
  if (average === null || average >= 3) return { belowThreeSince: null, flagForHumanReview: false };
  const belowThreeSince = previousSince ?? now;
  return { belowThreeSince, flagForHumanReview: now - belowThreeSince > 7 * DAY_MS };
}

export interface GuideListing<T> { organic: T[]; featured: Array<T & { promotionLabel: 'Paid promotion' }> }
/** Preserve the independent organic list; never merge or reorder it with paid placements. */
export function separateFeaturedFromOrganic<T>(organic: T[], paidFeatured: T[]): GuideListing<T> {
  return { organic: [...organic], featured: paidFeatured.map(item => ({ ...item, promotionLabel: 'Paid promotion' as const })) };
}
