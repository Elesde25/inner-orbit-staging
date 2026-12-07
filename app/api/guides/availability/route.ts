import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

type Slot = {
  id: string;
  offering_id: string;
  starts_at: number;
  ends_at: number;
  time_zone: string;
};

export async function GET() {
  const horizon = Number(env.GUIDES_MAX_HORIZON_DAYS);
  if (env.GUIDES_MARKETPLACE_ENABLED !== 'true' || env.GUIDES_SCHEDULING_ENABLED !== 'true' ||
      !Number.isInteger(horizon) || horizon < 1 || horizon > 365 ||
      env.GUIDES_SLOT_BUFFER_MINUTES !== '0') return json({ slots: [], available: false });
  if (!env.DB) return json({ error: 'Guide availability unavailable.' }, 503);
  const now = Date.now();
  try {
    const rows = await env.DB.prepare(`SELECT s.id,s.offering_id,s.starts_at,s.ends_at,s.time_zone
      FROM guide_availability_slots AS s
      JOIN guide_offerings AS o ON o.id=s.offering_id AND o.status='approved'
      JOIN guide_providers AS p ON p.id=s.provider_id AND p.status='approved'
      WHERE s.status='open' AND s.starts_at>? AND s.starts_at<=?
        AND NOT EXISTS (SELECT 1 FROM guide_reservations AS r
          WHERE r.slot_id=s.id AND (r.status IN ('confirmed','completed')
            OR (r.status='held' AND r.expires_at>?)))
      ORDER BY s.starts_at ASC,s.id ASC LIMIT 300`)
      .bind(now, now + horizon * 86400000, now).all<Slot>();
    return json({
      slots: rows.results.map(slot => ({
        id: slot.id,
        offeringId: slot.offering_id,
        startsAt: slot.starts_at,
        endsAt: slot.ends_at,
        timeZone: slot.time_zone,
      })),
      available: true,
    });
  } catch {
    return json({ error: 'Guide availability unavailable.' }, 503);
  }
}
