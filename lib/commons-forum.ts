// Inner Orbit Commons forum domain and server-side creation policy.
//
// This provider-neutral slice contains no route, authentication lookup, live
// entitlement lookup, or production database wiring. Callers must resolve the
// account from a trusted server session and read qualifying paid records from a
// trusted server-side source; account IDs, timestamps, and entitlement flags
// are never accepted from a forum submission. A future storage adapter must
// implement `withAtomicWrite` as a serialized transaction so the combined
// thread/reply quota check and insert commit or roll back together.

export const COMMONS_FORUM_ROOMS = [
  {
    id: 'inner-revelations',
    name: 'Inner Revelations',
    summary: 'Small discoveries, reflections, and questions for the wider Commons.',
    access: 'public',
  },
  {
    id: 'pisces-pod',
    name: 'Pisces Pod',
    summary: 'A zodiac room for imagination, intuition, and gentle perspective.',
    access: 'public',
  },
  {
    id: 'taurus-grove',
    name: 'Taurus Grove',
    summary: 'A zodiac room for steadiness, senses, and everyday rituals.',
    access: 'public',
  },
  {
    id: 'seeking-support',
    name: 'Seeking Support',
    summary: 'A quieter, account-members-only room for listening and care.',
    access: 'members-only',
  },
] as const;

export type CommonsForumRoom = (typeof COMMONS_FORUM_ROOMS)[number];
export type CommonsForumRoomId = CommonsForumRoom['id'];
export type CommonsForumRoomAccess = CommonsForumRoom['access'];

export const COMMONS_FORUM_INTENTS = [
  { id: 'listening', label: 'Listening' },
  { id: 'shared-experiences', label: 'Shared experiences' },
  { id: 'advice', label: 'Advice' },
] as const;

export type CommonsForumIntent = (typeof COMMONS_FORUM_INTENTS)[number]['id'];

export const STARTER_CONTRIBUTION_CAP = 3;
export const STARTER_ROLLING_WINDOW_MS = 24 * 60 * 60 * 1000;
export const STARTER_ACCOUNT_PERIOD_MS = 3 * 24 * 60 * 60 * 1000;

/** A server-resolved account identity. Never construct this from request JSON. */
export interface AuthenticatedForumPrincipal {
  readonly accountId: string;
}

/** Trusted account metadata loaded by the server-side repository. */
export interface ForumAccountRecord {
  readonly accountId: string;
  readonly createdAt: number;
}

/**
 * A trusted, server-side record only. `qualifying_purchase` means a confirmed
 * qualifying one-time purchase; `paid_membership` is exempt only while active.
 * This type is not part of a client command and is never set by a UI flag.
 */
export interface TrustedForumPaidRecord {
  readonly accountId: string;
  readonly source: 'qualifying_purchase' | 'paid_membership';
  readonly status: 'confirmed' | 'active' | 'ended';
  readonly startsAt: number;
  readonly endsAt: number | null;
}

export interface ForumThreadRecord {
  readonly id: string;
  readonly roomId: CommonsForumRoomId;
  readonly authorAccountId: string;
  readonly title: string;
  readonly body: string;
  readonly intent: CommonsForumIntent | null;
  readonly createdAt: number;
}

export interface ForumReplyRecord {
  readonly id: string;
  readonly threadId: string;
  readonly authorAccountId: string;
  readonly body: string;
  readonly createdAt: number;
}

/** Public-facing read models deliberately omit account IDs. */
export type ForumThreadView = Omit<ForumThreadRecord, 'authorAccountId'>;
export type ForumReplyView = Omit<ForumReplyRecord, 'authorAccountId'>;

export interface ForumThreadDetail extends ForumThreadView {
  readonly replies: readonly ForumReplyView[];
}

export interface ForumThreadSubmission {
  readonly roomId: CommonsForumRoomId;
  readonly title: string;
  readonly body: string;
  readonly intent?: CommonsForumIntent | null;
}

export interface ForumReplySubmission {
  readonly body: string;
}

