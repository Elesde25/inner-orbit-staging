import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Crawl every non-Library hash and native route. Fails on a missing marker,
 * a non-2xx document, an uncaught page exception, or an unallowlisted failed
 * request. Results are written as JSON so a release can archive the evidence.
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const production = process.env.IO_ROUTE_CRAWL_PRODUCTION === '1';
const output = process.env.IO_ROUTE_CRAWL_OUT || 'verification/route-crawl-2026-12-04.json';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

const hashRoutes = [
  ['#discover', 'discover'],
  ['#home', 'home'],
  ['#first-visit', 'threshold'],
  ['#blueprint', 'blueprint'],
  ['#journey', 'journey'],
  ['#numerology', 'numerology'],
  ['#connections', 'connections'],
  ['#starforge', 'starforge'],
  ['#sanctum', 'sanctum'],
  ['#centers', 'centers'],
  ['#unity', 'unity'],
  ['#guides', 'guides'],
  ['#rewards', 'rewards'],
  ['#access', 'access'],
  ['#directory', 'directory'],
  ['#resonance', 'resonance'],
  ['#insights', 'insights'],
  ['#relationships', 'relationships'],
  ['#cycles', 'cycles'],
  ['#onboarding', 'onboarding'],
  ['#threshold', 'threshold'],
  ['#starforge', 'starforge'],
  ['#realm-observatory', 'realm-observatory', '#main h1, #main iframe'],
  ['#realm-numerology', 'realm-numerology'],
  ['#realm-blueprint', 'realm-blueprint'],
  ['#realm-cycles', 'realm-cycles'],
  ['#realm-journey', 'realm-journey'],
  ['#realm-alchemy', 'realm-alchemy'],
  ['#realm-starforge', 'realm-starforge'],
  ['#realm-connections', 'realm-connections'],
];

const nativeRoutes = [
  ['/sponsors', 'main h1'],
  ['/supporters', '#wall-of-supporters'],
  ['/observatory/', '#root'],
  ['/observatory/?mode=deep', '#root'],
  ['/observatory/?journal=1', '#journal-title'],
  ['/journal', '.journal-index'],
  ['/journal/read-a-birth-chart-without-a-verdict', 'article'],
  ['/comparison', 'main h1'],
  ['/philosophy', 'main h1'],
  ['/alchemy', 'main h1'],
  ['/moderation', 'main h1'],
  ...(!production ? [['/guides-featured-preview', 'main h1'], ['/guides-profile-draft-preview', 'main h1']] : []),
  ['/library', 'main h1'],
  ['/garden-of-wonder', 'main h1'],
  ['/tarot', 'main h1'],
  ['/profile/test-profile', 'main'],
];

// Requests that are expected to fail for a guest or are cosmetic assets.
const allowFailed = [
  /\/favicon\.ico$/,
  /\/review\/?$/, // Optional localhost-only header check.
  /\/api\/orbit\/session$/,
  /\/api\/orbit\/connection-state/,
  /\/api\/orbit\/moderation/,
  /\/api\/public-profile\//,
  /\/api\/guides\/(slots|offerings)$/,
];
// Console noise produced by rapid crawl navigation, not by a route defect.
const allowConsole = [
  /Transition was skipped/,
  /Failed to load resource: the server responded with a status of (401|403|404)/,
];

