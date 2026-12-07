// Disposable Node 22 SQLite adapter for the Commons forum acceptance tests.
// This is a test fixture, not a production repository or migration. It uses a
// temporary local SQLite file so persistence can be checked across reopen.
import { DatabaseSync } from 'node:sqlite';

export const COMMONS_FORUM_TEST_DDL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS forum_accounts (
  account_id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL CHECK (created_at >= 0)
);

-- This table is written only by the test fixture's trusted seed helper. No
-- forum command accepts or writes a payment flag from a browser/client.
CREATE TABLE IF NOT EXISTS forum_trusted_paid_records (
  record_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES forum_accounts(account_id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('qualifying_purchase', 'paid_membership')),
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'active', 'ended')),
  starts_at INTEGER NOT NULL CHECK (starts_at >= 0),
  ends_at INTEGER,
  CHECK (
    (source = 'qualifying_purchase' AND status = 'confirmed' AND ends_at IS NULL)
    OR (source = 'paid_membership' AND status IN ('active', 'ended'))
  )
);

CREATE TABLE IF NOT EXISTS forum_threads (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL CHECK (room_id IN ('inner-revelations', 'pisces-pod', 'taurus-grove', 'seeking-support')),
  author_account_id TEXT NOT NULL REFERENCES forum_accounts(account_id),
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 3 AND 120),
  body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 10 AND 4000),
  intent TEXT CHECK (intent IS NULL OR intent IN ('listening', 'shared-experiences', 'advice')),
  created_at INTEGER NOT NULL CHECK (created_at >= 0)
);
CREATE INDEX IF NOT EXISTS forum_threads_room_created ON forum_threads(room_id, created_at DESC);
CREATE INDEX IF NOT EXISTS forum_threads_author_created ON forum_threads(author_account_id, created_at);

CREATE TABLE IF NOT EXISTS forum_replies (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
  author_account_id TEXT NOT NULL REFERENCES forum_accounts(account_id),
  body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 2000),
  created_at INTEGER NOT NULL CHECK (created_at >= 0)
);
CREATE INDEX IF NOT EXISTS forum_replies_thread_created ON forum_replies(thread_id, created_at);
CREATE INDEX IF NOT EXISTS forum_replies_author_created ON forum_replies(author_account_id, created_at);
`;

const toThread = (row) => ({
  id: row.id,
  roomId: row.room_id,
  authorAccountId: row.author_account_id,
  title: row.title,
  body: row.body,
  intent: row.intent,
  createdAt: row.created_at,
});

const toReply = (row) => ({
  id: row.id,
  threadId: row.thread_id,
  authorAccountId: row.author_account_id,
  body: row.body,
  createdAt: row.created_at,
});

export class SqliteCommonsForumStore {
  constructor(filename) {
    this.raw = new DatabaseSync(filename);
    this.raw.exec(COMMONS_FORUM_TEST_DDL);
    this.writeQueue = Promise.resolve();
    this.closed = false;
  }

  seedAccount(account) {
    this.raw.prepare('INSERT INTO forum_accounts (account_id, created_at) VALUES (?, ?)')
      .run(account.accountId, account.createdAt);
  }

  seedTrustedPaidRecord(recordId, record) {
    this.raw.prepare(`
      INSERT INTO forum_trusted_paid_records
        (record_id, account_id, source, status, starts_at, ends_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(recordId, record.accountId, record.source, record.status, record.startsAt, record.endsAt);
  }

  async withAtomicWrite(operation) {
    if (this.closed) throw new Error('SQLite forum test store is closed.');

    // Serialize callbacks on this connection. BEGIN IMMEDIATE also takes the
    // SQLite write reservation before the count/policy/insert sequence.
    const previous = this.writeQueue;
    let release;
    this.writeQueue = new Promise((resolve) => { release = resolve; });
    await previous;

    let transactionStarted = false;
    try {
      this.raw.exec('BEGIN IMMEDIATE');
      transactionStarted = true;
      const result = await operation(this);
      this.raw.exec('COMMIT');
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) {
        try { this.raw.exec('ROLLBACK'); } catch { /* preserve original failure */ }
      }
      throw error;
    } finally {
      release();
    }
  }

  async findForumAccount(accountId) {
    const row = this.raw.prepare('SELECT account_id, created_at FROM forum_accounts WHERE account_id = ?')
      .get(accountId);
    return row ? { accountId: row.account_id, createdAt: row.created_at } : null;
  }

  async listTrustedPaidRecords(accountId) {
    return this.raw.prepare(`
      SELECT account_id, source, status, starts_at, ends_at
      FROM forum_trusted_paid_records
      WHERE account_id = ?
      ORDER BY starts_at, record_id
    `).all(accountId).map((row) => ({
      accountId: row.account_id,
      source: row.source,
      status: row.status,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
    }));
  }

  async listSuccessfulContributionTimes(accountId, since) {
    return this.raw.prepare(`
      SELECT created_at FROM forum_threads
      WHERE author_account_id = ? AND created_at > ?
      UNION ALL
      SELECT created_at FROM forum_replies
      WHERE author_account_id = ? AND created_at > ?
    `).all(accountId, since, accountId, since).map((row) => row.created_at);
  }

  async listForumThreads(roomIds) {
    if (!roomIds.length) return [];
    const placeholders = roomIds.map(() => '?').join(', ');
    return this.raw.prepare(`
      SELECT id, room_id, author_account_id, title, body, intent, created_at
      FROM forum_threads
      WHERE room_id IN (${placeholders})
      ORDER BY created_at DESC, id
    `).all(...roomIds).map(toThread);
  }

  async findForumThread(threadId) {
    const row = this.raw.prepare(`
      SELECT id, room_id, author_account_id, title, body, intent, created_at
      FROM forum_threads WHERE id = ?
    `).get(threadId);
    return row ? toThread(row) : null;
  }

  async listForumReplies(threadId) {
    return this.raw.prepare(`
      SELECT id, thread_id, author_account_id, body, created_at
      FROM forum_replies WHERE thread_id = ?
      ORDER BY created_at, id
    `).all(threadId).map(toReply);
  }

  async insertForumThread(thread) {
    this.raw.prepare(`
      INSERT INTO forum_threads
        (id, room_id, author_account_id, title, body, intent, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(thread.id, thread.roomId, thread.authorAccountId, thread.title, thread.body, thread.intent, thread.createdAt);
  }

  async insertForumReply(reply) {
    this.raw.prepare(`
      INSERT INTO forum_replies (id, thread_id, author_account_id, body, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(reply.id, reply.threadId, reply.authorAccountId, reply.body, reply.createdAt);
  }

  countSuccessfulContributions(accountId) {
    const row = this.raw.prepare(`
      SELECT
        (SELECT COUNT(*) FROM forum_threads WHERE author_account_id = ?) +
        (SELECT COUNT(*) FROM forum_replies WHERE author_account_id = ?) AS contribution_count
    `).get(accountId, accountId);
    return row.contribution_count;
  }

  close() {
    if (!this.closed) {
      this.raw.close();
      this.closed = true;
    }
  }
}
