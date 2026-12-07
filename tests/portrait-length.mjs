import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

/**
 * Cosmic Portrait length and reading-time check for every demo chart.
 * The design target is owner-gated (R-10); this test enforces internal
 * consistency now and a wide sanity ceiling so an accidental doubling fails.
 */

const dir = await mkdtemp(join(tmpdir(), 'io-portrait-'));
const outfile = join(dir, 'portrait.mjs');
try {
  await build({
    entryPoints: ['tests/helpers/portrait-fixtures.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    logLevel: 'error',
  });
  const { portraits } = await import(outfile);
  assert.equal(portraits.length, 3, 'expected three demo charts');
  console.log('id       words  minutes  chapter range');
  for (const { id, words, minutes, chapters } of portraits) {
    assert.ok(words > 0, `${id}: empty portrait`);
    assert.ok(words >= 3000 && words <= 5000, `${id}: ${words} words is outside the sanity range`);
    assert.equal(minutes, Math.max(1, Math.round(words / 210)), `${id}: reading time does not match word count`);
    assert.ok(chapters.length >= 10, `${id}: missing chapters`);
    console.log(`${id.padEnd(8)} ${String(words).padStart(5)}  ${String(minutes).padStart(7)}  ${Math.min(...chapters)}–${Math.max(...chapters)} words`);
  }
  const counts = portraits.map(p => p.words);
  console.log(`\nObserved range: ${Math.min(...counts)}–${Math.max(...counts)} words. Target 2,500–4,000 is owner-gated (R-10).`);
} finally {
  await rm(dir, { recursive: true, force: true }).catch(() => {});
}
