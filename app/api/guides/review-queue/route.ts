import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function authorize(request: Request): Promise<{ userId: string } | { response: Response }> {
  if (env.GUIDES_REVIEW_ENABLED !== 'true') return { response: json({ error: 'Guide review is closed.' }, 404) };
  if (!env.DB) return { response: json({ error: 'Guide review unavailable.' }, 503) };

  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return { response: json({ error: 'Sign in to review guides.' }, 401) };
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('');

  const user = await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?')
    .bind(digest, Date.now()).first<{ user_id: string }>();
  if (!user) return { response: json({ error: 'Your session ended.' }, 401) };
  const moderators = new Set((env.IO_MODERATOR_ACCOUNT_IDS || '').split(',').map(id => id.trim()).filter(Boolean));
  if (!moderators.has(user.user_id)) return { response: json({ error: 'Review access is not configured for this account.' }, 403) };
  return { userId: user.user_id };
}

async function handle(request: Request) {
  if (request.method === 'POST') {
    const url = new URL(request.url);
    if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type') !== 'application/json') {
      return json({ error: 'Submit reviews from Inner Orbit.' }, 403);
    }
  }
  const access = await authorize(request);
  if ('response' in access) return access.response;
  if (!env.DB) return json({ error: 'Guide review unavailable.' }, 503);

  if (request.method === 'GET') {
    const [providers, offerings] = await Promise.all([
      env.DB.prepare(`SELECT id,account_id,display_name,bio,credential_disclosure,
        verification_reference,terms_version,terms_accepted_at,created_at,updated_at
        FROM guide_providers WHERE status='submitted' ORDER BY updated_at ASC LIMIT 100`).all(),
      env.DB.prepare(`SELECT id,provider_id,title,description,category,duration_minutes,created_at,updated_at
        FROM guide_offerings WHERE status='submitted' ORDER BY updated_at ASC LIMIT 100`).all(),
    ]);
    return json({ providers: providers.results, offerings: offerings.results });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const raw = await request.text();
  if (raw.length > 2000) return json({ error: 'Review is too long.' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid review data.' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid review data.' }, 400);
  const note = typeof body.note === 'string' ? body.note.trim() : '';
  if (note.length < 10 || note.length > 1000) {
    return json({ error: 'Explain the review decision.' }, 400);
  }
  const decision = body.decision;
  if (decision === 'rejectOffering' || decision === 'pauseOffering') {
    const offeringId = typeof body.offeringId === 'string' ? body.offeringId : '';
    if (!offeringId || offeringId.length > 100) return json({ error: 'Choose an offering.' }, 400);
    const next = decision === 'rejectOffering' ? 'rejected' : 'paused';
    const prior = decision === 'rejectOffering' ? 'submitted' : 'approved';
    const parent = decision === 'rejectOffering' ? "('submitted','approved')" : "('approved')";
    const now = Date.now();
    const offeringUpdate = env.DB.prepare(`UPDATE guide_offerings SET status=?,reviewer_id=?,
      reviewed_at=?,review_note=?,updated_at=? WHERE id=? AND status=? AND EXISTS
      (SELECT 1 FROM guide_providers WHERE id=guide_offerings.provider_id AND status IN ${parent})`)
      .bind(next, access.userId, now, note, now, offeringId, prior);
    const expireHolds = env.DB.prepare(`UPDATE guide_reservations SET status='expired',updated_at=?
      WHERE status='held' AND expires_at<=? AND slot_id IN
      (SELECT id FROM guide_availability_slots WHERE offering_id=? AND status='open') AND EXISTS
      (SELECT 1 FROM guide_offerings WHERE id=? AND status=? AND reviewer_id=? AND reviewed_at=?)`)
      .bind(now, now, offeringId, offeringId, next, access.userId, now);
    const slotUpdate = env.DB.prepare(`UPDATE guide_availability_slots SET status='closed',updated_at=?
      WHERE offering_id=? AND status='open' AND NOT EXISTS
      (SELECT 1 FROM guide_reservations WHERE slot_id=guide_availability_slots.id
        AND status IN ('held','confirmed')) AND EXISTS
      (SELECT 1 FROM guide_offerings WHERE id=? AND status=? AND reviewer_id=? AND reviewed_at=?)`)
      .bind(now, offeringId, offeringId, next, access.userId, now);
    const results = await env.DB.batch([offeringUpdate, expireHolds, slotUpdate]);
    if (results[0].meta.changes !== 1) return json({ error: 'This offering changed or is unavailable.' }, 409);
    return json({ offeringId, status: next });
  }
  const providerId = typeof body.providerId === 'string' ? body.providerId : '';
  if (providerId.length < 1 || providerId.length > 100) {
    return json({ error: 'Choose a provider.' }, 400);
  }
  if (decision !== 'reject' && decision !== 'suspend') {
    return json({ error: 'Only protective review decisions are available.' }, 400);
  }
  const priorStatus = decision === 'reject' ? 'submitted' : 'approved';
  const nextStatus = decision === 'reject' ? 'rejected' : 'suspended';
  const now = Date.now();
  const providerUpdate = env.DB.prepare(`UPDATE guide_providers SET status=?,reviewer_id=?,
    reviewed_at=?,review_note=?,updated_at=? WHERE id=? AND status=?`)
    .bind(nextStatus, access.userId, now, note, now, providerId, priorStatus);
  const offeringUpdate = decision === 'reject'
    ? env.DB.prepare(`UPDATE guide_offerings SET status='rejected',reviewer_id=?,reviewed_at=?,review_note=?,updated_at=?
      WHERE provider_id=? AND status='submitted' AND EXISTS
      (SELECT 1 FROM guide_providers WHERE id=? AND status='rejected' AND reviewer_id=? AND reviewed_at=?)`)
      .bind(access.userId, now, note, now, providerId, providerId, access.userId, now)
    : env.DB.prepare(`UPDATE guide_offerings SET status='paused',reviewer_id=?,reviewed_at=?,review_note=?,updated_at=?
      WHERE provider_id=? AND status='approved' AND EXISTS
      (SELECT 1 FROM guide_providers WHERE id=? AND status='suspended' AND reviewer_id=? AND reviewed_at=?)`)
      .bind(access.userId, now, note, now, providerId, providerId, access.userId, now);
  const expireHolds = env.DB.prepare(`UPDATE guide_reservations SET status='expired',updated_at=?
    WHERE status='held' AND expires_at<=? AND slot_id IN
    (SELECT id FROM guide_availability_slots WHERE provider_id=? AND status='open') AND EXISTS
    (SELECT 1 FROM guide_providers WHERE id=? AND status=? AND reviewer_id=? AND reviewed_at=?)`)
    .bind(now, now, providerId, providerId, nextStatus, access.userId, now);
  const slotUpdate = env.DB.prepare(`UPDATE guide_availability_slots SET status='closed',updated_at=?
    WHERE provider_id=? AND status='open' AND NOT EXISTS
    (SELECT 1 FROM guide_reservations WHERE slot_id=guide_availability_slots.id
      AND status IN ('held','confirmed')) AND EXISTS
    (SELECT 1 FROM guide_providers WHERE id=? AND status=? AND reviewer_id=? AND reviewed_at=?)`)
    .bind(now, providerId, providerId, nextStatus, access.userId, now);
  const results = await env.DB.batch([providerUpdate, offeringUpdate, expireHolds, slotUpdate]);
  if (results[0].meta.changes !== 1) return json({ error: 'This provider changed or is unavailable.' }, 409);
  return json({ providerId, status: nextStatus });
}

async function safe(request: Request) {
  try { return await handle(request); }
  catch { return json({ error: 'Guide review unavailable. No decision was saved.' }, 503); }
}

export { safe as GET, safe as POST };
