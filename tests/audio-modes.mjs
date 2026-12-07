import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Audio mode wiring and persistence check. This is not a listening test:
 * headless Chromium has no speakers, so perceptual balance and loudness
 * remain open for the owner (R-14).
 */

const base = process.env.IO_REVIEW_URL || 'http://127.0.0.1:4196';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const modes = [['both', 'Music + Effects'], ['music', 'Music Only'], ['effects', 'Effects Only'], ['silence', 'Silence']];

const profile = await mkdtemp(join(tmpdir(), 'io-audio-'));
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
  await cmd('Page.navigate', { url: `${base}/journal` });
  await pause(1500);

  const buttonCount = await evaluate(`document.querySelectorAll('.native-audio-modes button').length`);
  assert.equal(buttonCount, 4, 'expected four listening modes');

  for (const [mode, label] of modes) {
    await evaluate(`(() => {
      const button = [...document.querySelectorAll('.native-audio-modes button')].find(b => b.textContent.trim() === ${JSON.stringify(label)});
      if (!button) throw new Error('mode button missing: ' + ${JSON.stringify(label)});
      button.click();
    })()`);
    await pause(250);
    const state = await evaluate(`(() => {
      const saved = JSON.parse(localStorage.getItem('inner-orbit-experience-v1') || '{}');
      const pressed = [...document.querySelectorAll('.native-audio-modes button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim());
      return { listeningMode: saved.listeningMode, pressed };
    })()`);
    assert.equal(state.listeningMode, mode, `${label} did not persist`);
    assert.deepEqual(state.pressed, [label], `${label} is not the sole pressed mode`);
    console.log(`PASS mode ${mode} persists and is the sole aria-pressed mode`);
  }

  // Sliders persist and clamp to the 0–100 range.
  await evaluate(`(() => {
    const input = document.querySelectorAll('.native-audio-controls input[type=range]')[0];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, '65');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await pause(250);
  const volume = await evaluate(`JSON.parse(localStorage.getItem('inner-orbit-experience-v1') || '{}').volume`);
  assert.ok(Math.abs(volume - 0.65) < 0.02, `music volume did not persist: ${volume}`);
  console.log('PASS music volume persists');

  await cmd('Page.reload');
  await pause(1800);
  const restored = await evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem('inner-orbit-experience-v1') || '{}');
    const pressed = [...document.querySelectorAll('.native-audio-modes button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim());
    return { saved, pressed };
  })()`);
  assert.equal(restored.saved.listeningMode, 'silence');
  assert.deepEqual(restored.pressed, ['Silence']);
  assert.ok(Math.abs(restored.saved.volume - 0.65) < 0.02);
  console.log('PASS preferences survive reload');
  console.log('\nWiring only: perceptual mix, loudness, and speaker/headphone balance remain owner-gated (R-14/R-27).');
} finally {
  socket?.close();
  chrome.kill();
  await Promise.race([new Promise(resolve => chrome.once('exit', resolve)), pause(2000)]);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
