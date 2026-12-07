import { spawn } from 'node:child_process';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

/**
 * Run every Observatory suite through esbuild so Node 24 does not have to
 * resolve the extensionless TypeScript imports in observatory/src/lib.
 * Each test is bundled to a temporary ESM file and executed in its own process.
 */

const dir = await mkdtemp(join(tmpdir(), 'io-observatory-'));
const files = (await readdir('tests')).filter(name => /^observatory-.*\.m?js$/.test(name)).sort();
let failures = 0;
try {
  for (const file of files) {
    const cjs = file.includes('glossary-popover');
    const outfile = join(dir, file.replace(/\.m?js$/, cjs ? '.cjs' : '.mjs'));
    try {
      await build({
        entryPoints: [join('tests', file)],
        bundle: true,
        platform: 'node',
        format: cjs ? 'cjs' : 'esm',
        jsx: 'automatic',
        loader: { '.ts': 'ts', '.tsx': 'tsx' },
        outfile,
        logLevel: 'error',
      });
    } catch (error) {
      failures++;
      console.log(`FAIL ${file} (bundle)`);
      console.log(String(error.stderr || error.message).slice(0, 1200));
      continue;
    }
    const code = await new Promise(resolve => {
      const child = spawn(process.execPath, [outfile], { stdio: 'inherit' });
      child.on('exit', value => resolve(value ?? 1));
    });
    if (code === 0) console.log(`PASS ${file}`);
    else { failures++; console.log(`FAIL ${file} (exit ${code})`); }
  }
  console.log(`\n${files.length} Observatory suites, ${failures} failure(s).`);
  if (failures) process.exitCode = 1;
} finally {
  await rm(dir, { recursive: true, force: true }).catch(() => {});
}