export interface ForumReadStore {
  /** Verify server-resolved account identity against repository account records. */
  findForumAccount(accountId: string): Promise<ForumAccountRecord | null>;
  /** Return only rows in the requested rooms. Empty room list must return none. */
  listForumThreads(roomIds: readonly CommonsForumRoomId[]): Promise<readonly ForumThreadRecord[]>;
  findForumThread(threadId: string): Promise<ForumThreadRecord | null>;
  listForumReplies(threadId: string): Promise<readonly ForumReplyRecord[]>;
}

export interface ForumWriteTransaction extends ForumReadStore {
  listTrustedPaidRecords(accountId: string): Promise<readonly TrustedForumPaidRecord[]>;
  /** Successful threads AND replies combined, filtered after `since`. */
  listSuccessfulContributionTimes(accountId: string, since: number): Promise<readonly number[]>;
  insertForumThread(thread: ForumThreadRecord): Promise<void>;
  insertForumReply(reply: ForumReplyRecord): Promise<void>;
}

export interface CommonsForumStore extends ForumReadStore {
  /**
   * The callback is the unit of atomicity. Implementations must serialize
   * concurrent writes and roll back if the callback throws.
   */
  withAtomicWrite<T>(operation: (tx: ForumWriteTransaction) => Promise<T>): Promise<T>;
}

export type ForumQuotaStatus =
  | {
      readonly kind: 'starter';
      readonly cap: typeof STARTER_CONTRIBUTION_CAP;
      readonly used: number;
      readonly remaining: number;
      /** Oldest current contribution + 24 hours; null when no slot is pending. */
      readonly resetAt: number | null;
      readonly starterPeriodEndsAt: number;
    }
  | {
      readonly kind: 'unlimited';
      readonly reason: 'verified-paid-access' | 'starter-period-ended';
      readonly used: null;
      readonly remaining: null;
      readonly resetAt: null;
      readonly starterPeriodEndsAt: number;
    };

export type ForumCreationPolicyDecision =
  | { readonly allowed: true; readonly quota: ForumQuotaStatus }
  | {
      readonly allowed: false;
      readonly reason: 'account_required' | 'account_unavailable' | 'invalid_time' | 'quota_exceeded';
      readonly quota: ForumQuotaStatus | null;
    };

export type ForumWriteFailureReason =
  | 'account_required'
  | 'account_unavailable'
  | 'invalid_input'
  | 'invalid_time'
  | 'quota_exceeded'
  | 'thread_not_found';

export type ForumWriteResult<T> =
  | { readonly ok: true; readonly record: T; readonly quota: ForumQuotaStatus }
  | {
      readonly ok: false;
      readonly reason: ForumWriteFailureReason;
      readonly message: string;
      readonly quota?: ForumQuotaStatus;
    };

export type ForumValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly message: string };

const roomIdSet = new Set<string>(COMMONS_FORUM_ROOMS.map((room) => room.id));
const intentIdSet = new Set<string>(COMMONS_FORUM_INTENTS.map((intent) => intent.id));

export function isCommonsForumRoomId(value: unknown): value is CommonsForumRoomId {
  return typeof value === 'string' && roomIdSet.has(value);
}

export function isCommonsForumIntent(value: unknown): value is CommonsForumIntent {
  return typeof value === 'string' && intentIdSet.has(value);
}

export function validateForumThreadSubmission(input: unknown): ForumValidationResult<ForumThreadSubmission> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, message: 'Thread details are required.' };
  }

  const value = input as Record<string, unknown>;
  if (!isCommonsForumRoomId(value.roomId)) {
    return { ok: false, message: 'Choose a Commons room.' };
  }

  const title = typeof value.title === 'string' ? value.title.trim() : '';
  if (title.length < 3 || title.length > 120) {
    return { ok: false, message: 'Thread title must be 3–120 characters.' };
  }

  const body = typeof value.body === 'string' ? value.body.trim() : '';
  if (body.length < 10 || body.length > 4000) {
    return { ok: false, message: 'Thread text must be 10–4,000 characters.' };
  }

  const intent = value.intent === undefined || value.intent === null || value.intent === ''
    ? null
    : value.intent;
  if (intent !== null && !isCommonsForumIntent(intent)) {
    return { ok: false, message: 'Choose a supported conversation intent or leave it blank.' };
  }

  return {
    ok: true,
    value: {
      roomId: value.roomId,
      title,
      body,
      intent,
    },
  };
}

