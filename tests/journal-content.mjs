import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';

const bundlePath = '/tmp/inner-orbit-journal-content-test.mjs';
await build({
  entryPoints: ['lib/journal.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: bundlePath,
});

const { journalArticles, isJournalArticleIndexable } = await import(pathToFileURL(bundlePath).href);
const slugs = journalArticles.map(article => article.slug);
assert.equal(journalArticles.length, 7, 'keep initial editorial collection small and intentional');
assert.equal(new Set(slugs).size, slugs.length, 'article routes must be unique');
assert.deepEqual(new Set(journalArticles.map(article => article.category)), new Set(['Learning', 'Comparisons', 'Product notes']));

for (const article of journalArticles) {
  assert.equal(article.status, 'draft', `${article.slug} needs human review before publication`);
  assert.equal(isJournalArticleIndexable(article), false, `${article.slug} draft must remain noindex`);
  assert.ok(article.description.length >= 40, `${article.slug} needs a useful search snippet`);
  assert.ok(article.sections.length >= 3, `${article.slug} needs substantive structure`);
  assert.ok(article.links.length >= 1, `${article.slug} should connect readers to a relevant feature`);
  assert.ok(article.sources.length >= 1, `${article.slug} needs a reviewable source or product reference`);
  assert.ok(article.links.every(link => link.href.startsWith('/')), `${article.slug} feature links must remain internal`);
  assert.ok(article.sources.every(source => source.href.startsWith('/') || /^https:\/\//.test(source.href)), `${article.slug} sources need safe, explicit URLs`);
  if (article.diagram) {
    assert.ok(article.diagram.description.length > 30, `${article.slug} diagram needs an accessible description`);
    assert.ok(article.diagram.steps.length >= 3, `${article.slug} diagram needs a meaningful sequence`);
  }
}

const ready = {
  ...journalArticles[0],
  status: 'published',
  publishedAt: '2026-11-26',
  lastReviewedAt: '2026-11-26',
  authors: [{ name: 'Named human author', url: 'https://example.com/author' }],
};
assert.equal(isJournalArticleIndexable(ready, new Date('2026-12-01T00:00:00Z')), true, 'complete, current publication record may be indexed');
assert.equal(isJournalArticleIndexable({ ...ready, authors: [] }), false, 'publication needs an actual byline');
assert.equal(isJournalArticleIndexable({ ...ready, lastReviewedAt: '2024-01-01' }, new Date('2026-12-01T00:00:00Z')), false, 'expired editorial review must block indexing');

console.log('PASS: seven unique sourced drafts, distinct categories, internal links, accessible diagrams, and fail-closed publication/indexing gates.');
