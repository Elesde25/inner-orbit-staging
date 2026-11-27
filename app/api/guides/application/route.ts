import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function accountId(request: Request) {
  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token || !env.DB) return null;
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('');
  const row = await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?')
    .bind(hash, Date.now()).first<{ user_id: string }>();
  return row?.user_id || null;
}

async function handle(request: Request) {
  // Policy and terms approval must precede collection of any provider application.
  if (env.GUIDES_APPLICATIONS_ENABLED !== 'true' || !env.GUIDES_TERMS_VERSION) {
    return json({ error: 'Guide applications are closed.' }, 404);
  }
  if (!env.DB) return json({ error: 'Guide application storage unavailable.' }, 503);
  if (request.method === 'POST') {
    const url = new URL(request.url);
    if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type') !== 'application/json') {
      return json({ error: 'Submit the application from Inner Orbit.' }, 403);
    }
  }

  const owner = await accountId(request);
  if (!owner) return json({ error: 'Sign in to manage your application.' }, 401);

  if (request.method === 'GET') {
    const row = await env.DB.prepare(`SELECT display_name,bio,credential_disclosure,status,
      terms_version,terms_accepted_at,updated_at
      FROM guide_providers WHERE account_id=?`).bind(owner).first();
    return json({ application: row || null });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const raw = await request.text();
  if (raw.length > 6000) return json({ error: 'Application is too long.' }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Invalid application data.' }, 400); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid application data.' }, 400);
  if (body.acceptedTerms !== true || body.termsVersion !== env.GUIDES_TERMS_VERSION) {
    return json({ error: 'Accept the current provider terms before saving.' }, 400);
  }
  const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
  const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
  const disclosure = typeof body.credentialDisclosure === 'string' ? body.credentialDisclosure.trim() : '';
  const status = body.action === 'submit' ? 'submitted' : body.action === 'save' ? 'draft' : null;
  if (!status || displayName.length < 2 || displayName.length > 80 || bio.length > 2000 || disclosure.length > 1000) {
    return json({ error: 'Check the application fields and action.' }, 400);
  }
  if (status === 'submitted' && (bio.length < 20 || disclosure.length < 2)) {
    return json({ error: 'Add a service description and qualification disclosure before submitting.' }, 400);
  }

  const now = Date.now();
  const existing = await env.DB.prepare('SELECT status FROM guide_providers WHERE account_id=?')
    .bind(owner).first<{ status: string }>();
  if (existing && !['draft', 'rejected'].includes(existing.status)) {
    return json({ error: 'This application is under review or already decided.' }, 409);
  }
  if (existing) {
    const updated = await env.DB.prepare(`UPDATE guide_providers SET display_name=?,bio=?,
      credential_disclosure=?,terms_version=?,terms_accepted_at=?,status=?,
      reviewer_id=NULL,reviewed_at=NULL,review_note=NULL,verification_reference=NULL,updated_at=?
      WHERE account_id=? AND status IN ('draft','rejected') RETURNING id`)
      .bind(displayName, bio, disclosure, env.GUIDES_TERMS_VERSION, now, status, now, owner)
      .first<{ id: string }>();
    if (!updated) return json({ error: 'Application changed. Reload before saving.' }, 409);
  } else {
    const inserted = await env.DB.prepare(`INSERT INTO guide_providers
      (id,account_id,display_name,bio,credential_disclosure,terms_version,terms_accepted_at,status,created_at,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account_id) DO NOTHING RETURNING id`)
      .bind(crypto.randomUUID(), owner, displayName, bio, disclosure,
        env.GUIDES_TERMS_VERSION, now, status, now, now).first<{ id: string }>();
    if (!inserted) return json({ error: 'Application changed. Reload before saving.' }, 409);
  }
  return json({ status, updatedAt: now }, existing ? 200 : 201);
}

async function safe(request: Request) {
  try { return await handle(request); }
  catch { return json({ error: 'Guide application unavailable. No records were overwritten.' }, 503); }
}

export { safe as GET, safe as POST };