export function validateForumReplySubmission(input: unknown): ForumValidationResult<ForumReplySubmission> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, message: 'Reply text is required.' };
  }
  const body = typeof (input as Record<string, unknown>).body === 'string'
    ? ((input as Record<string, unknown>).body as string).trim()
    : '';
  if (body.length < 1 || body.length > 2000) {
    return { ok: false, message: 'Reply text must be 1–2,000 characters.' };
  }
  return { ok: true, value: { body } };
}

function hasTrustedPaidExemption(
  accountId: string,
  records: readonly TrustedForumPaidRecord[],
  now: number,
): boolean {
  return records.some((record) => {
    if (record.accountId !== accountId || !Number.isSafeInteger(record.startsAt) || record.startsAt > now) {
      return false;
    }
    if (record.source === 'qualifying_purchase') {
      return record.status === 'confirmed' && record.endsAt === null;
    }
    return record.source === 'paid_membership'
      && record.status === 'active'
      && (record.endsAt === null || (Number.isSafeInteger(record.endsAt) && now < record.endsAt));
  });
}

/**
 * Compute the combined rolling-window allowance from successful thread/reply
 * timestamps. At the exact 24-hour boundary a contribution has reset.
 */
export function resolveForumQuota(
  account: ForumAccountRecord,
  trustedPaidRecords: readonly TrustedForumPaidRecord[],
  successfulContributionTimes: readonly number[],
  now: number,
): ForumQuotaStatus {
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(account.createdAt) || now < account.createdAt) {
    throw new RangeError('Forum account and server time must be valid, with signup not in the future.');
  }

  const starterPeriodEndsAt = account.createdAt + STARTER_ACCOUNT_PERIOD_MS;
  if (hasTrustedPaidExemption(account.accountId, trustedPaidRecords, now)) {
    return {
      kind: 'unlimited',
      reason: 'verified-paid-access',
      used: null,
      remaining: null,
      resetAt: null,
      starterPeriodEndsAt,
    };
  }

  if (now >= starterPeriodEndsAt) {
    return {
      kind: 'unlimited',
      reason: 'starter-period-ended',
      used: null,
      remaining: null,
      resetAt: null,
      starterPeriodEndsAt,
    };
  }

  const cutoff = now - STARTER_ROLLING_WINDOW_MS;
  const recent = successfulContributionTimes
    .filter((createdAt) => Number.isSafeInteger(createdAt) && createdAt > cutoff && createdAt <= now)
    .sort((left, right) => left - right);
  const used = recent.length;

  return {
    kind: 'starter',
    cap: STARTER_CONTRIBUTION_CAP,
    used,
    remaining: Math.max(0, STARTER_CONTRIBUTION_CAP - used),
    resetAt: recent.length > 0 ? recent[0] + STARTER_ROLLING_WINDOW_MS : null,
    starterPeriodEndsAt,
  };
}

export function evaluateForumCreationPolicy(input: {
  readonly principal: AuthenticatedForumPrincipal | null;
  readonly account: ForumAccountRecord | null;
  readonly trustedPaidRecords: readonly TrustedForumPaidRecord[];
  readonly successfulContributionTimes: readonly number[];
  readonly now: number;
}): ForumCreationPolicyDecision {
  const { principal, account, trustedPaidRecords, successfulContributionTimes, now } = input;
  if (!principal || typeof principal.accountId !== 'string' || principal.accountId.trim() === '') {
    return { allowed: false, reason: 'account_required', quota: null };
  }
  if (!account || account.accountId !== principal.accountId) {
    return { allowed: false, reason: 'account_unavailable', quota: null };
  }
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(account.createdAt) || now < account.createdAt) {
    return { allowed: false, reason: 'invalid_time', quota: null };
  }

  const quota = resolveForumQuota(account, trustedPaidRecords, successfulContributionTimes, now);
  if (quota.kind === 'starter' && quota.remaining === 0) {
    return { allowed: false, reason: 'quota_exceeded', quota };
  }
  return { allowed: true, quota };
}

