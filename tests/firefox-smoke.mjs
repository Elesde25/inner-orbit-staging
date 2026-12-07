import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { writeFile, mkdir } from 'node:fs/promises';

/**
 * Desktop Firefox smoke pass for the device matrix (R-11).
 * Real Firefox at 1440x900, not Chromium emulation. Phone/tablet Safari and
 * physical hardware remain untested.
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const out = 'verification/device-matrix-2026-12-04/firefox-desktop.json';

const routes = [
  ['/', '/'],
  ['discover', '/#discover'],
  ['hub', '/#home'],
  ['journey', '/#journey'],
  ['blueprint', '/#blueprint'],
  ['starforge', '/#starforge'],
  ['alchemy', '/alchemy'],
  ['journal', '/journal'],
  ['connections', '/#connections'],
  ['sanctum', '/#sanctum'],
  ['centers', '/#centers'],
  ['unity', '/#unity'],
  ['access', '/#access'],
  ['observatory', '/observatory/'],
];

const freePort = () => new Promise((resolve, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
});

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const port = await freePort();
const driver = spawn('geckodriver', ['--port', String(port), '--host', '127.0.0.1'], { stdio: 'ignore' });

let session;
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/status`)).ok) break; } catch {}
    await pause(100);
  }
  const created = await (await fetch(`http://127.0.0.1:${port}/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ capabilities: { alwaysMatch: {
      browserName: 'firefox',
      'moz:firefoxOptions': { args: ['-headless', '-width=1440', '-height=900'] },
    } } }),
  })).json();
  if (!created.value) throw new Error(JSON.stringify(created));
  session = created.value.sessionId;

  const command = async (method, path, body) => {
    const response = await fetch(`http://127.0.0.1:${port}/session/${session}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    if (data.value?.error) throw new Error(`${data.value.error}: ${data.value.message}`);
    return data.value;
  };

  const results = [];
  for (const [name, path] of routes) {
    await command('POST', '/url', { url: base + path });
    await pause(path.includes('observatory') || path.includes('journal') ? 2500 : 1200);
    const state = await command('POST', '/execute/sync', {
      script: `return {
        href: location.href,
        title: document.title,
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
        text: (document.body ? document.body.innerText : '').trim().length,
        notFound: /not found|404/i.test(document.title || '')
      };`,
      args: [],
    });
    const overflow = Math.max(state.scrollWidth, state.bodyScrollWidth) - state.width;
    results.push({ name, path, ...state, overflow });
    console.log(`${name.padEnd(12)} ${String(state.width).padStart(4)}px overflow=${overflow.toString().padStart(3)} text=${state.text} ${state.notFound ? 'NOT FOUND' : ''}`);
  }

  await mkdir('verification/device-matrix-2026-12-04', { recursive: true });
  await writeFile(out, JSON.stringify({ base, browser: 'Firefox', viewport: '1440x900', date: new Date().toISOString(), results }, null, 2));

  const failed = results.filter(r => r.overflow > 1 || r.text < 40 || r.notFound);
  assert.equal(failed.length, 0, `Firefox failures: ${failed.map(r => r.name).join(', ')}`);
  console.log(`\n${results.length} routes in desktop Firefox, 0 overflow/empty failures.`);
  console.log('Phone, tablet, Safari, and physical hardware remain untested (R-11 open).');
} finally {
  if (session) await fetch(`http://127.0.0.1:${port}/session/${session}`, { method: 'DELETE' }).catch(() => {});
  driver.kill();
  await pause(500);
}
