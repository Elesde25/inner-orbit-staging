import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  COMMONS_FORUM_ROOMS,
  STARTER_ACCOUNT_PERIOD_MS,
  STARTER_CONTRIBUTION_CAP,
  STARTER_ROLLING_WINDOW_MS,
  createForumReply,
  createForumThread,
  evaluateForumCreationPolicy,
  getVisibleForumThread,
  listVisibleForumThreads,
  resolveForumQuota,
} from '../lib/commons-forum.ts';
import { SqliteCommonsForumStore } from './fixtures/commons-forum-sqlite.mjs';

// IO Commons forum first local slice. These focused tests exercise the shared
// typed policy and an actual disposable SQLite repository. Inputs, accounts,
// posts, and trusted paid records are fictional. There is no route, auth, live
// payment state, or production database integration in this slice.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const previewPath = path.join(root, 'preview', 'io-commons-forum.html');
const previewScriptPath = path.join(root, 'preview', 'io-commons-forum-demo.js');
const baseNow = Date.UTC(2026, 11, 1, 12, 0, 0);
const validThread = {
  roomId: 'inner-revelations',
  title: 'A fictional reflection prompt',
  body: 'A synthetic opening post with more than ten characters.',
  intent: 'shared-experiences',
};
const principal = (accountId) => ({ accountId });

function account(accountId, createdAt = baseNow - 60 * 60 * 1000) {
  return { accountId, createdAt };
}

function createTestStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'io-commons-forum-'));
  const filename = path.join(dir, 'commons-forum.sqlite');
  return {
    dir,
    filename,
    store: new SqliteCommonsForumStore(filename),
  };
}