function isValidWriteMetadata(id: string, now: number): boolean {
  return typeof id === 'string' && id.trim().length >= 1 && id.length <= 160 && Number.isSafeInteger(now) && now >= 0;
}

function isValidPrincipal(principal: AuthenticatedForumPrincipal | null): principal is AuthenticatedForumPrincipal {
  return !!principal && typeof principal.accountId === 'string' && principal.accountId.trim().length > 0;
}

function visibleRoomIds(isAccountMember: boolean): CommonsForumRoomId[] {
  return COMMONS_FORUM_ROOMS
    .filter((room) => room.access === 'public' || isAccountMember)
    .map((room) => room.id);
}

async function hasStoredAccount(
  store: ForumReadStore,
  principal: AuthenticatedForumPrincipal | null,
): Promise<boolean> {
  if (!isValidPrincipal(principal)) return false;
  return (await store.findForumAccount(principal.accountId)) !== null;
}

function toThreadView(thread: ForumThreadRecord): ForumThreadView {
  return {
    id: thread.id,
    roomId: thread.roomId,
    title: thread.title,
    body: thread.body,
    intent: thread.intent,
    createdAt: thread.createdAt,
  };
}

function toReplyView(reply: ForumReplyRecord): ForumReplyView {
  return {
    id: reply.id,
    threadId: reply.threadId,
    body: reply.body,
    createdAt: reply.createdAt,
  };
}

/**
 * Server-side guest/member read policy. Guests query only public rooms; support
 * content is not included in the returned guest payload. A non-null principal
 * must already have been verified by the caller's authentication layer.
 */
export async function listVisibleForumThreads(
  store: ForumReadStore,
  principal: AuthenticatedForumPrincipal | null,
): Promise<readonly ForumThreadView[]> {
  const isAccountMember = await hasStoredAccount(store, principal);
  const threads = await store.listForumThreads(visibleRoomIds(isAccountMember));
  return threads.map(toThreadView);
}

/** A direct-ID read still checks room access before returning the thread/replies. */
export async function getVisibleForumThread(
  store: ForumReadStore,
  principal: AuthenticatedForumPrincipal | null,
  threadId: string,
): Promise<ForumThreadDetail | null> {
  const thread = await store.findForumThread(threadId);
  if (!thread) return null;
  const room = COMMONS_FORUM_ROOMS.find((candidate) => candidate.id === thread.roomId);
  if (!room || (room.access === 'members-only' && !(await hasStoredAccount(store, principal)))) return null;
  const replies = await store.listForumReplies(thread.id);
  return { ...toThreadView(thread), replies: replies.map(toReplyView) };
}

function accountFailure(reason: 'account_required' | 'account_unavailable'): ForumWriteResult<never> {
  return {
    ok: false,
    reason,
    message: reason === 'account_required'
      ? 'Sign in with an account to create a thread or reply.'
      : 'The account could not be verified for this action.',
  };
}

async function readCreationDecision(
  tx: ForumWriteTransaction,
  principal: AuthenticatedForumPrincipal,
  now: number,
): Promise<{
  account: ForumAccountRecord | null;
  paidRecords: readonly TrustedForumPaidRecord[];
  contributionTimes: readonly number[];
  decision: ForumCreationPolicyDecision;
}> {
  const account = await tx.findForumAccount(principal.accountId);
  const paidRecords = account ? await tx.listTrustedPaidRecords(principal.accountId) : [];
  const contributionTimes = account
    ? await tx.listSuccessfulContributionTimes(principal.accountId, now - STARTER_ROLLING_WINDOW_MS)
    : [];
  const decision = evaluateForumCreationPolicy({
    principal,
    account,
    trustedPaidRecords: paidRecords,
    successfulContributionTimes: contributionTimes,
    now,
  });
  return { account, paidRecords, contributionTimes, decision };
}

