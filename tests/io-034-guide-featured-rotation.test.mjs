import assert from 'node:assert/strict';
import * as rules from '../lib/guide-featured-rotation.ts';

const { DAY_MS, canApplyForFeatured, publishedRatingAverage, rotateFeaturedSlots, separateFeaturedFromOrganic, updateLowRatingStreak } = rules;
  const goodReviews = [{ rating: 4, status: 'published' }, { rating: 5, status: 'published' }];
  const guide = (guideId, overrides = {}) => ({ guideId, approved: true, reviews: goodReviews, previouslyQueued: true, queuedAt: 10, lastFeaturedEndedAt: null, lastPlacement: null, ...overrides });

  assert.equal(canApplyForFeatured([{ rating: 5, status: 'draft' }]), false, 'unpublished-only reviews cannot qualify an unrated guide');
  assert.equal(canApplyForFeatured([{ rating: 4, status: 'published' }, { rating: 3, status: 'published' }]), false, 'exact unrounded 3.5 is ineligible');
assert.equal(canApplyForFeatured([{ rating: 4, status: 'published' }, { rating: 4, status: 'published' }, { rating: 5, status: 'draft' }]), true, 'exact 4.0 published average qualifies');
  assert.equal(publishedRatingAverage([{ rating: 3, status: 'published' }, { rating: 4, status: 'published' }, { rating: 5, status: 'hidden' }]), 3.5, 'only published reviews contribute without rounding');
  assert.throws(() => rotateFeaturedSlots({ slotCount: 3, now: 0, termDays: 7, guides: [], currentPlacements: [] }), /4 or 5/);
  assert.throws(() => rotateFeaturedSlots({ slotCount: 6, now: 0, termDays: 7, guides: [], currentPlacements: [] }), /4 or 5/);
