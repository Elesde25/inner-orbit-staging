import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

/**
 * Export the independent astrology review packet charts (R-16).
 * The reviewer compares these values against their own software.
 */

const dir = 'verification/astrology-review-2026-12-04';
const outfile = join(dir, '.charts.tmp.mjs');
await mkdir(dir, { recursive: true });
await build({
  entryPoints: ['tests/helpers/astrology-review-fixtures.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
  logLevel: 'error',
});
const { charts } = await import(`../${outfile}?t=${Date.now()}`);
for (const entry of charts) {
  await writeFile(join(dir, `${entry.id}.json`), JSON.stringify(entry, null, 2));
  console.log(`${entry.id.padEnd(24)} ${entry.chart.planets.length} planets, ${entry.chart.aspects.length} aspects, house system ${entry.chart.houseSystem}`);
}
console.log(`\nWrote ${charts.length} charts to ${dir}.`);