export async function createForumThread(
  store: CommonsForumStore,
  principal: AuthenticatedForumPrincipal | null,
  input: unknown,
  metadata: { readonly id: string; readonly now: number },
): Promise<ForumWriteResult<ForumThreadRecord>> {
  if (!isValidPrincipal(principal)) return accountFailure('account_required');
  const validation = validateForumThreadSubmission(input);
  if (!validation.ok) return { ok: false, reason: 'invalid_input', message: validation.message };
  if (!isValidWriteMetadata(metadata.id, metadata.now)) {
    return { ok: false, reason: 'invalid_time', message: 'The server could not validate this write time.' };
  }

  return store.withAtomicWrite(async (tx) => {
    const { account, paidRecords, contributionTimes, decision } = await readCreationDecision(tx, principal, metadata.now);
    if (!decision.allowed) {
      if (decision.reason === 'account_required' || decision.reason === 'account_unavailable') {
        return accountFailure(decision.reason);
      }
      return {
        ok: false,
        reason: decision.reason,
        message: decision.reason === 'quota_exceeded'
          ? 'The three-contribution starter limit is reached for the current 24-hour window.'
          : 'The account creation time could not be verified.',
        ...(decision.quota ? { quota: decision.quota } : {}),
      };
    }

    const record: ForumThreadRecord = {
      id: metadata.id,
      roomId: validation.value.roomId,
      authorAccountId: principal.accountId,
      title: validation.value.title,
      body: validation.value.body,
      intent: validation.value.intent ?? null,
      createdAt: metadata.now,
    };
    await tx.insertForumThread(record);
    const quota = account
      ? resolveForumQuota(account, paidRecords, [...contributionTimes, metadata.now], metadata.now)
      : decision.quota;
    return { ok: true, record, quota };
  });
}

export async function createForumReply(
  store: CommonsForumStore,
  principal: AuthenticatedForumPrincipal | null,
  threadId: string,
  input: unknown,
  metadata: { readonly id: string; readonly now: number },
): Promise<ForumWriteResult<ForumReplyRecord>> {
  if (!isValidPrincipal(principal)) return accountFailure('account_required');
  const validation = validateForumReplySubmission(input);
  if (!validation.ok) return { ok: false, reason: 'invalid_input', message: validation.message };
  if (typeof threadId !== 'string' || threadId.trim() === '') {
    return { ok: false, reason: 'thread_not_found', message: 'The thread is not available.' };
  }
  if (!isValidWriteMetadata(metadata.id, metadata.now)) {
    return { ok: false, reason: 'invalid_time', message: 'The server could not validate this write time.' };
  }

  return store.withAtomicWrite(async (tx) => {
    const { account, paidRecords, contributionTimes, decision } = await readCreationDecision(tx, principal, metadata.now);
    if (!decision.allowed) {
      if (decision.reason === 'account_required' || decision.reason === 'account_unavailable') {
        return accountFailure(decision.reason);
      }
      return {
        ok: false,
        reason: decision.reason,
        message: decision.reason === 'quota_exceeded'
          ? 'The three-contribution starter limit is reached for the current 24-hour window.'
          : 'The account creation time could not be verified.',
        ...(decision.quota ? { quota: decision.quota } : {}),
      };
    }

    const thread = await tx.findForumThread(threadId);
    if (!thread || !visibleRoomIds(true).includes(thread.roomId)) {
      return { ok: false, reason: 'thread_not_found', message: 'The thread is not available.' };
    }

    const record: ForumReplyRecord = {
      id: metadata.id,
      threadId: thread.id,
      authorAccountId: principal.accountId,
      body: validation.value.body,
      createdAt: metadata.now,
    };
    await tx.insertForumReply(record);
    const quota = account
      ? resolveForumQuota(account, paidRecords, [...contributionTimes, metadata.now], metadata.now)
      : decision.quota;
    return { ok: true, record, quota };
  });
}
