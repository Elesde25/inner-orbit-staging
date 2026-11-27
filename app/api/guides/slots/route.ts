import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

function schedulingPolicy() {
  const lead = Number(env.GUIDES_MIN_LEAD_MINUTES);
  const horizon = Number(env.GUIDES_MAX_HORIZON_DAYS);
  if (env.GUIDES_SCHEDULING_ENABLED !== 'true' || !env.GUIDES_TERMS_VERSION ||
      !Number.isInteger(lead) || lead < 0 || lead > 10080 ||
      !Number.isInteger(horizon) || horizon < 1 || horizon > 365 ||
      env.GUIDES_SLOT_BUFFER_MINUTES !== '0') return null;
  return { lead, horizon };
}

async function handle(request: Request) {
  const policy = schedulingPolicy();
  if (!policy) return json({ error: 'Guide scheduling is closed.' }, 404);
  if (!env.DB) return json({ error: 'Guide scheduling unavailable.' }, 503);
  if (request.method === 'POST') {
    const url = new URL(request.url);
    if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type') !== 'application/json') {
      return json({ error: 'Manage slots from Inner Orbit.' }, 403);
    }
  }
  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return json({ error: 'Sign in to manage slots.' }, 401);
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('');
  const owner = await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?')
    .bind(digest, Date.now()).first<{ user_id: string }>();
  if (!owner) return json({ error: 'Your session ended.' }, 401);
  const provider = await env.DB.prepare(`SELECT id FROM guide_providers WHERE account_id=?
    AND status='approved' AND terms_version=? AND terms_accepted_at IS NOT NULL`)
    .bind(owner.user_id, env.GUIDES_TERMS_VERSION).first<{ id: string }>();
  if (!provider) return json({ error: 'An approved provider with current terms is required.' }, 403);

  if (request.method === 'GET') {
    const result = await env.DB.prepare(`SELECT s.id,s.offering_id,s.starts_at,s.ends_at,s.time_zone,s.status,
      r.status AS reservation_status FROM guide_availability_slots AS s
      LEFT JOIN guide_reservations AS r ON r.slot_id=s.id
        AND (r.status IN ('confirmed','completed') OR (r.status='held' AND r.expires_at>?))
      WHERE s.provider_id=? AND s.ends_at>? ORDER BY s.starts_at ASC LIMIT 100`)
      .bind(Date.now(), provider.id, Date.now()).all();
    return json({ slots: result.results });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  const raw = await request.text();
  if (raw.length > 1000) return json({ error: 'Slot request is too long.' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid slot request.' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid slot request.' }, 400);

  if (body.action === 'close') {
    const slotId = typeof body.slotId === 'string' ? body.slotId : '';
    if (!slotId || slotId.length > 100) return json({ error: 'Choose a slot.' }, 400);
    let updated: { id: string } | undefined;
    try {
      const now = Date.now();
      const results = await env.DB.batch([
        env.DB.prepare(`UPDATE guide_reservations SET status='expired',updated_at=?
          WHERE slot_id=? AND status='held' AND expires_at<=? AND EXISTS
          (SELECT 1 FROM guide_availability_slots WHERE id=? AND provider_id=? AND status='open')`)
          .bind(now, slotId, now, slotId, provider.id),
        env.DB.prepare(`UPDATE guide_availability_slots SET status='closed',updated_at=?
          WHERE id=? AND provider_id=? AND status='open' RETURNING id`)
          .bind(now, slotId, provider.id),
      ]);
      updated = results[1].results[0] as { id: string } | undefined;
    } catch (error) {
      if (String(error).includes('Guide slot has an active reservation')) {
        return json({ error: 'Release or resolve this reservation before closing its slot.' }, 409);
      }
      throw error;
    }
    if (!updated) return json({ error: 'Slot changed or belongs to another provider.' }, 409);
    return json({ slotId, status: 'closed' });
  }
  if (body.action !== 'create') return json({ error: 'Choose create or close.' }, 400);
  const offeringId = typeof body.offeringId === 'string' ? body.offeringId : '';
  const startsAt = body.startsAt;
  const timeZone = typeof body.timeZone === 'string' ? body.timeZone.trim() : '';
  if (!offeringId || offeringId.length > 100 || typeof startsAt !== 'number' || !Number.isSafeInteger(startsAt) ||
      timeZone.length < 1 || timeZone.length > 64) return json({ error: 'Check slot time and offering.' }, 400);
  try { new Intl.DateTimeFormat('en', { timeZone }); }
  catch { return json({ error: 'Choose a valid IANA time zone.' }, 400); }
  const now = Date.now();
  if (startsAt < now + policy.lead * 60000 || startsAt > now + policy.horizon * 86400000) {
    return json({ error: 'Slot is outside the approved scheduling window.' }, 400);
  }
  const offering = await env.DB.prepare(`SELECT duration_minutes FROM guide_offerings
    WHERE id=? AND provider_id=? AND status='approved'`)
    .bind(offeringId, provider.id).first<{ duration_minutes: number }>();
  if (!offering) return json({ error: 'Approved offering unavailable.' }, 404);
  const endsAt = startsAt + offering.duration_minutes * 60000;
  const slotId = crypto.randomUUID();
  try {
    const inserted = await env.DB.prepare(`INSERT INTO guide_availability_slots
      (id,provider_id,offering_id,starts_at,ends_at,time_zone,status,created_at,updated_at)
      SELECT ?,p.id,o.id,?,?,?,'open',?,? FROM guide_providers AS p
      JOIN guide_offerings AS o ON o.provider_id=p.id AND o.id=? AND o.status='approved'
      WHERE p.id=? AND p.status='approved' AND p.terms_version=? AND p.terms_accepted_at IS NOT NULL
      RETURNING id`)
      .bind(slotId, startsAt, endsAt, timeZone, now, now, offeringId, provider.id,
        env.GUIDES_TERMS_VERSION).first<{ id: string }>();
    if (!inserted) return json({ error: 'Provider or offering changed. Reload before scheduling.' }, 409);
  } catch (error) {
    if (String(error).includes('Overlapping guide slot')) return json({ error: 'This time overlaps an open slot.' }, 409);
    if (String(error).includes('Guide slot offering mismatch')) return json({ error: 'Provider or offering changed. Reload before scheduling.' }, 409);
    throw error;
  }
  return json({ slotId, startsAt, endsAt, timeZone, status: 'open' }, 201);
}

async function safe(request: Request) {
  try { return await handle(request); }
  catch { return json({ error: 'Guide scheduling unavailable. No slot change was confirmed.' }, 503); }
}

export { safe as GET, safe as POST };
