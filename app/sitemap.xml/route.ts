import { isJournalArticleIndexable, journalArticles } from '@/lib/journal';
import { renderSitemap } from '@/lib/sitemap';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const published = journalArticles.filter(article => isJournalArticleIndexable(article));
  const urls = [
    { path: '/' },
    { path: '/observatory/' },
    ...(published.length ? [{ path: '/journal', lastmod: published.map(article => article.modifiedAt ?? article.publishedAt!).sort().at(-1)! }] : []),
    ...published.map(article => ({ path: `/journal/${article.slug}`, lastmod: article.modifiedAt ?? article.publishedAt! })),
  ];
  return new Response(renderSitemap(origin, urls), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
