import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

export async function GET(request: Request) {
  if (env.GUIDES_REVIEW_ENABLED !== 'true') return json({ error: 'Guide review is closed.' }, 404);
  if (!env.DB) return json({ error: 'Guide review unavailable.' }, 503);

  const token = request.headers.get('cookie')?.match(/(?:^|;\s*)io_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return json({ error: 'Sign in to review guides.' }, 401);
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))),
    byte => byte.toString(16).padStart(2, '0'),
  ).join('');

  try {
    const user = await env.DB.prepare('SELECT user_id FROM sessions WHERE token=? AND expires>?')
      .bind(digest, Date.now()).first<{ user_id: string }>();
    if (!user) return json({ error: 'Your session ended.' }, 401);
    const moderators = new Set((env.IO_MODERATOR_ACCOUNT_IDS || '').split(',').map(id => id.trim()).filter(Boolean));
    if (!moderators.has(user.user_id)) return json({ error: 'Review access is not configured for this account.' }, 403);

    const [providers, offerings] = await Promise.all([
      env.DB.prepare(`SELECT id,account_id,display_name,bio,credential_disclosure,
        verification_reference,terms_version,terms_accepted_at,created_at,updated_at
        FROM guide_providers WHERE status='submitted' ORDER BY updated_at ASC LIMIT 100`).all(),
      env.DB.prepare(`SELECT id,provider_id,title,description,category,duration_minutes,created_at,updated_at
        FROM guide_offerings WHERE status='submitted' ORDER BY updated_at ASC LIMIT 100`).all(),
    ]);
    return json({ providers: providers.results, offerings: offerings.results });
  } catch {
    return json({ error: 'Guide review unavailable.' }, 503);
  }
}
