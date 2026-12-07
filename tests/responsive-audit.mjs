import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Responsive and keyboard audit. Emulates phone/tablet/desktop/ultrawide
 * widths (not physical devices), captures a screenshot per route, and checks
 * for horizontal overflow and visible focus. Emulation is labelled as such in
 * the report.
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const outDir = process.env.IO_MATRIX_OUT || 'verification/device-matrix-2026-12-04';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

const viewports = [
  ['phone', 390, 844, true],
  ['tablet', 820, 1180, true],
  ['desktop', 1440, 900, false],
  ['desktop-200pct', 720, 450, false],
  ['ultrawide', 2560, 1440, false],
];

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
  ['insights', '/#insights'],
  ['journal', '/journal'],
  ['comparison', '/comparison'],
  ['philosophy', '/philosophy'],
  ['alchemy', '/alchemy'],
  ['library', '/library'],
  ['observatory', '/observatory/'],
];

const profile = await mkdtemp(join(tmpdir(), 'io-matrix-'));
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
const results = [];
let failures = 0;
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

  for (const [label, width, height, mobile] of viewports) {
    await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
    const dir = join(outDir, label);
    await mkdir(dir, { recursive: true });
    for (const [name, path] of routes) {
      await cmd('Page.navigate', { url: base + path });
      await pause(900);
      try { await until(() => evaluate(`document.readyState === 'complete'`), name); } catch { /* record what rendered */ }
      const metrics = await evaluate(`(() => {
        const doc = document.documentElement;
        const overflowing = [...document.querySelectorAll('body *')].filter(el => {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return false;
          const style = getComputedStyle(el);
          if (style.position === 'fixed' || style.position === 'absolute') return false;
          return r.right > doc.clientWidth + 1;
        }).slice(0, 6).map(el => ({ tag: el.tagName, cls: String(el.className).slice(0, 80), right: Math.round(el.getBoundingClientRect().right) }));
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          bodyScrollWidth: document.body.scrollWidth,
          title: document.title,
          overflowing,
          interactive: document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').length,
        };
      })()`);
      const overflow = metrics.scrollWidth > metrics.clientWidth + 1 || metrics.bodyScrollWidth > metrics.clientWidth + 1;
      let shot = null;
      try {
        const image = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        shot = join(dir, `${name}.png`);
        await writeFile(shot, Buffer.from(image.data, 'base64'));
      } catch { /* screenshot is evidence, not a gate */ }
      if (overflow) failures++;
      results.push({ viewport: label, width, height, mobile, route: name, path, overflow, ...metrics, screenshot: shot });
      console.log(`${overflow ? 'FAIL' : 'PASS'} ${label} ${name} — ${metrics.scrollWidth}/${metrics.clientWidth}px${overflow ? ` overflow: ${JSON.stringify(metrics.overflowing)}` : ''}`);
    }
  }

  // Keyboard: tab through the first 30 stops on the desktop hub and confirm a visible focus ring.
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url: `${base}/#home` });
  await pause(1200);
  const focus = [];
  for (let i = 0; i < 30; i++) {
    await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await pause(40);
    const stop = await evaluate(`(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return { tag: el.tagName, text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50),
        outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, boxShadow: s.boxShadow.slice(0, 40),
        visible: el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 };
    })()`);
    if (stop) focus.push(stop);
  }
  const unnamed = focus.filter(stop => !stop.text);
  const noRing = focus.filter(stop => stop.outlineStyle === 'none' && stop.boxShadow === 'none');
  await writeFile(join(outDir, 'report.json'), JSON.stringify({
    base, date: new Date().toISOString(), emulationOnly: true,
    viewports: viewports.map(([label, width, height, mobile]) => ({ label, width, height, mobile })),
    failures, results,
    keyboard: { stops: focus.length, unnamed: unnamed.length, noVisibleRing: noRing.length, sample: focus.slice(0, 12) },
  }, null, 2));

  console.log(`\n${results.length} route/viewport combinations, ${failures} overflow failure(s).`);
  console.log(`Keyboard: ${focus.length} stops, ${unnamed.length} unnamed, ${noRing.length} without outline/box-shadow.`);
  if (failures || unnamed.length) process.exitCode = 1;
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve => chrome.once('exit', resolve)), pause(2000)]);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
