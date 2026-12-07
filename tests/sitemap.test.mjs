import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderSitemap } from '../lib/sitemap.ts';
import { journalArticles, isJournalArticleIndexable } from '../lib/journal.ts';

const origin = 'https://inner-orbit.example';

// The homepage has no real modification date and must not invent one.
const homeOnly = renderSitemap(origin, [{ path: '/' }]);
assert.doesNotMatch(homeOnly, /undefined|NaN/, 'sitemap must never contain undefined or NaN');
assert.match(homeOnly, /^<\?xml version="1\.0" encoding="UTF-8"\?><urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/, 'root element is urlset');
assert.match(homeOnly, /<loc>https:\/\/inner-orbit\.example\/<\/loc>/, 'homepage URL is present');
assert.doesNotMatch(homeOnly, /<lastmod>/, 'homepage has no fabricated lastmod');

// Entries with real dates keep them.
const withDates = renderSitemap(origin, [
  { path: '/journal', lastmod: '2026-11-30' },
  { path: '/journal/example', lastmod: '2026-11-29' },
]);
assert.match(withDates, /<loc>https:\/\/inner-orbit\.example\/journal<\/loc><lastmod>2026-11-30<\/lastmod>/, 'journal index lastmod is rendered');
assert.match(withDates, /<loc>https:\/\/inner-orbit\.example\/journal\/example<\/loc><lastmod>2026-11-29<\/lastmod>/, 'article lastmod is rendered');

// XML escaping for query strings and ampersands.
const escaped = renderSitemap(origin, [{ path: '/search?q=a&b=c' }]);
assert.doesNotMatch(escaped, /&(?!amp;|lt;|gt;|quot;|apos;)/, 'special characters are escaped');
assert.match(escaped, /a&amp;b=c/, 'ampersands are escaped');
assert.equal(escaped.match(/&/g).length, 1, 'no double-escaping');

// Only indexable journal articles may appear, and each carries a real date.
const published = journalArticles.filter(article => isJournalArticleIndexable(article));
for (const article of published) {
  assert.ok(article.modifiedAt || article.publishedAt, `${article.slug} has a date for lastmod`);
}
const route = await readFile(new URL('../app/sitemap.xml/route.ts', import.meta.url), 'utf8');
assert.match(route, /renderSitemap\(origin, urls\)/, 'route uses the shared serializer');
assert.doesNotMatch(route, /<lastmod>\$\{item\.lastmod\}<\/lastmod>/, 'route no longer unconditionally renders lastmod');

console.log(`PASS sitemap: no undefined/NaN, homepage has no fake date, ${published.length} indexable article(s) carry dates, escaping is correct.`);