function cleanTemp(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function assertSuccess(result, message) {
  assert.equal(result.ok, true, message);
  return result;
}

// --- Typed domain: rooms, intent labels, privacy defaults -----------------
assert.deepEqual(
  COMMONS_FORUM_ROOMS.map((room) => [room.id, room.access]),
  [
    ['inner-revelations', 'public'],
    ['pisces-pod', 'public'],
    ['taurus-grove', 'public'],
    ['seeking-support', 'members-only'],
  ],
  'the first slice seeds Inner Revelations, zodiac rooms, and account-only Seeking Support',
);
assert.equal(STARTER_CONTRIBUTION_CAP, 3, 'one combined cap is three contributions');
assert.equal(STARTER_ROLLING_WINDOW_MS, 24 * 60 * 60 * 1000, 'quota window is rolling 24 hours');
assert.equal(STARTER_ACCOUNT_PERIOD_MS, 3 * 24 * 60 * 60 * 1000, 'quota applies only for the first 72 hours');

// --- Pure policy: guest denial precedes any trusted paid record ------------
const paidMemberAccount = account('paid-member', baseNow - 2 * 60 * 60 * 1000);
const activeMembership = {
  accountId: 'paid-member', source: 'paid_membership', status: 'active',
  startsAt: baseNow - 5 * 60 * 60 * 1000, endsAt: baseNow + 20 * 24 * 60 * 60 * 1000,
};
let decision = evaluateForumCreationPolicy({
  principal: null,
  account: paidMemberAccount,
  trustedPaidRecords: [activeMembership],
  successfulContributionTimes: [],
  now: baseNow,
});
assert.equal(decision.allowed, false, 'a guest cannot write even when the related account has a trusted paid record');
assert.equal(decision.reason, 'account_required', 'guest denial is explicit');
assert.equal(decision.quota, null, 'no paid quota snapshot substitutes for authentication');

// --- SQLite-backed normal synthetic actions -------------------------------
const harness = createTestStore();
let { store } = harness;
try {
  store.seedAccount(account('host'));
  store.seedAccount(account('new-member'));
  store.seedAccount(account('failed-writes'));
  store.seedAccount(account('reset-window'));
  store.seedAccount(account('expires-now', baseNow - STARTER_ACCOUNT_PERIOD_MS + 1));
  store.seedAccount(account('paid-purchase'));
  store.seedAccount(account('paid-membership'));
  store.seedAccount(account('support-author'));
  store.seedAccount(account('concurrent-member'));

  const hostThread = assertSuccess(await createForumThread(
    store, principal('host'), validThread, { id: 'host-thread', now: baseNow - 1000 },
  ), 'fictional host thread is persisted');

  // Guest denial for both writes: no account is required or inferred from a
  // payload, and even a paid-member account cannot write without a principal.
  const guestThread = await createForumThread(store, null, validThread, { id: 'guest-thread', now: baseNow });
  assert.equal(guestThread.ok, false, 'guest thread creation denied');
  assert.equal(guestThread.reason, 'account_required', 'thread denial is account_required');
  const guestReply = await createForumReply(store, null, hostThread.record.id, { body: 'A guest cannot add this reply.' }, { id: 'guest-reply', now: baseNow });
  assert.equal(guestReply.ok, false, 'guest reply denied');
  assert.equal(guestReply.reason, 'account_required', 'reply denial is account_required');
  const paidGuestThread = await createForumThread(store, null, validThread, { id: 'paid-guest-write', now: baseNow });
  assert.equal(paidGuestThread.reason, 'account_required', 'paid status never replaces an authenticated account');

  // Combined site-wide quota: one thread + one reply + one more thread exhaust
  // the same three-contribution budget. The fourth write is rejected.
  const member = principal('new-member');
  const first = assertSuccess(await createForumThread(store, member, validThread, { id: 'member-thread-1', now: baseNow }), 'first new-member thread succeeds');
  const second = assertSuccess(await createForumReply(store, member, hostThread.record.id, { body: 'A fictional reply from the same account.' }, { id: 'member-reply-1', now: baseNow + 1000 }), 'reply shares the thread quota');
  const third = assertSuccess(await createForumThread(store, member, { ...validThread, roomId: 'pisces-pod', title: 'Another fictional question' }, { id: 'member-thread-2', now: baseNow + 2000 }), 'third combined contribution succeeds');
  assert.equal(first.quota.remaining, 2, 'after first thread, two contributions remain');
  assert.equal(second.quota.remaining, 1, 'after reply, one combined contribution remains');
  assert.equal(third.quota.remaining, 0, 'after third post/reply, no contribution remains');
  assert.equal(third.quota.resetAt, baseNow + STARTER_ROLLING_WINDOW_MS, 'first used slot gets its reset timestamp');
  const fourth = await createForumReply(store, member, hostThread.record.id, { body: 'This is a fourth fictional contribution.' }, { id: 'member-reply-2', now: baseNow + 3000 });
  assert.equal(fourth.ok, false, 'fourth contribution is denied');
  assert.equal(fourth.reason, 'quota_exceeded', 'thread/reply count is combined');
  assert.equal(fourth.quota.remaining, 0, 'denial returns the current remaining quota');
  assert.equal(store.countSuccessfulContributions('new-member'), 3, 'only the three committed writes are counted');

  // Failed writes do not spend a slot: invalid content is rejected before a
  // transaction, and a duplicate-ID database failure rolls back atomically.
  const failedAccount = principal('failed-writes');
  const clientFlagAttempt = assertSuccess(await createForumThread(
    store,
    failedAccount,
    { ...validThread, paid: true, paidMembership: true },
    { id: 'rollback-thread', now: baseNow },
  ), 'ordinary account write ignores untrusted client-supplied paid flags');
  assert.equal(clientFlagAttempt.quota.kind, 'starter', 'client payment flags do not create a trusted exemption');
  assert.equal(clientFlagAttempt.quota.remaining, 2, 'only this successful write consumes one starter slot');
  const invalid = await createForumThread(store, failedAccount, { ...validThread, title: 'x' }, { id: 'invalid-thread', now: baseNow + 1 });
  assert.equal(invalid.ok, false, 'invalid title rejected');
  assert.equal(invalid.reason, 'invalid_input', 'invalid content is not a successful write');
  assert.equal(store.countSuccessfulContributions('failed-writes'), 1, 'validation failure does not add quota usage');
  await assert.rejects(
    createForumThread(store, failedAccount, { ...validThread, title: 'Duplicate id attempt' }, { id: 'rollback-thread', now: baseNow + 2 }),
    /UNIQUE constraint/i,
    'a real SQLite unique-key failure is surfaced and rolled back',
  );
  assert.equal(store.countSuccessfulContributions('failed-writes'), 1, 'storage failure is not counted after rollback');
  assertSuccess(await createForumReply(store, failedAccount, hostThread.record.id, { body: 'This valid reply still has an available slot.' }, { id: 'after-rollback-reply', now: baseNow + 3 }), 'next valid write succeeds after the failed insert');
  assert.equal(store.countSuccessfulContributions('failed-writes'), 2, 'only successful thread/reply rows count');

  // Rolling reset: only successful activity strictly newer than now - 24h is
  // counted; at the exact reset boundary the oldest event no longer consumes a slot.
  const resetAccount = account('reset-window', baseNow - 60 * 60 * 1000);
  const resetSnapshot = resolveForumQuota(resetAccount, [], [
    baseNow - 25 * 60 * 60 * 1000,
    baseNow - STARTER_ROLLING_WINDOW_MS,
    baseNow - 23 * 60 * 60 * 1000,
  ], baseNow);
  assert.equal(resetSnapshot.kind, 'starter', 'new account is in the starter period');
  assert.equal(resetSnapshot.used, 1, 'events older than or exactly on the boundary are expired');
  assert.equal(resetSnapshot.remaining, 2, 'only the one current-window contribution reduces allowance');
  assert.equal(resetSnapshot.resetAt, baseNow + 60 * 60 * 1000, 'next reset is oldest current event plus 24 hours');
  const resetAtBoundary = resolveForumQuota(resetAccount, [], [baseNow - 23 * 60 * 60 * 1000], baseNow + 60 * 60 * 1000);
  assert.equal(resetAtBoundary.used, 0, 'the event is released at its exact 24-hour reset');
  assert.equal(resetAtBoundary.remaining, 3, 'full combined allowance returns at reset');
  assert.equal(resetAtBoundary.resetAt, null, 'no pending reset exists after the last event expires');

  // Starter-period expiry: the cap is active just before 72 hours and gone at
  // exactly 72 hours, independent of rolling-window activity.
  const expiresAt = baseNow + 1;
  const expiresAccount = account('expires-now', expiresAt - STARTER_ACCOUNT_PERIOD_MS);
  const justBeforeExpiry = resolveForumQuota(expiresAccount, [], [baseNow], baseNow);
  assert.equal(justBeforeExpiry.kind, 'starter', 'cap remains active before the first-three-day boundary');
  const afterExpiry = resolveForumQuota(expiresAccount, [], [baseNow], expiresAt);
  assert.equal(afterExpiry.kind, 'unlimited', 'cap expires at exactly 72 hours after signup');
  assert.equal(afterExpiry.reason, 'starter-period-ended', 'unlimited reason records starter-period expiry');
  assertSuccess(await createForumThread(store, principal('expires-now'), validThread, { id: 'expired-window-thread', now: expiresAt }), 'account can create after its starter period ends');

  // Trusted paid exemptions: a confirmed qualifying purchase and an active
  // paid membership each lift only the starter count. These records are seeded
  // through the isolated trusted fixture helper, never passed on a client write.
  const purchase = principal('paid-purchase');
  for (let index = 0; index < 3; index += 1) {
    assertSuccess(await createForumThread(store, purchase, { ...validThread, title: `Paid purchase fixture post ${index + 1}` }, { id: `purchase-thread-${index + 1}`, now: baseNow + index }), `pre-exemption paid-purchase contribution ${index + 1} succeeds`);
  }
  store.seedTrustedPaidRecord('confirmed-fixture-purchase', {
    accountId: 'paid-purchase', source: 'qualifying_purchase', status: 'confirmed',
    startsAt: baseNow - 10 * 60 * 1000, endsAt: null,
  });
  const purchaseWrite = assertSuccess(await createForumThread(store, purchase, { ...validThread, title: 'After trusted purchase fixture' }, { id: 'purchase-thread-4', now: baseNow + 10 }), 'confirmed qualifying purchase lifts only the starter limit');
  assert.equal(purchaseWrite.quota.kind, 'unlimited', 'purchase exemption is reflected in the quota result');
  assert.equal(purchaseWrite.quota.reason, 'verified-paid-access', 'only a trusted record grants the paid exemption');

  store.seedTrustedPaidRecord('active-fixture-membership', {
    accountId: 'paid-membership', source: 'paid_membership', status: 'active',
    startsAt: baseNow - 60 * 60 * 1000, endsAt: baseNow + 30 * 24 * 60 * 60 * 1000,
  });
  const membershipQuota = resolveForumQuota(
    account('paid-membership'),
    await store.listTrustedPaidRecords('paid-membership'),
    [baseNow - 1000, baseNow - 500, baseNow - 200],
    baseNow,
  );
  assert.equal(membershipQuota.kind, 'unlimited', 'an active paid membership record also lifts the starter limit');
  const expiredMembershipQuota = resolveForumQuota(
    account('paid-membership'),
    [{ accountId: 'paid-membership', source: 'paid_membership', status: 'ended', startsAt: baseNow - 1000, endsAt: baseNow - 1 }],
    [],
    baseNow,
  );
  assert.equal(expiredMembershipQuota.kind, 'starter', 'an ended membership does not exempt the account');

  // Private support workflow: a regular account can read/write its room; guest
  // list and direct-ID reads return neither the support post nor its reply.
  const supportAuthor = principal('support-author');
  const supportThread = assertSuccess(await createForumThread(
    store,
    supportAuthor,
    { roomId: 'seeking-support', title: 'Fictional check-in for a listening ear', body: 'A synthetic support-room post with no real person or personal details.', intent: 'listening' },
    { id: 'support-thread', now: baseNow + 20 },
  ), 'ordinary signed-in account can create a support-room thread');
  assertSuccess(await createForumReply(store, supportAuthor, supportThread.record.id, { body: 'A synthetic reply that offers listening, not a live chat.' }, { id: 'support-reply', now: baseNow + 21 }), 'support-room reply persists for the account member');

  const guestThreads = await listVisibleForumThreads(store, null);
  assert.ok(!guestThreads.some((thread) => thread.roomId === 'seeking-support'), 'guest list query never returns members-only support rows');
  assert.ok(!guestThreads.some((thread) => thread.id === supportThread.record.id), 'guest list does not expose the support thread');
  assert.equal(await getVisibleForumThread(store, null, supportThread.record.id), null, 'direct-ID guest read hides support thread and replies');
  assert.equal(await getVisibleForumThread(store, principal('missing-account'), supportThread.record.id), null, 'an unverified account ID does not reveal support content');
  const unknownAccountThreads = await listVisibleForumThreads(store, principal('missing-account'));
  assert.ok(!unknownAccountThreads.some((thread) => thread.roomId === 'seeking-support'), 'unknown account IDs get only public rooms');
  const memberThreads = await listVisibleForumThreads(store, principal('new-member'));
  assert.ok(memberThreads.some((thread) => thread.id === supportThread.record.id), 'an ordinary account can see support without paid status');
  const paidMemberThreads = await listVisibleForumThreads(store, purchase);
  assert.deepEqual(
    paidMemberThreads.map((thread) => thread.id).sort(),
    memberThreads.map((thread) => thread.id).sort(),
    'paid exemption changes only the contribution limit, not account-level room visibility',
  );
  const supportDetail = await getVisibleForumThread(store, supportAuthor, supportThread.record.id);
  assert.equal(supportDetail.replies.length, 1, 'member detail includes the persisted support reply');
  assert.ok(!Object.hasOwn(supportDetail, 'authorAccountId'), 'guest-safe/member-safe thread view omits internal account IDs');
  assert.ok(!Object.hasOwn(supportDetail.replies[0], 'authorAccountId'), 'reply view omits internal account IDs');

  // Atomic combined cap under concurrent normal writes: with two existing
  // contributions, only one of two concurrent submissions may take slot three.
  const concurrent = principal('concurrent-member');
  const concurrencyTarget = assertSuccess(await createForumThread(store, principal('host'), { ...validThread, title: 'Concurrency target thread' }, { id: 'concurrency-target', now: baseNow + 30 }), 'concurrency target exists');
  assertSuccess(await createForumThread(store, concurrent, validThread, { id: 'concurrent-thread-1', now: baseNow + 31 }), 'concurrent account contribution one');
  assertSuccess(await createForumReply(store, concurrent, concurrencyTarget.record.id, { body: 'Concurrent account contribution two.' }, { id: 'concurrent-reply-1', now: baseNow + 32 }), 'concurrent account contribution two');
  const raced = await Promise.all([
    createForumThread(store, concurrent, { ...validThread, title: 'Racing thread A' }, { id: 'racing-thread-a', now: baseNow + 33 }),
    createForumReply(store, concurrent, concurrencyTarget.record.id, { body: 'Racing reply B.' }, { id: 'racing-reply-b', now: baseNow + 34 }),
  ]);
  assert.equal(raced.filter((result) => result.ok).length, 1, 'serialized SQLite transaction admits only one concurrent third contribution');
  assert.equal(raced.filter((result) => !result.ok && result.reason === 'quota_exceeded').length, 1, 'second racing write sees the committed quota and is denied');
  assert.equal(store.countSuccessfulContributions('concurrent-member'), 3, 'atomic count and insert leave exactly three rows');

  // Actual persistence across repository reopen in the disposable local file.
  const persistedThreadId = supportThread.record.id;
  store.close();
  store = new SqliteCommonsForumStore(harness.filename);
  const reopened = await getVisibleForumThread(store, supportAuthor, persistedThreadId);
  assert.ok(reopened, 'support thread persists after closing and reopening the SQLite repository');
  assert.equal(reopened.replies.length, 1, 'reply also persists across reopen');
  assert.equal(store.countSuccessfulContributions('support-author'), 2, 'persisted thread and reply remain the combined usage source');
} finally {
  store.close();
  cleanTemp(harness.dir);
}

// --- Browser preview: gate, local workflow and guest-safe rendering -------
assert.ok(fs.existsSync(previewPath), 'Commons preview HTML exists');
assert.ok(fs.existsSync(previewScriptPath), 'Commons preview adapter exists');
assert.ok(previewPath.startsWith(path.join(root, 'preview')), 'preview lives under preview/');
assert.ok(!previewPath.startsWith(path.join(root, 'public')), 'forum preview is outside public/');
const html = fs.readFileSync(previewPath, 'utf8');
const script = fs.readFileSync(previewScriptPath, 'utf8');
assert.doesNotMatch(html, /fictional, local-only preview|Synthetic moderator review/i, 'internal messages stay out of the UI');
assert.match(html, /this browser’s Commons activity/i, 'reset describes the affected data');
assert.match(html, /Reset clears this browser’s Commons activity, including posts, replies, reports, and blocks/i, 'reset scope is clear');
assert.match(html, /Reset Commons/i, 'preview offers an explicit state reset');
assert.match(html, /Members only.*member view/i, 'guest guidance explains Seeking Support access');
assert.match(html, /Reports do not hide or remove content/i, 'owner queue explains report behavior');
assert.match(html, /Moderation desk/i, 'moderation panel has a plain title');
assert.doesNotMatch(html, /nothing was sent|not a live service|not part of the production surface/i, 'repeated disclaimers are removed');
assert.match(html, /commons-celestial-panorama\.webp/, 'Commons uses the existing Inner Orbit celestial artwork');
assert.match(html, /prefers-reduced-motion:reduce[\s\S]*avatar-frame\.starlight/, 'Starlight frame is static for reduced motion');
assert.match(script, /avatar-frame.*tierClass/, 'avatar art uses each member tier frame');
assert.match(script, /preview-portrait/, 'Commons uses the shared portrait assets');
assert.doesNotMatch(script, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sessionStorage/, 'preview adapter has no network, sessionStorage, or live messaging calls');
assert.match(script, /io-commons-forum-preview-v1/, 'preview uses an explicitly versioned local storage key');

function makeElement(id) {
  const listeners = new Map();
  return {
    id,
    innerHTML: '',
    textContent: '',
    value: '',
    hidden: id === 'moderation-panel',
    disabled: false,
    className: '',
    dataset: {},
    attributes: {},
    listeners,
    addEventListener(type, callback) { listeners.set(type, callback); },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return this.attributes[name] ?? null; },
  };
}