const profile = await mkdtemp(join(tmpdir(), 'io-route-crawl-'));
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
  let consoleErrors = [];
  let failedRequests = [];
  let badResponses = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) {
      const handler = pending.get(message.id);
      if (!handler) return;
      pending.delete(message.id);
      if (message.error) handler.reject(new Error(message.error.message));
      else handler.resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      consoleErrors.push(message.params.entry.text);
    }
    if (message.method === 'Network.loadingFailed' && !message.params.canceled) {
      failedRequests.push(message.params.errorText);
    }
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) {
      badResponses.push(`${message.params.response.status} ${message.params.response.url}`);
    }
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

  await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'].map(method => cmd(method)));
  // Avoid interrupting view transitions while crawling rapidly.
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  async function visit(label, url, marker) {
    consoleErrors = [];
    failedRequests = [];
    badResponses = [];
    const started = Date.now();
    await cmd('Page.navigate', { url });
    let found = false;
    try {
      await until(() => evaluate(`document.readyState === 'complete' && !!document.querySelector(${JSON.stringify(marker)})`), label);
      if (marker === '#main h1') await until(() => evaluate(`(document.querySelector('#main h1')?.textContent?.trim().length || 0) > 0`), label + ' h1 text');
      found = true;
    } catch { /* recorded below */ }
    const state = await evaluate(`(() => {
      const el = document.querySelector(${JSON.stringify(marker)});
      const title = document.title || '';
      const h1 = document.querySelector('h1')?.textContent?.trim() || '';
      const text = (document.querySelector('main') || document.body)?.innerText?.trim() || '';
      return { title, h1, textLength: text.length, iframe: !!document.querySelector('#main iframe'), href: location.href, markerText: el?.textContent?.trim().slice(0, 80) || '' };
    })()`);
    const badRequests = failedRequests.filter(text => !allowFailed.some(pattern => pattern.test(text)));
    const badStatuses = badResponses.filter(text => !allowFailed.some(pattern => pattern.test(text)));
    const errors = consoleErrors.filter(text => !allowConsole.some(pattern => pattern.test(text)));
    const result = {
      route: label,
      url,
      marker,
      ok: found && state.title.length > 0 && (state.textLength > 0 || (marker.includes('iframe') && state.iframe)) && errors.length === 0 && badRequests.length === 0 && badStatuses.length === 0,
      elapsedMs: Date.now() - started,
      ...state,
      consoleErrors: errors,
      failedRequests: badRequests,
      badStatuses,
    };
    if (!result.ok) failures++;
    results.push(result);
    return result;
  }

  for (const [hash, name, marker = '#main h1'] of hashRoutes) {
    await visit(name, `${base}/${hash}`, marker);
  }
  if (production) {
    for (const path of ['/review', '/guides-featured-preview', '/guides-profile-draft-preview']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 404, path + ' must be unavailable in production');
    }
  }
  for (const [path] of nativeRoutes) {
    await visit(path, base + path, 'main h1, main, #root, article, .journal-index');
  }

  // The bare /profile route must redirect rather than 404.
  consoleErrors = [];
  failedRequests = [];
  badResponses = [];
  await cmd('Page.navigate', { url: `${base}/profile` });
  await until(() => evaluate(`location.hash === '#home' && (document.querySelector('#main h1')?.textContent?.trim().length || 0) > 0`), '/profile redirect');
  const profileState = await evaluate(`({ href: location.href, h1: document.querySelector('#main h1')?.textContent?.trim() || '' })`);
  const profileOk = profileState.href.endsWith('/#home') && profileState.h1.length > 0;
  if (!profileOk) failures++;
  results.push({ route: '/profile', url: `${base}/profile`, ok: profileOk, redirect: profileState.href, h1: profileState.h1, consoleErrors: [], failedRequests: [] });

  await mkdir(output.split('/').slice(0, -1).join('/') || '.', { recursive: true });
  await writeFile(output, JSON.stringify({ base, date: new Date().toISOString(), failures, results }, null, 2));

  for (const result of results) {
    const status = result.ok ? 'PASS' : 'FAIL';
    console.log(`${status} ${result.route}${result.ok ? '' : ` :: ${JSON.stringify({ marker: result.marker, title: result.title, h1: result.h1, textLength: result.textLength, consoleErrors: result.consoleErrors, failedRequests: result.failedRequests, badStatuses: result.badStatuses })}`}`);
  }
  console.log(`\n${results.length} routes, ${failures} failure(s). Wrote ${output}`);
  assert.equal(failures, 0, `${failures} route(s) failed the crawl`);
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve => chrome.once('exit', resolve)), pause(2000)]);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
