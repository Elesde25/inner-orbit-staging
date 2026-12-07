import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import React from 'react';
import { act, create } from 'react-test-renderer';

mkdirSync('.sites-runtime', { recursive: true });
const dir = mkdtempSync(resolve('.sites-runtime/age-gate-test-'));
const saved = new Map();
let denied = false;
let destination = null;
let modalOpened = false;
const dialog = Object.assign(new EventTarget(), { open: false, showModal() { this.open = true; modalOpened = true; }, close() { this.open = false; } });
const key = 'io:library-age-choice:v1';
let view;

try {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(k) { if (denied) throw new Error('Unavailable'); return saved.get(k); },
    setItem(k, v) { if (denied) throw new Error('Unavailable'); saved.set(k, v); },
  } });
  globalThis.window = Object.assign(new EventTarget(), { location: { replace: url => { destination = url; } } });
  await build({
    stdin: { contents: 'export {default as Gate} from "./components/celestial-library/LibraryAgeGate.tsx"; export {default as Settings} from "./app/account-settings/LibraryAgePreference.tsx";', resolveDir: process.cwd() },
    outfile: join(dir, 'gate.mjs'), bundle: true, platform: 'node', format: 'esm',
    external: ['react', 'react/jsx-runtime'], jsx: 'automatic',
    plugins: [{ name: 'stub-library', setup(b) {
      b.onResolve({ filter: /^\.\/LibraryHost$/ }, () => ({ path: 'reader', namespace: 'test-reader' }));
      b.onLoad({ filter: /.*/, namespace: 'test-reader' }, () => ({ contents: `import React from 'react'; export default () => React.createElement('p', {id: 'reader'}, 'Library ready');` }));
    } }],
  });
  const { Gate, Settings } = await import(pathToFileURL(join(dir, 'gate.mjs')));
  const mount = (element = Gate) => act(async () => { view = create(React.createElement(element), { createNodeMock: el => el.type === 'dialog' ? dialog : null }); });
  const unmount = () => act(async () => { view.unmount(); dialog.close(); });
  const click = label => act(async () => view.root.findAllByType('button').find(node => node.props.children === label).props.onClick());
  const reader = () => view.root.findAllByProps({ id: 'reader' }).length;
  await mount();
  assert.ok(modalOpened);
  assert.equal(reader(), 0);
  assert.equal(view.root.findByType('h1').props.children, 'Are you 18 or older?');
  await act(async () => { dialog.dispatchEvent(new Event('close')); });
  assert.equal(saved.get(key), 'no');
  assert.equal(destination, '/#discover');
  assert.equal(reader(), 0);
  await unmount();

  destination = null;
  await mount();
  assert.equal(destination, '/#discover', 'a remembered No skips the prompt and does not expose the Library');
  assert.equal(view.root.findAllByType('dialog').length, 0);
  assert.equal(view.root.findAllByProps({ children: 'Change my answer' }).length, 0);
  assert.equal(reader(), 0);
  await unmount();

  await mount(Settings);
  assert.equal(view.root.findAllByType('button').find(node => node.props.children === 'No').props['aria-pressed'], true);
  await click('Yes');
  assert.equal(saved.get(key), 'yes');
  await unmount();

  await mount();
  assert.equal(reader(), 1);
  assert.equal(view.root.findAllByType('dialog').length, 0);
  await unmount();

  await mount(Settings);
  await click('No');
  assert.equal(saved.get(key), 'no');
  await unmount();
  destination = null;
  await mount();
  assert.equal(destination, '/#discover', 'changing the setting to No restores the restriction');
  await unmount();
  denied = true;
  await mount();
  assert.equal(reader(), 0);
  await click('Yes');
  assert.equal(reader(), 1, 'the current visit works without device storage');
  await unmount();
  console.log('PASS: first visit, restricted No, account-settings corrections, repeat visits, and unavailable storage');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