function runPreview(flag, storage = new Map(), owner = false) {
  const ids = [
    'forum-gate', 'forum-app', 'identity-title', 'identity-copy', 'guest-mode', 'member-mode', 'quota-line',
    'room-list', 'thread-room', 'thread-intent', 'thread-title', 'thread-body', 'thread-submit', 'room-description',
    'thread-list', 'thread-detail', 'thread-form', 'thread-status', 'moderation-panel', 'moderation-queue',
  ];
  const elements = new Map(ids.map((id) => [id, makeElement(id)]));
  const document = { getElementById(id) { if (!elements.has(id)) elements.set(id, makeElement(id)); return elements.get(id); } };
  const contextWindow = { __IO_NONPRODUCTION_PREVIEW__: flag, __IO_COMMONS_OWNER_REVIEW__: owner, localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); },
  } };
  contextWindow.window = contextWindow;
  const context = { document, window: contextWindow, Date, Math, String, Number, Array, Object, Set, Map, JSON };
  vm.createContext(context);
  vm.runInContext(script, context, { filename: 'io-commons-forum-demo.js' });
  return { elements, window: contextWindow };
}

const gatedPreview = runPreview(false);
assert.equal(gatedPreview.elements.get('forum-app').hidden, true, 'nonproduction gate hides the app by default');
assert.match(gatedPreview.elements.get('forum-gate').innerHTML, /Preview gated to a nonproduction environment/i, 'gate explains the local-only condition');
assert.equal(gatedPreview.window.__IO_COMMONS_FORUM_PREVIEW__, undefined, 'gated page exposes no interactive preview adapter');

