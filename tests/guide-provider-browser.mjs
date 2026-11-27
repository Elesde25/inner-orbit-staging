import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, cookie, screenshotPath, widthArg] = process.argv.slice(2);
if (!url || !/^[a-f0-9]{64}$/.test(cookie || '')) throw new Error('URL and test session are required.');
const width = Number(widthArg || 1280);
if (!Number.isInteger(width) || width < 320 || width > 2560) throw new Error('Invalid viewport width.');
const profile = await mkdtemp(join(tmpdir(), 'io-guide-browser-'));
const chrome = spawn('google-chrome', [
  '--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--remote-debugging-port=0', '--remote-allow-origins=*', `--window-size=${width},900`,
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  let port;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; }
    catch { if (chrome.exitCode !== null) throw new Error('Chrome exited before debugging started.'); await pause(50); }
  }
  if (!port) throw new Error('Chrome debugging did not start.');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find(target => target.type === 'page');
  if (!page) throw new Error('Chrome page not found.');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const result = JSON.parse(event.data);
    if (!result.id || !pending.has(result.id)) return;
    const [resolve, reject] = pending.get(result.id);
    pending.delete(result.id);
    if (result.error) reject(new Error(result.error.message)); else resolve(result.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, [resolve, reject]);
    socket.send(JSON.stringify({ id, method, params }));
  });
  await command('Network.enable');
  await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
  const set = await command('Network.setCookie', { name: 'io_session', value: cookie, url });
  if (!set.success) throw new Error('Test session cookie was rejected.');
  await command('Page.enable');
  await command('Page.navigate', { url });
  let panel;
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = await command('Runtime.evaluate', {
      expression: `(() => { const node = document.querySelector('.guide-provider-schedule'); const footer = document.querySelector('.site-footer'); return node ? { text: node.innerText, closeButtons: [...node.querySelectorAll('button')].filter(button => button.textContent === 'Close time').length, viewportWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth, footerHeight: footer?.getBoundingClientRect().height } : null })()`,
      returnByValue: true,
    });
    panel = result.result?.value;
    if (panel) break;
    await pause(100);
  }
  if (!panel) throw new Error('Provider scheduling panel did not render.');
  if (screenshotPath) {
    await command('Runtime.evaluate', { expression: "document.querySelector('.guide-provider-schedule').scrollIntoView({block:'start'})" });
    await pause(200);
    const screenshot = await command('Page.captureScreenshot', { format: 'png' });
    await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));
  }
  socket.close();
  process.stdout.write(JSON.stringify(panel));
} finally {
  chrome.kill();
  if (chrome.exitCode === null) await new Promise(resolve => {
    chrome.once('exit', resolve);
    setTimeout(resolve, 2000);
  });
  for (let attempt = 0; attempt < 5; attempt++) {
    try { await rm(profile, { recursive: true, force: true }); break; }
    catch (error) { if (error.code !== 'ENOTEMPTY' || attempt === 4) throw error; await pause(100); }
  }
}
