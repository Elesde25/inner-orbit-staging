import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * GPU degradation, hidden-tab, and heap-cycle evidence. Uses Chromium
 * (software WebGL) on this host; physical low-GPU devices are not covered.
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const out = process.env.IO_GPU_OUT || 'verification/gpu-2026-12-04.json';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

const profile = await mkdtemp(join(tmpdir(), 'io-gpu-'));
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
  '--headless', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage',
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
const report = { base, date: new Date().toISOString(), hostWebGL: 'software', results: {} };
try {
  const port = await until(async () => Number((await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]), 'DevTools port');
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(item => item.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let id = 0;
  const pending = new Map();
  let exceptions = [];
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
      exceptions.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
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

  await Promise.all(['Page.enable', 'Runtime.enable', 'Performance.enable'].map(method => cmd(method)));

  // 1. Forced WebGL failure: block every 3D context before any page script runs.
  const blockedScript = await cmd('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (typeof type === 'string' && type.toLowerCase().includes('webgl')) return null;
        return original.call(this, type, ...args);
      };
    })();`,
  });

  for (const [name, path] of [['observatory', '/observatory/'], ['library', '/library'], ['expert', '/#expert']]) {
    exceptions = [];
    await cmd('Page.navigate', { url: base + path });
    await pause(3500);
    const state = await evaluate(`(() => ({
      canvases: document.querySelectorAll('canvas').length,
      webgl: (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })(),
      textLength: (document.querySelector('main') || document.body)?.innerText?.trim().length || 0,
      hasFallbackMessage: /fallback|2d|unavailable|not available|simplified/i.test((document.body.innerText || '').slice(0, 4000)),
      title: document.title,
    }))()`);
    report.results[name] = { path, ...state, exceptions: [...exceptions] };
    console.log(`WebGL blocked ${name}: canvas=${state.canvases} webgl=${state.webgl} text=${state.textLength} fallbackText=${state.hasFallbackMessage} exceptions=${exceptions.length}`);
    if (name === 'observatory') {
      // The fallback notice lives in the chart stage, so open a demo chart first.
      await evaluate(`(() => {
        const button = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Lana Del Rey'));
        if (!button) throw new Error('demo chart button missing');
        button.click();
      })()`);
      let notice = false;
      for (let i = 0; i < 40 && !notice; i++) {
        await pause(250);
        notice = await evaluate(`/3D chart unavailable/i.test(document.body.innerText || '')`);
      }
      report.results[name].explicit3dNotice = notice;
      if (!notice) throw new Error('Observatory did not show the explicit "3D chart unavailable" notice when WebGL was blocked.');
    }
  }
  await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: blockedScript.identifier }).catch(() => {});

  // Exercise loss of a live Library cover context, then open the replacement cover.
  const countLibraryDraws = await cmd('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      window.__libraryCoverDraws = 0;
      for (const method of ['drawElements', 'drawArrays']) {
        const draw = WebGL2RenderingContext.prototype[method];
        WebGL2RenderingContext.prototype[method] = function (...args) {
          if (this.canvas.closest?.('.model-scene')) window.__libraryCoverDraws++;
          return draw.apply(this, args);
        };
      }
    })();`,
  });
  exceptions = [];
  await cmd('Page.navigate', { url: base + '/library?room=wisdom' });
  const details = 'button[aria-label="View details of Tao Te Ching"]';
  await until(() => evaluate(`Boolean(document.querySelector(${JSON.stringify(details)}))`), 'Tao Te Ching catalog entry');
  await evaluate(`document.querySelector(${JSON.stringify(details)}).click()`);
  const chapterButton = `[...document.querySelectorAll('button')].find(button => button.textContent.trim().startsWith('1Chapter 1'))`;
  await until(() => evaluate(`Boolean(${chapterButton})`), 'chapter 1 in the table of contents');
  await evaluate(`(${chapterButton}).click()`);
  const activeCover = '.io-library-reader .model-scene canvas';
  await until(() => evaluate(`Boolean(document.querySelector(${JSON.stringify(activeCover)}))`), 'WebGL cover');

  // 2. Hidden tab: skip rendering when visibility is hidden.
  const activateTab = async tabId => {
    const response = await fetch(`http://127.0.0.1:${port}/json/activate/${tabId}`);
    if (!response.ok) throw new Error('Chrome could not activate the requested tab.');
  };
  await until(() => evaluate('window.__libraryCoverDraws > 0'), 'active Library cover draws');
  const nextTab = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
  if (!nextTab.ok) throw new Error('Chrome could not open a foreground tab.');
  const { id: nextTabId } = await nextTab.json();
  await activateTab(nextTabId);
  await until(() => evaluate('document.hidden'), 'Library tab enters the background');
  const drawsAtHide = await evaluate('window.__libraryCoverDraws');
  await pause(1200);
  const drawsWhileHidden = await evaluate('window.__libraryCoverDraws') - drawsAtHide;
  if (drawsWhileHidden !== 0) throw new Error('The background Library cover continued drawing.');
  await activateTab(target.id);
  await until(() => evaluate(`!document.hidden && window.__libraryCoverDraws > ${drawsAtHide}`), 'visible cover resumes drawing');
  const drawsAfterReturn = await evaluate('window.__libraryCoverDraws');
  await fetch(`http://127.0.0.1:${port}/json/close/${nextTabId}`);
  report.results.hiddenTab = { drawsAtHide, drawsWhileHidden, drawsAfterReturn };
  console.log('Hidden tab: live Library cover stopped drawing and resumed on return');

  await evaluate(`(() => {
    const canvas = document.querySelector(${JSON.stringify(activeCover)});
    const context = canvas.getContext('webgl2');
    const extension = context?.getExtension('WEBGL_lose_context');
    if (!extension || context.isContextLost()) throw new Error('The Library cover did not acquire a working WebGL2 context.');
    window.__libraryGpuTestCanvas = canvas;
    extension.loseContext();
  })()`);
  await until(() => evaluate(`!window.__libraryGpuTestCanvas.isConnected && Boolean(document.querySelector('.io-library-reader .model-book'))`), 'CSS cover after losing WebGL');
  await evaluate(`[...document.querySelectorAll('button')].find(button => button.textContent.trim() === 'Open the book').click()`);
  await until(() => evaluate(`Boolean(document.querySelector('.io-library-reader [data-passage]'))`), 'readable Library passage after context loss');
  report.results.libraryContextLoss = { fallback: true, readerOpened: true, exceptions: [...exceptions] };
  console.log('Library context loss: failed WebGL cover detached, CSS cover opened the book');
  await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: countLibraryDraws.identifier });

  // Accept preference changes in the mounted reader, without a navigation or preferences toggle.
  exceptions = [];
  await cmd('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await cmd('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cmd('Page.navigate', {url: base+'/library?room=wisdom'});
  const clickText = (text, selector = 'button') => until(() => evaluate(`(() => {
    const button = [...document.querySelectorAll(${JSON.stringify(selector)})].find(el => el.textContent.trim() === ${JSON.stringify(text)});
    if (!button) return false;
    button.click(); return true;
  })()`), text);
  await until(() => evaluate(`(() => {
    const card = document.querySelector('button[aria-label="View details of Tao Te Ching"]')?.closest('article');
    const begin = card && [...card.querySelectorAll('button')].find(b => b.textContent.trim().startsWith('Begin'));
    if (!begin) return false;
    begin.click(); return true;
  })()`), 'Tao catalog entry');
  await clickText('Open the book');
  const page = '[aria-label="Reading progress"]';
  await until(() => evaluate(`Boolean(document.querySelector(${JSON.stringify(page)}))`), 'first reading');
  const label = `document.querySelector(${JSON.stringify(page)})?.previousElementSibling?.textContent`;
  const nextPageShowsPreview = async () => {
    await evaluate(`[...document.querySelectorAll('button[aria-label="Next page"]')].find(b => !b.disabled && b.getClientRects().length).click()`);
    await pause(100);
    return await evaluate("Boolean(document.querySelector('[data-turn-preview]'))");
  };
  await cmd('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await until(() => evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"), 'live preference');
  await pause(550);
  const before = await evaluate(label);
  const preview = await nextPageShowsPreview();
  if (preview) throw Error('Reader still animates after Reduce Motion is enabled.');
  const after = await until(() => evaluate(`(${label}) !== ${JSON.stringify(before)} && (${label})`), 'reader position changes');
  await cmd('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await until(() => evaluate("!matchMedia('(prefers-reduced-motion: reduce)').matches"), 'clear live preference');
  await pause(500);
  if (!(await nextPageShowsPreview())) throw Error('Clearing Reduce Motion did not restore the page animation.');
  report.results.libraryPageTurnMotion = { before, after, reducedMotionPreview: preview, clearedMotionPreview: true, exceptions: [...exceptions] };
  console.log('Library page turns: live Reduce Motion disabled animation and clearing it restored animation');

  // Lose the active page-curl context while the animated turn is in progress.
  await until(() => evaluate(`(() => {
    const canvas = document.querySelector('.three-page-layer canvas');
    const context = canvas?.getContext('webgl2');
    const extension = context?.getExtension('WEBGL_lose_context');
    if (!extension || context.isContextLost()) return false;
    window.__pageCurlCanvas = canvas;
    window.__pageCurlContext = context;
    extension.loseContext();
    return true;
  })()`), 'active page-curl WebGL context');
  await until(() => evaluate("Boolean(document.querySelector('.turn-layer')) && !window.__pageCurlCanvas.isConnected"), 'CSS fallback for live turn');
  const afterContextLoss = await until(() => evaluate(`(() => {
    const position = ${label};
    return position && position !== ${JSON.stringify(after)}
      && !document.querySelector('[data-turn-preview], .three-page-layer canvas')
      && window.__pageCurlContext.isContextLost() && position;
  })()`), 'page advance and page-curl context disposal');
  report.results.pageCurlContextLoss = { fallback: true, before: after, after: afterContextLoss, exceptions: [...exceptions] };
  console.log('Library page curl: CSS fallback completed the turn after WebGL context loss');

  // Changing the system motion preference should stop an already-mounted canvas.
  exceptions = [];
  const starfieldCounter = await cmd('Page.addScriptToEvaluateOnNewDocument', {source: `(() => {
    window.starfieldDraws = 0;
    const original = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (this.canvas.matches('canvas[aria-hidden="true"]')) window.starfieldDraws++;
      return original.apply(this, args);
    };
  })();`});
  await cmd('Emulation.setEmulatedMedia', { features: [{name: 'prefers-reduced-motion', value: 'no-preference'}] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: 820, height: 1000, deviceScaleFactor: 1, mobile: false });
  await cmd('Page.navigate', { url: base + '/library' });
  await until(() => evaluate('window.starfieldDraws > 8'), 'animated starfield draws');
  await cmd('Emulation.setEmulatedMedia', { features: [{name: 'prefers-reduced-motion', value: 'reduce'}] });
  await until(() => evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"), 'reduced motion media preference');
  await pause(250);
  const first = await evaluate('window.starfieldDraws');
  await pause(400);
  const reducedDraws = await evaluate('window.starfieldDraws') - first;
  if (reducedDraws !== 0) throw new Error('The starfield kept animating with reduced motion enabled.');
  const dimensions = `() => {
    const canvas = document.querySelector('canvas[aria-hidden="true"]');
    const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = false;
    for (let i = 3; i < rgba.length; i += 4) if (rgba[i]) { painted = true; break; }
    return {width: canvas.width, height: canvas.height, painted};
  }`;
  const portrait = await evaluate(`(${dimensions})()`);
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1000, height: 820, deviceScaleFactor: 1, mobile: false });
  const landscape = await until(async () => { const state = await evaluate(`(${dimensions})()`); return state.width !== portrait.width && state; }, 'resized starfield');
  if (!portrait.painted || !landscape.painted) throw new Error('The static starfield went blank after resize.');
  const beforeResume = await evaluate('window.starfieldDraws');
  await cmd('Emulation.setEmulatedMedia', { features: [{name: 'prefers-reduced-motion', value: 'no-preference'}] });
  await until(() => evaluate(`window.starfieldDraws > ${beforeResume} + 4`), 'animation resumes');
  report.results.libraryStarfield = { portrait, landscape, reducedDraws, resumed: true, exceptions: [...exceptions] };
  console.log('Library starfield: reduced motion halted drawing, resize kept the backdrop, motion resumed');
  await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: starfieldCounter.identifier });
  await cmd('Emulation.clearDeviceMetricsOverride');

  // 3. Heap across 10 navigation cycles.
  await cmd('Performance.enable');
  const cycle = async () => {
    for (const path of ['/#home', '/observatory/', '/#journey', '/#starforge', '/#home']) {
      await cmd('Page.navigate', { url: base + path });
      await pause(700);
    }
    await cmd('HeapProfiler.collectGarbage').catch(() => {});
    const metrics = await cmd('Performance.getMetrics');
    return Number(metrics.metrics.find(m => m.name === 'JSHeapUsedSize')?.value || 0);
  };
  const samples = [];
  for (let i = 0; i < 6; i++) samples.push(await cycle());
  const lastDelta = samples.at(-1) - samples.at(-2);
  report.results.heap = { cycles: 6, samples, growthBytes: samples.at(-1) - samples[0], lastCycleDelta: lastDelta };
  console.log(`Heap after 6 cycles: ${samples.map(v => Math.round(v / 1024)).join(' → ')} KB; growth ${Math.round((samples.at(-1) - samples[0]) / 1024)} KB; last cycle ${Math.round(lastDelta / 1024)} KB`);

  // 4. Canvas count after leaving a 3D route back to the hub.
  await cmd('Page.navigate', { url: `${base}/observatory/` });
  await pause(2000);
  const canvasOn3d = await evaluate(`document.querySelectorAll('canvas').length`);
  await cmd('Page.navigate', { url: `${base}/#home` });
  await pause(1200);
  const canvasAfterLeave = await evaluate(`document.querySelectorAll('canvas').length`);
  report.results.rendererDisposal = { canvasOn3d, canvasAfterLeave };
  console.log(`Canvases: observatory=${canvasOn3d} after leaving=${canvasAfterLeave}`);

  await writeFile(out, JSON.stringify(report, null, 2));
  const failed = Object.values(report.results).some(r => r.exceptions?.length) || (canvasAfterLeave > 1 && canvasOn3d <= 1);
  console.log(`\nWrote ${out}${failed ? ' (attention needed)' : ''}`);
  if (failed) process.exitCode = 1;
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve => chrome.once('exit', resolve)), pause(2000)]);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
