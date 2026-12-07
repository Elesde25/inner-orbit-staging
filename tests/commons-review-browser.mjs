import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4181';
const profile = await mkdtemp(join(tmpdir(), 'io-commons-browser-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', '--remote-allow-origins=*', '--window-size=1440,1050', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(test) {
  for (let i = 0; i < 100; i++) {
    try { const result = await test(); if (result) return result; } catch (e) { if (i === 99) throw e; }
    await pause(50);
  }
  throw new Error('Timed out waiting for browser state.');
}
let socket;
try {
  const port = await until(async () => Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]));
  const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(target => target.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = ({data}) => {
    const response = JSON.parse(data);
    const handler = pending.get(response.id);
    if (!handler) return;
    pending.delete(response.id);
    if (response.error) handler.reject(new Error(response.error.message));
    else handler.resolve(response.result);
  };
  const cmd = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    socket.send(JSON.stringify({id, method, params}));
  });
  const evaluate = async expression => {
    const result = await cmd('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true});
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result?.value;
  };
  const open = async (path, selector) => {
    await cmd('Page.navigate', {url: base + path});
    await until(() => evaluate(`location.pathname === ${JSON.stringify(path)} && document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(selector)})`));
  };
  const shot = async name => {
    if (!process.env.IO_SCREENSHOT_DIR) return;
    const r = await cmd('Page.captureScreenshot', {format:'png'});
    await writeFile(join(process.env.IO_SCREENSHOT_DIR, name + '.png'), Buffer.from(r.data, 'base64'));
  };
  const commons = '/preview/io-commons-forum.html';
  await open(commons, '.thread-card');
  assert.equal(await evaluate('!!document.querySelector("#moderation-panel, .post-actions")'), false);
  assert.equal(await evaluate('!!document.querySelector(".review-footer a[href=\'/journal\']")'), true);
  await evaluate('document.querySelector("#member-mode").click()');
  assert.equal(await evaluate('!!document.querySelector("#moderation-panel, #quota-line, .report-form")'), false);
  assert.equal(await evaluate('typeof window.__IO_COMMONS_FORUM_PREVIEW__.reviewReport'), 'undefined');
  assert.equal(await evaluate('document.querySelectorAll(".post-actions").length'), 3);
  await until(() => evaluate('[...document.querySelectorAll(".preview-portrait")].every(img => img.complete && img.naturalWidth)'));
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".aura-mist")).animationName'), 'mist-orbit');
  await shot('commons-desktop');
  await evaluate(`document.querySelector('.post-actions summary').click(); document.querySelector('[data-report-target]').click()`);
  assert.equal(await evaluate('document.querySelector(".report-feedback").textContent'), 'Report sent for review.');
  await evaluate(`document.querySelector('.reply .post-actions summary').click(); document.querySelector('.reply [data-block-member]').click()`);
  assert.equal(await evaluate('[...document.querySelectorAll(".reply strong")].some(el => el.textContent === "Niko Serein")'), false);
  await evaluate('document.querySelector("[data-unblock-member]").click()');
  assert.equal(await evaluate('[...document.querySelectorAll(".reply strong")].some(el => el.textContent === "Niko Serein")'), true);
  const owner = '/preview/commons-owner-review';
  await open(owner, '.queue-item');
  assert.equal(await evaluate('document.querySelector(".queue-item strong").textContent'), 'Thread: What helps you notice a small change?');
  await evaluate('document.querySelector("[data-review-report]").click()');
  assert.match(await evaluate('document.querySelector(".queue-item").textContent'), /reviewed by synthetic moderator/);
  await shot('owner-frames');
  const picker = '/preview/io-002-033-collectible-avatar-picker.html';
  await open(picker, '.swatch-btn');
  assert.equal(await evaluate('document.querySelectorAll(".swatch-btn").length'), 5);
  assert.equal(await evaluate('new Set([...document.querySelectorAll(".swatch")].map(x => getComputedStyle(x).backgroundColor)).size'), 5);
  assert.equal(await evaluate('document.querySelectorAll(".being-btn").length'), 6);
  await evaluate(`document.querySelector('.swatch-btn[data-color="teal"]').click(); document.querySelector('.being-btn[data-being="moonmoth"]').click()`);
  assert.equal(await evaluate('document.querySelectorAll(\'.collectible-card[data-being="moonmoth"][data-color="teal"]\').length'), 3);
  await until(() => evaluate('[...document.querySelectorAll(".picker-portrait,.picker-frame")].every(img => img.complete && img.naturalWidth)'));
  await shot('picker-desktop');
  await cmd('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cmd('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".card-foil")).animationName'), 'none');
  assert.equal(await evaluate('document.documentElement.scrollWidth === innerWidth'), true);
  await open(commons, '.thread-card');
  await evaluate('document.querySelector("#member-mode").click()');
  assert.equal(await evaluate('document.documentElement.scrollWidth === innerWidth'), true);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".aura-mist")).animationName'), 'none');
  await evaluate('document.querySelector(".reply .post-actions summary").click(); document.querySelector(".reply .post-actions").scrollIntoView({block:"center"})');
  assert.equal(await evaluate('document.querySelector(".reply details[open] .post-actions-popover").getBoundingClientRect().right <= innerWidth'), true);
  await shot('commons-phone');
  console.log('PASS browser: portraits, tier mist, guest/member isolation, reports, block/unblock, owner queue, picker, navigation, mobile layout and reduced motion');
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve=>chrome.once('exit',resolve)), pause(2000)]);
  await rm(profile,{recursive:true,force:true});
}