const reportStorage = new Map();
const preview = runPreview(true, reportStorage);
const adapter = preview.window.__IO_COMMONS_FORUM_PREVIEW__;
assert.ok(adapter, 'gate-on page exposes its isolated in-memory workflow');
assert.equal(preview.elements.get('moderation-panel').hidden, true, 'guest does not see the synthetic moderator queue');
let snapshot = adapter.getSnapshot();
assert.equal(snapshot.mode, 'guest', 'preview begins as guest');
assert.ok(!snapshot.accessibleRoomIds.includes('seeking-support'), 'guest room navigation omits Seeking Support');
assert.ok(!snapshot.visibleThreadIds.includes('fixture-support-001'), 'guest-visible thread list omits support fixture');
assert.doesNotMatch(preview.elements.get('thread-list').innerHTML, /Could use a listening ear|change in routine/i, 'guest-rendered DOM does not display support fixture text');
assert.match(preview.elements.get('room-list').innerHTML, /Inner Revelations/, 'public Inner Revelations room renders');
assert.match(preview.elements.get('room-list').innerHTML, /Pisces Pod/, 'Pisces Pod renders');
assert.match(preview.elements.get('room-list').innerHTML, /Taurus Grove/, 'Taurus Grove renders');
assert.match(preview.elements.get('thread-list').innerHTML, /Soulseed|Astral Bloom|Starlight Aura/, 'ordinary fictional avatar tier samples render');
assert.match(preview.elements.get('thread-list').innerHTML, /avatar-frame soulseed/, 'Soulseed uses profile art in its clean frame');
assert.match(preview.elements.get('thread-detail').innerHTML, /avatar-frame bloom/, 'Astral Bloom reply uses profile art in its ornate frame');
assert.match(preview.elements.get('thread-detail').innerHTML, /avatar-frame starlight/, 'Starlight Aura reply uses profile art in its glowing frame');
assert.match(preview.elements.get('thread-detail').innerHTML, /portrait-feminine[.]webp/, 'profile portrait renders inside the tier frame');

