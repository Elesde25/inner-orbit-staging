import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';

const publicDir = resolve('public');
const testUser = { id: 'chart-browser-fixture', email: 'chart-browser@example.test' };
let testSignedIn = false, testRevision = 0, testSnapshot = { records: {} };
const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname.startsWith('/api/orbit/')) {
    const action = pathname.split('/').at(-1);
    const send = (status, data) => response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
    if (action === 'session') return send(200, { user: testSignedIn ? testUser : null });
    if ((action === 'register' || action === 'login') && request.method === 'POST') {
      testSignedIn = true;
      return send(200, { user: testUser });
    }
    if (!testSignedIn) return send(401, { error: 'Sign in' });
    if (action === 'journal') return send(200, { entries: [] });
    if (action === 'data' && request.method === 'GET') return send(200, { userId: testUser.id, snapshot: testSnapshot, revision: testRevision });
    if (action === 'data' && request.method === 'PUT') {
      const chunks = []; for await (const chunk of request) chunks.push(chunk);
      const body = JSON.parse(Buffer.concat(chunks));
      if (body.revision !== testRevision) return send(409, { error: 'Conflict' });
      testSnapshot = body.snapshot; testRevision++;
      return send(200, { revision: testRevision });
    }
    return send(404, {error: 'Not available in this browser test'});
  }
  const path = resolve(publicDir, '.' + (new URL(request.url, 'http://localhost').pathname === '/observatory/' ? '/observatory/index.html' : new URL(request.url, 'http://localhost').pathname));
  if (!path.startsWith(publicDir + '/')) { response.writeHead(403).end(); return; }
  try {
    const data = await readFile(path);
    response.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[extname(path)] || 'application/octet-stream');
    response.end(data);
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const profile = await mkdtemp(join(tmpdir(), 'io-chart-export-'));
const downloadDir = await mkdtemp(join(tmpdir(), 'io-chart-download-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', '--remote-allow-origins=*', '--window-size=1280,900', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  let port;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { port = Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); break; }
    catch { if (chrome.exitCode !== null) throw new Error('Chrome exited.'); await pause(50); }
  }
  if (!port) throw new Error('Chrome debugging did not start.');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find(target => target.type === 'page');
  assert(page);
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let nextId = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const result = JSON.parse(event.data);
    if (!pending.has(result.id)) return;
    const [resolve, reject] = pending.get(result.id);
    pending.delete(result.id);
    result.error ? reject(new Error(result.error.message)) : resolve(result.result);
  };
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, [resolve, reject]);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result?.value;
  };
  await command('Page.enable');
  await command('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
  await command('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/observatory/` });
  let demo = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    demo = await evaluate('!!document.querySelector(".hair-t button")');
    if (demo) break;
    await pause(100);
  }
  assert(demo, 'Demonstration chart was not available.');
  assert.equal(await evaluate('document.querySelector("#birth-date").value'), '');
  assert.equal(await evaluate('document.querySelector("#birth-time").value'), '');
  await evaluate('document.querySelector(".hair-t button").click()');
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    ready = await evaluate('[...document.querySelectorAll("button")].some(button => button.textContent === "Download chart data")');
    if (ready) break;
    await pause(100);
  }
  assert(ready, 'Chart download control did not render.');
  const awaitBrowser = async (expression, message) => {
    for (let i=0; i<100; i++) { if (await evaluate(expression)) return; await pause(75); }
    assert.fail(message);
  };
  assert.equal(await evaluate(`['Ascendant','Midheaven'].every(term => {
    const label=[...document.querySelectorAll('button[aria-haspopup="dialog"]')].find(b=>b.textContent.startsWith(term));
    if(!label) return false;
    const row=label.parentElement.parentElement.parentElement;
    return label.getBoundingClientRect().right <= row.children[1].getBoundingClientRect().left;
  })`),true,'Angle labels and glyphs do not overlap.');
  await evaluate(`([...document.querySelectorAll('button')].find(b => b.textContent === 'Explore transits')).click()`);
  await awaitBrowser(`!!document.querySelector('[aria-label="Animated transits explorer"]')`,'Explore transits did not open its panel.');
  const click = () => evaluate('(() => { const button = [...document.querySelectorAll("button")].find(item => item.textContent === "Download chart data"); button.click(); return button.getBoundingClientRect().width })()');
  assert((await click()) > 0);
  let file;
  for (let attempt = 0; attempt < 100; attempt++) {
    file = (await readdir(downloadDir)).find(name => name.endsWith('.json'));
    if (file) break;
    await pause(100);
  }
  assert(file, 'Chart JSON did not download.');
  const exported = JSON.parse(await readFile(join(downloadDir, file), 'utf8'));
  assert.equal(exported.schema, 'inner-orbit.observatory-chart');
  assert.equal(exported.version, 1);
  assert.equal(exported.demo, true);
  assert.equal(exported.sourceInput.date, '1985-06-21');
  assert.equal(typeof exported.chart.name, 'string');
  assert.equal(typeof exported.chart.dateLabel, 'string');
  assert.equal(typeof exported.chart.timeLabel, 'string');
  assert.equal(typeof exported.chart.placeLabel, 'string');
  assert.equal(typeof exported.chart.ephemeris.name, 'string');
  assert.equal(exported.chart.planets.length, 10);
  assert.equal(exported.chart.aspects.length > 0, true);
  assert.equal(file, `inner-orbit-chart-${new Date(exported.chart.utcMs).toISOString().slice(0, 10)}.json`);
  assert.equal(file.includes(exported.chart.name), false);
  await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  const mobile = await evaluate('(() => { const button = [...document.querySelectorAll("button")].find(item => item.textContent === "Download chart data"); const rect = button.getBoundingClientRect(); return { width: rect.width, viewport: innerWidth, page: document.documentElement.scrollWidth } })()');
  assert(mobile.width > 0 && mobile.page <= mobile.viewport + 1, 'Mobile chart export control is clipped.');
  await rm(join(downloadDir, file));
  await click();
  let mobileFile;
  for (let attempt = 0; attempt < 100; attempt++) {
    mobileFile = (await readdir(downloadDir)).find(name => name.endsWith('.json'));
    if (mobileFile) break;
    await pause(100);
  }
  assert.equal(mobileFile, file, 'Mobile chart JSON did not download.');
  const mobileExport = JSON.parse(await readFile(join(downloadDir, mobileFile), 'utf8'));
  assert.deepEqual(mobileExport.chart, exported.chart);
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Save to account")).click()');
  await awaitBrowser(`!!document.querySelector('.soul-journal[open] input[name="email"]')`,'Save from a guest session did not bring up account form.');
  await evaluate(`(() => { const dialog = document.querySelector('.soul-journal[open]'); [...dialog.querySelectorAll('button')].find(b=>b.textContent==='Create account').click(); return true; })()`);
  await awaitBrowser(`document.querySelector('.soul-journal[open] input[name="password"]')?.autocomplete === 'new-password'`,'Create account form did not appear.');
  await evaluate(`(() => { const form=document.querySelector('.soul-journal[open] form'); form.elements.email.value='chart-browser@example.test'; form.elements.password.value='synthetic-only-pass'; form.requestSubmit(); return true; })()`);
  await awaitBrowser(`[...document.querySelectorAll('[role=status]')].some(item=>item.textContent.includes('Chart saved privately'))`,'Chart did not save after account creation.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent.includes("New chart"))).click()');
  assert.equal(await evaluate(`!!document.querySelector('[aria-label="Saved charts"]')`), true);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), true);
  await evaluate(`document.querySelector('[aria-label="Saved charts"] li button').click()`);
  let reopened = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    reopened = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Download chart data")');
    if (reopened) break;
    await pause(100);
  }
  assert(reopened, 'Saved chart did not reopen.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent.includes("Forget current birth inputs"))).click()');
  assert.equal(await evaluate('[...document.querySelectorAll("[role=status]")].some(item => item.textContent.includes("Saved charts remain"))'), true);
  const upload = content => evaluate(`(() => { const input = document.querySelector('input[aria-label="Choose chart JSON"]'); const files = new DataTransfer(); files.items.add(new File([${JSON.stringify(content)}], 'chart.json', {type:'application/json'})); input.files = files.files; input.dispatchEvent(new Event('change', {bubbles:true})); return true })()`);
  await upload(JSON.stringify({ ...exported, chart: { ...exported.chart, utcMs: exported.chart.utcMs + 1 } }));
  let rejected = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    rejected = await evaluate('[...document.querySelectorAll("[role=alert]")].some(item => item.textContent.includes("does not match"))');
    if (rejected) break;
    await pause(100);
  }
  assert(rejected, 'Tampered chart export was accepted.');
  await upload(JSON.stringify(exported));
  let importReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    importReady = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Open imported chart")');
    if (importReady) break;
    await pause(100);
  }
  assert(importReady, 'Valid chart export did not reach review.');
  assert.equal(await evaluate('[...Object.keys(localStorage)].filter(key => key.startsWith("inner-orbit:chart:v1:")).length'), 0);
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Open imported chart")).click()');
  let imported = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    imported = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Download chart data")');
    if (imported) break;
    await pause(100);
  }
  assert(imported, 'Reviewed chart import did not open.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent.includes("Forget current birth inputs"))).click()');
  await evaluate(`window.confirm = () => true; document.querySelector('[aria-label="Saved charts"] li button:last-child').click()`);
  await awaitBrowser(`!document.querySelector('[aria-label="Saved charts"] li')`,'Removing the account chart did not update the list.');
  const fillField = (selector, value) => evaluate(`(() => {
    const field = document.querySelector(${JSON.stringify(selector)});
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(field, ${JSON.stringify(value)});
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    return field.value;
  })()`);
  const fillBirthTime = async () => {
    await fillField('#birth-date', '1994-06-21');
    await fillField('#birth-time', '14:32');
  };
  await fillBirthTime();
  await fillField('#birth-name', 'London fixture');
  await fillField('input[aria-label="Place of birth"]', 'London');
  await awaitBrowser(`[...document.querySelectorAll('#birthplace-list [role="option"]')].some(item => item.textContent.includes('London'))`, 'London was unavailable.');
  await evaluate(`[...document.querySelectorAll('#birthplace-list [role="option"]')].find(item => item.textContent.includes('London')).click()`);
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Begin the casting")).click()');
  let personalReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    personalReady = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Download chart data")');
    if (personalReady) break;
    await pause(100);
  }
  assert(personalReady, 'Personal chart did not render.');
  await rm(join(downloadDir, mobileFile));
  await click();
  let personalFile;
  for (let attempt = 0; attempt < 100; attempt++) {
    personalFile = (await readdir(downloadDir)).find(name => name.endsWith('.json'));
    if (personalFile) break;
    await pause(100);
  }
  assert(personalFile, 'Personal chart JSON did not download.');
  const personalExport = JSON.parse(await readFile(join(downloadDir, personalFile), 'utf8'));
  assert.equal(personalExport.demo, false);
  assert.equal(personalExport.sourceInput.placeId, 'london');
  await evaluate(`[...document.querySelectorAll('button')].find(item => item.textContent === 'Share chart link').click()`);
  const share = new URL(await evaluate(`document.querySelector('#chart-share-url').value`));
  const sharedInput = JSON.parse(new URLSearchParams(share.hash.slice(1)).get('chart'));
  assert.equal(share.pathname, '/observatory/');
  assert.equal(sharedInput.date, personalExport.sourceInput.date);
  assert.equal(sharedInput.placeId, personalExport.sourceInput.placeId);
  assert.equal('name' in sharedInput, false);
  await evaluate(`document.querySelector('#chart-share-url').closest('dialog').close()`);

  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Save to account")).click()');
  await awaitBrowser(`[...document.querySelectorAll('[role=status]')].some(item=>item.textContent.includes('Chart saved privately'))`,'Account save did not finish.');
  await command('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/observatory/?reload=1` });
  let restored = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    restored = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Download chart data")');
    if (restored) break;
    await pause(100);
  }
  assert(restored, 'Personal chart did not restore after reload.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent.includes("New chart"))).click()');
  assert.equal(await evaluate(`!!document.querySelector('[aria-label="Saved charts"]')`), true);
  const dynamicExport = { ...personalExport, sourceInput: { ...personalExport.sourceInput, placeId: 'geonames-test' }, chart: { ...personalExport.chart, placeLabel: 'Test City, Test Country' } };
  await upload(JSON.stringify(dynamicExport));
  let personalImportReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    personalImportReady = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Open imported chart")');
    if (personalImportReady) break;
    await pause(100);
  }
  assert(personalImportReady, 'Personal chart import did not reach review.');
  assert.equal(await evaluate(`document.querySelector('[aria-label="Import a chart file"]').textContent.includes('Test City, Test Country')`), true);
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Open imported chart")).click()');
  let personalImported = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    personalImported = await evaluate('[...document.querySelectorAll("button")].some(item => item.textContent === "Download chart data")');
    if (personalImported) break;
    await pause(100);
  }
  assert(personalImported, 'Personal chart did not open after import review.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent === "Save to account")).click()');
  await awaitBrowser(`[...document.querySelectorAll('[role=status]')].some(item=>item.textContent.includes('Chart saved privately'))`,'Account save did not finish.');
  await evaluate('([...document.querySelectorAll("button")].find(item => item.textContent.includes("New chart"))).click()');
  assert.equal(await evaluate(`document.querySelector('[aria-label="Saved charts"]').textContent.includes('Test City, Test Country')`), true);
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), true);
  const liveCities = await evaluate(`window.searchBirthCities('Timbuktu')`);
  assert(liveCities.some(city => city.label.includes('Timbuktu')), 'Offline GeoNames search did not find Timbuktu.');
  await evaluate(`(() => { const field = document.querySelector('input[aria-label="Place of birth"]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(field, 'Timbuktu'); field.dispatchEvent(new Event('input', { bubbles: true })); return true })()`);
  let cityOption = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    cityOption = await evaluate(`[...document.querySelectorAll('#birthplace-list [role="option"]')].some(item => item.textContent.includes('Timbuktu'))`);
    if (cityOption) break;
    await pause(100);
  }
  assert(cityOption, 'Live city lookup did not offer Timbuktu.');
  await evaluate(`([...document.querySelectorAll('#birthplace-list [role="option"]')].find(item => item.textContent.includes('Timbuktu'))).click()`);
  assert.equal(await evaluate(`document.querySelector('input[aria-label="Place of birth"]').value.includes('Timbuktu')`), true);
  await evaluate(`(() => { const field = document.querySelector('#birth-house-system'); field.value = 'whole-sign'; field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  await evaluate(`(() => { const field = document.querySelector('#birth-aspect-orb'); field.value = '50'; field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  await evaluate(`(() => { const field = document.querySelector('#birth-name'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(field, 'Maya'); field.dispatchEvent(new Event('input', { bubbles: true })); return true })()`);
  await fillBirthTime();
  await evaluate(`([...document.querySelectorAll('button')].find(item => item.textContent === 'Begin the casting')).click()`);
  let liveChartReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    liveChartReady = await evaluate(`[...document.querySelectorAll('button')].some(item => item.textContent === 'Download chart data')`);
    if (liveChartReady) break;
    await pause(100);
  }
  assert(liveChartReady, 'Live GeoNames city did not produce a chart.');
  await rm(join(downloadDir, personalFile));
  await click();
  let liveFile;
  for (let attempt = 0; attempt < 100; attempt++) {
    liveFile = (await readdir(downloadDir)).find(name => name.endsWith('.json'));
    if (liveFile) break;
    await pause(100);
  }
  assert(liveFile, 'GeoNames chart export did not download.');
  const liveExport = JSON.parse(await readFile(join(downloadDir, liveFile), 'utf8'));
  assert(liveExport.sourceInput.placeId.startsWith('geonames-'), `Unexpected city ID: ${liveExport.sourceInput.placeId}`);
  assert(liveExport.chart.placeLabel.includes('Timbuktu'));
  assert.equal(liveExport.sourceInput.houseSystem, 'whole-sign');
  assert.equal(liveExport.chart.houseSystem, 'whole-sign');
  assert.equal(liveExport.sourceInput.aspectOrbPercent, 50);
  assert.equal(liveExport.chart.aspectOrbPercent, 50);
  assert.equal(liveExport.sourceInput.name, 'Maya');
  await evaluate(`([...document.querySelectorAll('label')].find(item => item.textContent.includes('Omit name from downloaded file')).querySelector('input')).click()`);
  await rm(join(downloadDir, liveFile));
  await click();
  let namelessFile;
  for (let attempt = 0; attempt < 100; attempt++) {
    namelessFile = (await readdir(downloadDir)).find(name => name.endsWith('.json'));
    if (namelessFile) break;
    await pause(100);
  }
  assert(namelessFile, 'Name-omitted chart export did not download.');
  const namelessExport = JSON.parse(await readFile(join(downloadDir, namelessFile), 'utf8'));
  assert.equal(namelessExport.sourceInput.name, '');
  assert.equal(namelessExport.chart.name, '');
  assert.equal(JSON.stringify(namelessExport).includes('Maya'), false);
  assert.equal(namelessExport.sourceInput.placeId, liveExport.sourceInput.placeId);
  await evaluate(`([...document.querySelectorAll('button')].find(item => item.textContent.includes('New chart'))).click()`);
  await upload(JSON.stringify(namelessExport));
  let wholeSignReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    wholeSignReady = await evaluate(`[...document.querySelectorAll('button')].some(item => item.textContent === 'Open imported chart')`);
    if (wholeSignReady) break;
    await pause(100);
  }
  assert(wholeSignReady, 'Whole Sign chart import did not reach review.');
  await evaluate(`([...document.querySelectorAll('button')].find(item => item.textContent === 'Open imported chart')).click()`);
  let wholeSignOpened = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    wholeSignOpened = await evaluate(`document.body.textContent.includes('Houses · Whole Sign') && document.body.textContent.includes('Natal aspect orbs 50%')`);
    if (wholeSignOpened) break;
    await pause(100);
  }
  assert(wholeSignOpened, 'Whole Sign import did not reopen its house method.');
  await evaluate(`(() => { const field = document.querySelector('#saved-comparison-choice'); field.value = field.options[1].value; field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  let localComparisonReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    localComparisonReady = await evaluate(`document.querySelector('#saved-comparison-heading')?.parentElement.textContent.includes('Composite planetary midpoints')`);
    if (localComparisonReady) break;
    await pause(100);
  }
  assert(localComparisonReady, 'Saved-chart synastry and composite comparison did not render.');
  await evaluate(`([...document.querySelectorAll('summary')].find(item => item.textContent.includes('Annual profection'))).click()`);
  await evaluate(`(() => { const field = document.querySelector('#profection-date'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(field, '2018-06-21'); field.dispatchEvent(new Event('input', { bubbles: true })); field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  let profectionReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    profectionReady = await evaluate(`document.querySelector('#profection-date')?.closest('details').textContent.includes('Age 24 · House 1')`);
    if (profectionReady) break;
    await pause(100);
  }
  assert(profectionReady, 'Annual profection did not advance to the first house at age 24.');
  await evaluate(`([...document.querySelectorAll('summary')].find(item => item.textContent.includes('Solar and lunar returns'))).click()`);
  await evaluate(`(() => { const field = document.querySelector('#return-after-date'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(field, '2026-11-27'); field.dispatchEvent(new Event('input', { bubbles: true })); field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  let returnsReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    returnsReady = await evaluate(`(() => { const text = document.querySelector('#return-after-date')?.closest('details').textContent || ''; return text.includes('Solar return ·') && text.includes('Lunar return ·') && text.includes('UTC'); })()`);
    if (returnsReady) break;
    await pause(100);
  }
  assert(returnsReady, 'Solar and lunar return moments did not render.');
  await evaluate(`([...document.querySelectorAll('summary')].find(item => item.textContent.includes('Secondary progressions'))).click()`);
  await evaluate(`(() => { const field = document.querySelector('#progressed-target-date'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(field, '2026-11-27'); field.dispatchEvent(new Event('input', { bubbles: true })); field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  let progressionsReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    progressionsReady = await evaluate(`(() => { const text = document.querySelector('#progressed-target-date')?.closest('details').textContent || ''; return text.includes('Progressed sky instant') && text.includes('Sun ·') && text.includes('Moon ·') && text.includes('Pluto ·'); })()`);
    if (progressionsReady) break;
    await pause(100);
  }
  assert(progressionsReady, 'Secondary progressed planetary positions did not render.');
  await evaluate(`([...document.querySelectorAll('summary')].find(item => item.textContent.includes('Harmonic planet chart'))).click()`);
  await evaluate(`(() => { const field = document.querySelector('#harmonic-number'); field.value = '7'; field.dispatchEvent(new Event('change', { bubbles: true })); return true })()`);
  let harmonicReady = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    harmonicReady = await evaluate(`(() => { const panel = document.querySelector('#harmonic-number')?.closest('details'); return panel?.querySelector('svg[aria-label^="Harmonic 7"]') && panel?.querySelectorAll('li').length === 10 && panel.textContent.includes('multiplied by 7'); })()`);
    if (harmonicReady) break;
    await pause(100);
  }
  assert(harmonicReady, 'Harmonic seven planet wheel and positions did not render.');
  await evaluate(`([...document.querySelectorAll('summary')].find(item => item.textContent.includes('Traditional sign dignities'))).click()`);
  const dignityReady = await evaluate(`(() => { const panel = [...document.querySelectorAll('summary')].find(item => item.textContent.includes('Traditional sign dignities'))?.closest('details'); return panel?.querySelectorAll('li').length === 7 && panel.textContent.includes('Opposite a home sign') && panel.textContent.includes('No listed sign-level status'); })()`);
  assert(dignityReady, 'Traditional dignity table did not render seven visible planets and status explanations.');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), true);
  socket.close();
  process.stdout.write(JSON.stringify({ file, planets: exported.chart.planets.length, aspects: exported.chart.aspects.length, mobile: { ...mobile, downloaded: true }, collection: 'save-open-remove-reload passed', import: 'tamper-reject-review-open and dynamic-place passed', cityLookup: 'offline GeoNames selection and export passed', nameOmission: 'download passed', houseSystem: 'Whole Sign cast-export-import passed', comparison: 'saved-chart synastry and composite rendered', profection: 'age-24 cycle rendered', returns: 'solar and lunar moments rendered', progressions: 'ten planetary positions rendered', harmonic: 'seventh harmonic planet wheel rendered', dignities: 'seven traditional planets rendered' }) + '\n');
} finally {
  chrome.kill();
  server.close();
  if (chrome.exitCode === null) await new Promise(resolve => { chrome.once('exit', resolve); setTimeout(resolve, 2000); });
  for (const directory of [profile, downloadDir]) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try { await rm(directory, { recursive: true, force: true }); break; }
      catch (error) { if (error.code !== 'ENOTEMPTY' || attempt === 4) throw error; await pause(100); }
    }
  }
}
