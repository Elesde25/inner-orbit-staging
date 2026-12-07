import { readdir, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/**
 * Bundle budget gate. Measures gzip transfer size (not disk size) for the app
 * JS chunks and the Observatory single-file build. The Celestial Library is a
 * separate, out-of-scope surface and is excluded by name.
 */

const root = 'dist/client';
const chunkDir = join(root, '_next/static/chunks');
const observatory = join(root, 'observatory/index.html');

const ROUTE_LIMIT = 500 * 1024;
const TOTAL_LIMIT = 1024 * 1024;
const OBSERVATORY_LIMIT = 500 * 1024;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

const files = (await walk(chunkDir)).filter(file => file.endsWith('.js'));
const rows = [];
let total = 0;
for (const file of files) {
  const library = file.split('/').at(-1).startsWith('library-');
  const bytes = gzipSync(await readFile(file)).length;
  if (!library) total += bytes;
  rows.push({ file: file.replace(root + '/', ''), kb: Math.round(bytes / 1024), library });
}

let observatoryBytes = 0;
try { observatoryBytes = gzipSync(await readFile(observatory)).length; } catch { /* built without Observatory */ }

rows.sort((a, b) => b.kb - a.kb);
for (const row of rows) console.log(`${row.library ? 'skip ' : '     '}${String(row.kb).padStart(6)} KB  ${row.file}`);

const overRoute = rows.filter(row => !row.library && row.kb * 1024 > ROUTE_LIMIT);
const overObservatory = observatoryBytes > OBSERVATORY_LIMIT;
const overTotal = total > TOTAL_LIMIT;

console.log(`\nMain app JS total (gzip): ${Math.round(total / 1024)} KB / ${TOTAL_LIMIT / 1024} KB`);
console.log(`Observatory (gzip):       ${Math.round(observatoryBytes / 1024)} KB / ${OBSERVATORY_LIMIT / 1024} KB`);
console.log('Library chunks are excluded: separately scoped surface.');

if (overRoute.length || overObservatory || overTotal) {
  for (const row of overRoute) console.error(`FAIL chunk over ${ROUTE_LIMIT / 1024} KB: ${row.file} (${row.kb} KB)`);
  if (overObservatory) console.error(`FAIL Observatory over ${OBSERVATORY_LIMIT / 1024} KB: ${Math.round(observatoryBytes / 1024)} KB`);
  if (overTotal) console.error(`FAIL main JS over ${TOTAL_LIMIT / 1024} KB: ${Math.round(total / 1024)} KB`);
  process.exit(1);
}
console.log('PASS bundle budget.');