const guestAction = adapter.createThread(validThread);
assert.equal(guestAction.ok, false, 'synthetic guest action cannot create a thread');
assert.equal(guestAction.reason, 'account_required', 'preview guest denial is explicit');
assert.equal(adapter.createReply('fixture-inner-001', 'Guest reply is denied.').reason, 'account_required', 'synthetic guest cannot reply');
assert.equal(adapter.getSnapshot().successfulContributionCount, 0, 'guest failures consume no contribution slots');

snapshot = adapter.setMode('member');
assert.equal(snapshot.mode, 'member', 'synthetic member mode is explicit');
assert.ok(snapshot.accessibleRoomIds.includes('seeking-support'), 'account member can see the private support room');
assert.ok(snapshot.visibleThreadIds.includes('fixture-support-001'), 'member preview can read its fictional support fixture');
assert.equal(preview.elements.get('moderation-panel').hidden, true, 'ordinary member does not see the moderator queue');
assert.match(preview.elements.get('thread-detail').innerHTML, /class="post-actions"/);
assert.equal(adapter.reviewReport, undefined);
assert.equal(adapter.getModerationSnapshot, undefined);
assert.equal(snapshot.quota.remaining, 3, 'new fictional member starts with three shared slots');
assert.equal(adapter.selectRoom('seeking-support'), true, 'member may select Seeking Support');
assert.match(preview.elements.get('thread-list').innerHTML, /Could use a listening ear/, 'support thread renders only in member mode');

