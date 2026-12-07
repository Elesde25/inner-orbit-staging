import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4181';
const profile = await mkdtemp(join(tmpdir(), 'io-destinations-browser-'));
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

  await open('/', '.threshold-world');
  await shot('actual-home');
  const scenarios = {
    'milestones': ['/preview/io-milestone-share-cards.html', '.share-card'],
    'sponsors': ['/preview/io-035-sponsor-placement.html', '.sponsor-mark'],
    'guide-draft': ['/guides-profile-draft-preview', '#guide-bio'],
    'guide-directory': ['/guides-featured-preview', '#directory-heading']
  };
  async function checkPage(path, selector) {
    await open(path, selector);
    const actual = await evaluate(`(async () => {
      await document.fonts.ready;
      const page = document.querySelector('.io-destination');
      const headline = getComputedStyle(page.querySelector('h1'));
      return {title: headline.fontFamily, color: headline.color,
        bg: getComputedStyle(document.body).backgroundColor,
        art: getComputedStyle(page.querySelector('.io-hero')).backgroundImage,
        width: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth, footer: !!document.querySelector('.site-footer,.review-footer')};
    })()`);
    assert.match(actual.title, /Cormorant Garamond/);
    assert.equal(actual.color, 'rgb(244, 237, 242)');
    assert.equal(actual.bg, 'rgb(17, 11, 32)');
    assert.match(actual.art, /assets.*webp/);
    assert.equal(actual.width, actual.viewport);
    assert.equal(actual.footer, true);
  }
  for (const [name,[path, selector]] of Object.entries(scenarios)) {
    await checkPage(path, selector);
    await shot(name + '-desktop');
    if (name === 'milestones') {
      assert.equal(await evaluate('document.querySelectorAll(".share-card").length'), 2);
      await cmd('Browser.setDownloadBehavior', {behavior:'allow', downloadPath:profile});
      await evaluate('document.querySelector("[data-action=save-image]").click()');
      const downloaded = await until(async () => (await readdir(profile)).find(name => name === 'inner-orbit-birth-chart.svg'));
      assert.match(await readFile(join(profile,downloaded),'utf8'), /My free 3D birth chart/);
      assert.equal(await evaluate('document.querySelector(".status strong").textContent'), 'Image download started.');
      await evaluate('document.querySelectorAll("[data-action=save-image]")[1].click()');
      const edition = await until(async () => (await readdir(profile)).find(name => name === 'inner-orbit-starlight-aura.svg'));
      const editionSvg = await readFile(join(profile,edition),'utf8');
      assert.match(editionSvg, /Starlight Aura unlocked/);
      assert.match(editionSvg, /data:image[\/]webp;base64,/);

    } else if (name === 'sponsors') {
      assert.equal(await evaluate('document.querySelectorAll(".sponsor-mark").length'), 9);
    } else if (name === 'guide-draft') {
      await until(() => evaluate(`(() => {
        const choice = document.querySelectorAll('button[aria-pressed]')[1];
        if (choice.getAttribute('aria-pressed') === 'true') return true;
        choice.click(); return false;
      })()`));
      await evaluate('document.querySelector("#guide-bio").focus()');
      await cmd('Input.insertText', {text:'A fictional practice for the local browser test.'});
      await until(() => evaluate('document.querySelector(".io-panel--gold").textContent.includes("fictional practice for the local browser test")'));
      assert.equal(await evaluate('[...document.querySelectorAll("button")].find(x=>x.textContent==="Publish unavailable").disabled'), true);
    } else {
      await until(() => evaluate('!!document.querySelector("#request-heading")'));
      assert.match(await evaluate('document.querySelector("#directory-heading").parentElement.textContent'), /Paid promotion/);
      await evaluate(`document.querySelector('select').value='30'; document.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));`);
      assert.equal(await evaluate('document.querySelector("select").value'), '30');
      await evaluate('[...document.querySelectorAll("button")].find(x=>!x.disabled && x.textContent==="Request featured slot").click()');
      await until(() => evaluate('/request active|synthetic queue/.test(document.querySelector(".io-message").textContent)'));
    }
  }
  await cmd('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  for (const [name,[path, selector]] of Object.entries(scenarios)) {
    await checkPage(path, selector);
    await shot(name + '-phone');
  }
  console.log('PASS browser: homepage baseline, four matching destinations, real SVG download, guide interactions, and phone layout');
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve=>chrome.once('exit',resolve)), pause(2000)]);
  await rm(profile,{recursive:true,force:true});
}