assert.throws(() => rotateFeaturedSlots({ slotCount: 4, now: 0, termDays: 14, guides: [], currentPlacements: [] }), /7 or 30/);

  const now = 100 * DAY_MS;
  const active = Array.from({ length: 3 }, (_, i) => ({ guideId: `active-${i}`, slot: i + 1, startedAt: now - DAY_MS, endsAt: now + DAY_MS, termDays: 7, runStartedAt: now - DAY_MS }));
  const waitingEarly = guide('waiting-early', { queuedAt: 1, previouslyQueued: true });
  const returning = guide('returning', { queuedAt: now - 40 * DAY_MS + 1, previouslyQueued: false, lastFeaturedEndedAt: now - 40 * DAY_MS, lastPlacement: { startedAt: now - 47 * DAY_MS, endsAt: now - 40 * DAY_MS, termDays: 7, runStartedAt: now - 47 * DAY_MS } });
  const waitingLater = guide('waiting-later', { queuedAt: 3 });
  const rotation = rotateFeaturedSlots({ slotCount: 4, now, termDays: 7, guides: [returning, waitingLater, waitingEarly], currentPlacements: active });
  assert.equal(rotation.placements.length, 4, 'four configured slots cap the combined active list');
  assert.equal(rotation.placements[3].guideId, 'waiting-early', 'oldest previously queued eligible guide gets the open slot ahead of a returning guide');
  assert.deepEqual(rotation.waitlistedGuideIds, ['waiting-later', 'returning']);

  const fiveSlots = rotateFeaturedSlots({ slotCount: 5, now, termDays: 7, guides: Array.from({ length: 6 }, (_, i) => guide(`slot-${i}`, { queuedAt: i })), currentPlacements: [] });
  assert.equal(fiveSlots.placements.length, 5, 'five configured slots allow five placements but never a sixth');
  assert.deepEqual(fiveSlots.waitlistedGuideIds, ['slot-5'], 'overflow remains queued');

  const sevenDay = rotateFeaturedSlots({ slotCount: 4, now, termDays: 7, guides: [guide('seven-day')], currentPlacements: [] }).placements[0];
  assert.equal(sevenDay.endsAt, now + 7 * DAY_MS, '7-day term has an exclusive end boundary');
  const noAutoRenew = rotateFeaturedSlots({ slotCount: 4, now: sevenDay.endsAt, termDays: 7, guides: [guide('seven-day', { lastPlacement: sevenDay, lastFeaturedEndedAt: sevenDay.endsAt })], currentPlacements: [sevenDay] });
  assert.equal(noAutoRenew.placements.length, 0, 'placement expires at its end and never auto-renews');

  const thirtyDay = rotateFeaturedSlots({ slotCount: 4, now, termDays: 30, guides: [guide('thirty-day')], currentPlacements: [] }).placements[0];
  assert.equal(thirtyDay.endsAt, now + 30 * DAY_MS, '30-day term ends at exactly 30 days');
  const coolingGuide = guide('thirty-day', { queuedAt: thirtyDay.endsAt, lastFeaturedEndedAt: thirtyDay.endsAt, lastPlacement: { startedAt: thirtyDay.startedAt, endsAt: thirtyDay.endsAt, termDays: 30, runStartedAt: thirtyDay.runStartedAt } });
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now: thirtyDay.endsAt + 14 * DAY_MS - 1, termDays: 7, guides: [coolingGuide], currentPlacements: [] }).placements.length, 0, '30-day run enforces a full 14-day cooldown');
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now: thirtyDay.endsAt + 14 * DAY_MS, termDays: 7, guides: [coolingGuide], currentPlacements: [] }).placements.length, 1, 'reapplication is eligible at the cooldown boundary');

  const dipped = guide('seven-day', { reviews: [{ rating: 2, status: 'published' }] });
  const duringPaidTerm = rotateFeaturedSlots({ slotCount: 4, now: sevenDay.startedAt + DAY_MS, termDays: 7, guides: [dipped], currentPlacements: [sevenDay] });
  assert.equal(duringPaidTerm.placements[0].guideId, 'seven-day', 'existing paid term is honored when its rating drops');
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now: sevenDay.endsAt, termDays: 7, guides: [dipped], currentPlacements: [] }).placements.length, 0, 'below-threshold guide cannot reapply after term ends');
  const recovered = { ...dipped, queuedAt: sevenDay.endsAt + 1, reviews: [{ rating: 4, status: 'published' }], lastFeaturedEndedAt: sevenDay.endsAt, lastPlacement: sevenDay };
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now: sevenDay.endsAt + 1, termDays: 7, guides: [recovered], currentPlacements: [] }).placements.length, 1, 'recovered rating permits later application');

  const run = { startedAt: now - 28 * DAY_MS, endsAt: now, termDays: 7, runStartedAt: now - 28 * DAY_MS };
  const continuous = guide('continuous', { queuedAt: now, lastFeaturedEndedAt: now, lastPlacement: run });
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now, termDays: 7, guides: [continuous], currentPlacements: [] }).placements.length, 0, 'a fifth adjacent 7-day term cannot exceed 30 continuous days');
  assert.equal(rotateFeaturedSlots({ slotCount: 4, now: now + 1, termDays: 7, guides: [continuous], currentPlacements: [] }).placements.length, 1, 'a gap ends the continuous run and permits a new queued term');

  const low = updateLowRatingStreak(null, 2.9, now);
  assert.deepEqual(low, { belowThreeSince: now, flagForHumanReview: false }, 'low streak starts without an automatic action');
assert.equal('suspended' in low, false, 'the rule flags human review without an automatic suspension field');
  assert.equal(updateLowRatingStreak(now, 2.99, now + 7 * DAY_MS).flagForHumanReview, false, 'exactly seven days does not meet strictly-more-than-seven rule');
  assert.equal(updateLowRatingStreak(now, 2.99, now + 7 * DAY_MS + 1).flagForHumanReview, true, 'strictly more than seven days flags human review');
  assert.deepEqual(updateLowRatingStreak(now, 3, now + 9 * DAY_MS), { belowThreeSince: null, flagForHumanReview: false }, 'rating 3.0 resets the streak');
  assert.deepEqual(updateLowRatingStreak(now, null, now + 9 * DAY_MS), { belowThreeSince: null, flagForHumanReview: false }, 'no published rating resets the streak');

  const separated = separateFeaturedFromOrganic([{ id: 'organic' }], [{ id: 'sponsored' }]);
  assert.deepEqual(separated.organic, [{ id: 'organic' }], 'organic results are unchanged and separate');
  assert.deepEqual(separated.featured, [{ id: 'sponsored', promotionLabel: 'Paid promotion' }], 'paid preview is explicitly labelled');
  console.log('PASS IO-034 featured slot caps, queue priority, term boundaries, rating eligibility, cooldown, continuous cap, review flag, and paid/organic separation.');