const failedThread = adapter.createThread({ ...validThread, title: 'x' });
assert.equal(failedThread.ok, false, 'invalid synthetic thread is rejected');
assert.equal(adapter.getSnapshot().successfulContributionCount, 0, 'invalid thread does not spend a slot');
assert.equal(adapter.getSnapshot().quota.remaining, 3, 'invalid thread leaves remaining quota unchanged');
const created = adapter.createThread({ ...validThread, title: 'My fictional local thread' });
assert.equal(created.ok, true, 'member can create a local thread');
assert.equal(created.quota.remaining, 2, 'successful thread consumes one shared slot');
const replied = adapter.createReply('fixture-inner-001', 'A fictional local reply from the member.');
assert.equal(replied.ok, true, 'member can reply to a thread');
assert.equal(replied.quota.remaining, 1, 'reply consumes from the same shared quota');
const thirdContribution = adapter.createThread({ ...validThread, title: 'One more synthetic thread' });
assert.equal(thirdContribution.ok, true, 'third shared contribution succeeds');
assert.equal(thirdContribution.quota.remaining, 0, 'third contribution reaches the combined cap');
const blockedContribution = adapter.createReply('fixture-inner-001', 'This fourth action should not be counted.');
assert.equal(blockedContribution.ok, false, 'fourth preview contribution is denied');
assert.equal(blockedContribution.reason, 'quota_exceeded', 'preview combined cap is shared across threads/replies');
assert.equal(adapter.getSnapshot().successfulContributionCount, 3, 'denied fourth action does not increase the count');


