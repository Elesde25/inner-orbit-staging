export type SitemapEntry = { path: string; lastmod?: string };

export const xmlEscape = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

/**
 * Serialize sitemap entries to XML. A `<lastmod>` element is emitted only when
 * a real date is present; the homepage deliberately has no fabricated date.
 */
export function renderSitemap(origin: string, urls: SitemapEntry[]): string {
  const body = urls
    .map(item => `<url><loc>${xmlEscape(new URL(item.path, origin).toString())}</loc>${item.lastmod ? `<lastmod>${xmlEscape(item.lastmod)}</lastmod>` : ''}</url>`)
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}
