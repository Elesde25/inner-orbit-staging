import { isJournalArticleIndexable, journalArticles } from '@/lib/journal';

export const dynamic = 'force-dynamic';

const xmlEscape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

export function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const published = journalArticles.filter(article => isJournalArticleIndexable(article));
  const urls = [
    { path: '/' },
    ...(published.length ? [{ path: '/journal', lastmod: published.map(article => article.modifiedAt ?? article.publishedAt!).sort().at(-1)! }] : []),
    ...published.map(article => ({ path: `/journal/${article.slug}`, lastmod: article.modifiedAt ?? article.publishedAt! })),
  ];
  const body = urls.map(item => `<url><loc>${xmlEscape(new URL(item.path, origin).toString())}</loc><lastmod>${item.lastmod}</lastmod></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