// --- Local reports, deduplication, blocks and human-review simulation -----
const report = adapter.submitReport('thread', 'fixture-inner-001');
assert.equal(report.ok, true, 'member can submit a report without a reason');
assert.equal(report.record.reason, 'other');
assert.equal(report.record.status, 'pending human review', 'report enters the synthetic human-review queue');
assert.equal(report.contentRemoved, false, 'report submission does not remove content');
assert.equal(preview.elements.get('moderation-queue').innerHTML, '', 'reports are not rendered for ordinary members');
assert.doesNotMatch(preview.elements.get('thread-detail').innerHTML, /Report reason/);
const duplicateReport = adapter.submitReport('thread', 'fixture-inner-001', 'spam');
assert.equal(duplicateReport.ok, false, 'second report for same target by same member is deduplicated');
assert.equal(duplicateReport.duplicate, true, 'duplicate result is explicitly identified');
assert.match(duplicateReport.message, /already reported.*not removed/i, 'duplicate feedback explains prior report and content remains');
const replyReport = adapter.submitReport('reply', 'fixture-inner-r1', 'other');
assert.equal(replyReport.ok, true, 'member can report an individual reply');
const owner = runPreview(true, reportStorage, true);
const ownerAdapter = owner.window.__IO_COMMONS_FORUM_PREVIEW__;
assert.equal(ownerAdapter.getModerationSnapshot().reports.length, 2, 'only owner review reads the queued reports');
const review = ownerAdapter.reviewReport(report.record.id, 'no action');
assert.equal(review.ok, true, 'synthetic moderator can mark a report reviewed');
assert.equal(review.contentRemoved, false, 'human review action does not automatically remove content');
assert.match(owner.elements.get('moderation-queue').innerHTML, /Status: Reviewed/i, 'queue shows reviewed state');
assert.ok(adapter.getSnapshot().visibleThreadIds.includes('fixture-inner-001'), 'reported thread remains visible after review');
const block = adapter.setBlocked('Juniper Vale', true);
assert.equal(block.blocked, true, 'member can block a fictional member');
assert.ok(!adapter.getSnapshot().visibleThreadIds.includes('fixture-inner-001'), 'blocking hides that member thread in local preview');
assert.equal(adapter.setBlocked('Juniper Vale', false).blocked, false, 'member can unblock the same member');
assert.ok(adapter.getSnapshot().visibleThreadIds.includes('fixture-inner-001'), 'unblocking restores the member thread');

// Switching back to guest closes the private room again rather than retaining
// an open support detail. Local preview mode is not production authorization.
snapshot = adapter.setMode('guest');
const guestReport = adapter.submitReport('thread', 'fixture-inner-001', 'spam');
assert.equal(guestReport.reason, 'account_required', 'guest cannot submit a report');
assert.ok(!snapshot.visibleThreadIds.includes('fixture-support-001'), 'guest mode drops support content from the visible snapshot');
assert.doesNotMatch(preview.elements.get('thread-list').innerHTML, /Could use a listening ear|change in routine/i, 'returning to guest clears private support content from rendered DOM');
assert.equal(preview.elements.get('moderation-panel').hidden, true, 'guest cannot see the synthetic moderator queue');

