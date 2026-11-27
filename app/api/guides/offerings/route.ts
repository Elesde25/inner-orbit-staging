import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function handle(request: Request) {
  if (env.GUIDES_APPLICATIONS_ENABLED !== 'true' || !env.GUIDES_TERMS_VERSION) {
    return json({ error: 'Guide offerings are closed.' }, 404);
  }
  if (!env.DB) return json({ error: 'Guide offerings unavailable.' }, 503);
  if (request.method === 'POST') {
    const url = new URL(request.url);
    if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type') !== 'application/json') {
      return json({ error: 'Save offerings from Inner Orbit.' }, 403);
    }
  }
  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return json({ error: 'Sign in to manage offerings.' }, 401);
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('');
  const owner = await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?')
    .bind(digest, Date.now()).first<{ user_id: string }>();
  if (!owner) return json({ error: 'Your session ended.' }, 401);
  const provider = await env.DB.prepare('SELECT id,status,terms_version,terms_accepted_at FROM guide_providers WHERE account_id=?')
    .bind(owner.user_id).first<{ id: string; status: string; terms_version: string | null; terms_accepted_at: number | null }>();
  if (!provider || provider.status === 'rejected' || provider.status === 'suspended') {
    return json({ error: 'An active provider application is required.' }, 403);
  }
  if (provider.terms_version !== env.GUIDES_TERMS_VERSION || !provider.terms_accepted_at) {
    return json({ error: 'Accept the current provider terms before managing offerings.' }, 409);
  }

  if (request.method === 'GET') {
    const rows = await env.DB.prepare(`SELECT id,title,description,category,duration_minutes,status,updated_at
      FROM guide_offerings WHERE provider_id=? ORDER BY updated_at DESC LIMIT 100`)
      .bind(provider.id).all();
    return json({ offerings: rows.results });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const raw = await request.text();
  if (raw.length > 5000) return json({ error: 'Offering is too long.' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid offering data.' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid offering data.' }, 400);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const duration = typeof body.durationMinutes === 'number' ? body.durationMinutes : NaN;
  const status = body.action === 'submit' ? 'submitted' : body.action === 'save' ? 'draft' : null;
  if (!status || title.length < 3 || title.length > 100 || description.length > 2000 ||
      category.length < 2 || category.length > 60 || !Number.isInteger(duration) ||
      Number(duration) < 15 || Number(duration) > 240) {
    return json({ error: 'Check the offering fields and action.' }, 400);
  }
  if (status === 'submitted') {
    const allowed = new Set((env.GUIDES_ALLOWED_CATEGORIES || '').split(',').map(value => value.trim()).filter(Boolean));
    if (!allowed.has(category)) return json({ error: 'This service category is not approved for submission.' }, 403);
    if (!['submitted', 'approved'].includes(provider.status) || description.length < 40) {
      return json({ error: 'Submit the provider application and add a full service description first.' }, 400);
    }
  }

  const now = Date.now();
  const offeringId = typeof body.offeringId === 'string' ? body.offeringId : '';
  const eligibleStatuses = status === 'submitted' ? "('submitted','approved')" : "('draft','submitted','approved')";
  if (offeringId) {
    if (offeringId.length > 100) return json({ error: 'Invalid offering ID.' }, 400);
    const updated = await env.DB.prepare(`UPDATE guide_offerings SET title=?,description=?,category=?,
      duration_minutes=?,status=?,reviewer_id=NULL,reviewed_at=NULL,review_note=NULL,updated_at=?
      WHERE id=? AND provider_id=? AND status IN ('draft','rejected')
      AND EXISTS (SELECT 1 FROM guide_providers WHERE id=? AND status IN ${eligibleStatuses}
        AND terms_version=? AND terms_accepted_at IS NOT NULL) RETURNING id`)
      .bind(title, description, category, duration, status, now, offeringId, provider.id,
        provider.id, env.GUIDES_TERMS_VERSION)
      .first<{ id: string }>();
    if (!updated) return json({ error: 'Offering changed, is under review, or belongs to another provider.' }, 409);
    return json({ offeringId, status, updatedAt: now });
  }
  const id = crypto.randomUUID();
  const inserted = await env.DB.prepare(`INSERT INTO guide_offerings
    (id,provider_id,title,description,category,duration_minutes,status,created_at,updated_at)
    SELECT ?,p.id,?,?,?,?,?,?,? FROM guide_providers AS p WHERE p.id=?
      AND p.status IN ${eligibleStatuses} AND p.terms_version=? AND p.terms_accepted_at IS NOT NULL
    RETURNING id`)
    .bind(id, title, description, category, duration, status, now, now,
      provider.id, env.GUIDES_TERMS_VERSION).first<{ id: string }>();
  if (!inserted) return json({ error: 'Provider status changed. Reload before saving.' }, 409);
  return json({ offeringId: id, status, updatedAt: now }, 201);
}

async function safe(request: Request) {
  try { return await handle(request); }
  catch { return json({ error: 'Guide offerings unavailable. No records were overwritten.' }, 503); }
}

export { safe as GET, safe as POST };
