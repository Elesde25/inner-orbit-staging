import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Browser accessibility audit with axe-core injected into the live page.
 * Saves one JSON report plus a console summary. Critical/serious violations
 * fail the run.
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const outDir = process.env.IO_A11Y_OUT || 'verification/a11y-2026-12-04';
const axeSource = await readFile('node_modules/axe-core/axe.min.js', 'utf8');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

const routes = [
  ['discover', '/#discover'],
  ['home', '/#home'],
  ['blueprint', '/#blueprint'],
  ['journey', '/#journey'],
  ['numerology', '/#numerology'],
  ['connections', '/#connections'],
  ['sanctum', '/#sanctum'],
  ['centers', '/#centers'],
  ['unity', '/#unity'],
  ['guides', '/#guides'],
  ['rewards', '/#rewards'],
  ['resonance', '/#resonance'],
  ['insights', '/#insights'],
  ['relationships', '/#relationships'],
  ['cycles', '/#cycles'],
  ['journal', '/journal'],
  ['comparison', '/comparison'],
  ['philosophy', '/philosophy'],
  ['alchemy', '/alchemy'],
  ['moderation', '/moderation'],
  ['library', '/library'],
  ['observatory', '/observatory/'],
];

const profile = await mkdtemp(join(tmpdir(), 'io-a11y-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
  '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--remote-debugging-port=0', '--remote-allow-origins=*', '--window-size=1440,1050',
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });

async function until(test, label, tries = 200) {
  for (let i = 0; i < tries; i++) {
    try { const result = await test(); if (result) return result; } catch (error) { if (i === tries - 1) throw error; }
    await pause(75);
  }
  throw new Error(`Timed out waiting for ${label}.`);
}

let socket;
const reports = [];
let critical = 0;
try {
  const port = await until(async () => Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]), 'DevTools port');
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(item => item.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let id = 0;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const handler = pending.get(message.id);
    if (!handler) return;
    pending.delete(message.id);
    if (message.error) handler.reject(new Error(message.error.message));
    else handler.resolve(message.result);
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await cmd('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result?.value;
  };

  await Promise.all(['Page.enable', 'Runtime.enable'].map(method => cmd(method)));
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  await mkdir(outDir, { recursive: true });

  for (const [name, path] of routes) {
    await cmd('Page.navigate', { url: base + path });
    await pause(1200);
    try {
      await until(() => evaluate(`document.readyState === 'complete'`), name);
    } catch { /* audit whatever rendered */ }
    await evaluate(axeSource);
    const result = await evaluate(`(async () => {
      const r = await axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice'] },
        resultTypes: ['violations','incomplete'],
      });
      return {
        violations: r.violations.map(v => ({
          id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl,
          nodes: v.nodes.slice(0, 8).map(n => ({ target: n.target, html: (n.html || '').slice(0, 220), summary: (n.failureSummary || '').slice(0, 300) })),
          nodeCount: v.nodes.length,
        })),
        incomplete: r.incomplete.map(v => ({ id: v.id, impact: v.impact, nodeCount: v.nodes.length })),
        title: document.title,
      };
    })()`);
    const serious = result.violations.filter(v => v.impact === 'critical' || v.impact === 'serious');
    if (serious.length) critical += serious.length;
    reports.push({ route: name, path, ...result });
    console.log(`${serious.length ? 'FAIL' : 'PASS'} ${name} — ${result.violations.length} violation(s), ${serious.length} serious/critical, ${result.incomplete.length} incomplete`);
    for (const v of result.violations) console.log(`   - ${v.impact} ${v.id} (${v.nodeCount} node${v.nodeCount === 1 ? '' : 's'}) ${v.help}`);
  }

  await writeFile(join(outDir, 'axe-report.json'), JSON.stringify({ base, date: new Date().toISOString(), critical, reports }, null, 2));
  console.log(`\n${routes.length} routes, ${critical} serious/critical violation(s). Report: ${outDir}/axe-report.json`);
  if (critical > 0) process.exitCode = 1;
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve => chrome.once('exit', resolve)), pause(2000)]);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