// --- Versioned local-only persistence, invalid-state recovery, reset -------
const localStorage = new Map();
const firstLoad = runPreview(true, localStorage);
const persistent = firstLoad.window.__IO_COMMONS_FORUM_PREVIEW__;
persistent.setMode('member');
assert.equal(persistent.createThread({ ...validThread, title: 'Fictional reload thread' }).ok, true);
assert.equal(persistent.createReply('fixture-inner-001', 'Fictional reply survives refresh.').ok, true);
const savedReport = persistent.submitReport('thread', 'fixture-inner-001', 'privacy concern');
assert.equal(savedReport.ok, true);
assert.equal(persistent.setBlocked('Juniper Vale', true).blocked, true);
assert.ok(localStorage.has('io-commons-forum-preview-v1'), 'state is saved under the v1 local browser key');
const reloaded = runPreview(true, localStorage);
const afterReload = reloaded.window.__IO_COMMONS_FORUM_PREVIEW__;
assert.ok(afterReload.getSnapshot().visibleThreadIds.includes('local-thread-1'), 'fictional thread draft survives reload');
assert.equal(afterReload.getSnapshot().successfulContributionCount, 2, 'combined contribution history survives reload');
assert.equal(runPreview(true, localStorage, true).window.__IO_COMMONS_FORUM_PREVIEW__.getModerationSnapshot().reports.length, 1, 'synthetic report queue survives reload');
assert.ok(afterReload.getBlockedMembers().includes('Juniper Vale'), 'block state survives reload');
const restoredThread = JSON.parse(localStorage.get('io-commons-forum-preview-v1')).threads.find((thread) => thread.id === 'fixture-inner-001');
assert.ok(restoredThread.replies.some((reply) => reply.body === 'Fictional reply survives refresh.'), 'fictional reply draft survives reload in local storage');
reloaded.elements.get('reset-demo').listeners.get('click')();
assert.equal(localStorage.has('io-commons-forum-preview-v1'), false, 'reset removes the persisted state');
assert.equal(afterReload.getSnapshot().successfulContributionCount, 0, 'reset clears simulated quota history');
assert.equal(runPreview(true, localStorage, true).window.__IO_COMMONS_FORUM_PREVIEW__.getModerationSnapshot().reports.length, 0, 'reset clears fictional moderation state');
assert.ok(afterReload.getSnapshot().visibleThreadIds.includes('fixture-inner-001'), 'reset restores the demo fixtures');

const invalidStorage = new Map([['io-commons-forum-preview-v1', '{bad json']]);
const invalidLoad = runPreview(true, invalidStorage);
assert.equal(invalidStorage.has('io-commons-forum-preview-v1'), false, 'malformed JSON is discarded');
assert.ok(invalidLoad.window.__IO_COMMONS_FORUM_PREVIEW__ && invalidLoad.window.__IO_COMMONS_FORUM_PREVIEW__
  .getSnapshot().visibleThreadIds.includes('fixture-inner-001'), 'invalid JSON falls back to fictional fixtures');
const wrongVersion = new Map([['io-commons-forum-preview-v1', JSON.stringify({ version: 99 })]]);
runPreview(true, wrongVersion);
assert.equal(wrongVersion.has('io-commons-forum-preview-v1'), false, 'unsupported stored version is discarded');
const invalidShape = new Map([['io-commons-forum-preview-v1', JSON.stringify({ version: 1, threads: [{ id: 'not-a-valid-thread' }] })]]);
runPreview(true, invalidShape);
assert.equal(invalidShape.has('io-commons-forum-preview-v1'), false, 'invalid stored response shape is discarded');

console.log('PASS IO Commons first local forum slice: typed account-first creation policy; combined rolling 24-hour cap for first 72 hours; reset boundary; trusted purchase and active-membership exemptions; unsuccessful-write rollback; atomic concurrent third slot; account-only Seeking Support reads; SQLite persistence across reopen; nonproduction-gated guest/member thread+reply preview, report deduplication, member blocking, synthetic human review, reload persistence, reset, and invalid-state recovery. Synthetic data only; no route, auth, live entitlements, production DB, or browser test.');
