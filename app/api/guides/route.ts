import { env } from 'cloudflare:workers';

export const dynamic = 'force-dynamic';

type GuideRow = {
  provider_id: string;
  display_name: string;
  bio: string;
  credential_disclosure: string;
  provider_reviewed_at: number;
  offering_id: string;
  title: string;
  description: string;
  category: string;
  duration_minutes: number;
};

const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

export async function GET() {
  // Keep the catalogue closed until marketplace policy and provider verification are approved.
  if (env.GUIDES_MARKETPLACE_ENABLED !== 'true') {
    return Response.json({ guides: [], available: false }, { headers });
  }
  if (!env.DB) {
    return Response.json({ error: 'Guide catalogue unavailable.' }, { status: 503, headers });
  }

  try {
    const result = await env.DB.prepare(`
      SELECT p.id AS provider_id, p.display_name, p.bio, p.credential_disclosure,
        p.reviewed_at AS provider_reviewed_at,
        o.id AS offering_id, o.title, o.description, o.category, o.duration_minutes
      FROM guide_providers AS p
      JOIN guide_offerings AS o ON o.provider_id = p.id
      WHERE p.status = 'approved' AND o.status = 'approved'
        AND p.reviewer_id IS NOT NULL AND p.reviewed_at IS NOT NULL
        AND o.reviewer_id IS NOT NULL AND o.reviewed_at IS NOT NULL
      ORDER BY p.display_name, o.title, o.id
      LIMIT 100
    `).all<GuideRow>();
    return Response.json({
      guides: result.results.map(row => ({
        providerId: row.provider_id,
        displayName: row.display_name,
        bio: row.bio,
        credentialDisclosure: row.credential_disclosure,
        reviewedAt: row.provider_reviewed_at,
        offering: {
          id: row.offering_id,
          title: row.title,
          description: row.description,
          category: row.category,
          durationMinutes: row.duration_minutes,
        },
      })),
      available: true,
    }, { headers });
  } catch {
    return Response.json({ error: 'Guide catalogue unavailable.' }, { status: 503, headers });
  }
}
