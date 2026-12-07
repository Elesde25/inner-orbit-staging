import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import React from 'react';
import { act, create } from 'react-test-renderer';

const runtimeRoot = join(process.cwd(), '.sites-runtime');
mkdirSync(runtimeRoot, { recursive: true });
const directory = mkdtempSync(join(runtimeRoot, 'io-034-featured-integration-'));
let renderer;
const originalWindow = globalThis.window;
const storage = new Map();
globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) } };
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
try {
  const outfile = join(directory, 'preview.mjs');
  await build({
    entryPoints: ['app/guides-featured-preview/preview.tsx'], outfile, bundle: true,
    platform: 'node', format: 'esm', jsx: 'automatic', external: ['react', 'react/jsx-runtime'],
    alias: { '@': process.cwd() },
  });
  const { default: Preview } = await import(pathToFileURL(outfile));
  const routeSource = readFileSync('app/guides-featured-preview/page.tsx', 'utf8');
  assert.match(routeSource, /process\.env\.NODE_ENV === 'production'[\s\S]*notFound\(\)/, 'synthetic review queue is gated out in production because no admin role is wired');
  await act(async () => { renderer = create(React.createElement(Preview)); });
  const flatten = node => Array.isArray(node) ? node.map(flatten).join('') : node && typeof node === 'object' ? (node.children || []).map(flatten).join('') : String(node ?? '');
  const text = () => flatten(renderer.toJSON());
  assert.match(text(), /Paid promotion · synthetic featured placements/, 'paid placements have an explicit label');
  assert.match(text(), /Organic directory results/, 'organic results have their own section');
  assert.match(text(), /Human review flag · Guide starlight/, 'below-3 average is surfaced for human review');
  assert.match(text(), /never suspend/, 'admin-only boundary states no automatic suspension');
  assert.match(text(), /Local-only preview · not an admin authorization surface/, 'no admin role is claimed');
  const select = renderer.root.findByType('select');
  await act(async () => { select.props.onChange({ target: { value: '30' } }); });
  assert.equal(renderer.root.findByType('select').props.value, 30, 'guide can choose the 30-day request term');
  const request = renderer.root.findAllByType('button').find(button => button.children.join('') === 'Request featured slot' && !button.props.disabled);
  assert(request, 'eligible synthetic newcomer can request a slot');
  await act(async () => { request.props.onClick(); });
  assert.match(text(), /Synthetic request active for 30 days/, 'request uses shared rotation rules and clearly says it is not a purchase');
  assert.match(text(), /Guide newcomer/, 'active featured placement appears in the separate promoted section');
  assert.match(text(), /Organic directory results/, 'organic section remains present and independent after request');
  assert.match(text(), /No payment was collected|not a purchase/, 'preview explicitly denies live payment or purchase');
  assert(storage.has('io:034:featured-preview:v1'), 'request and queue state are persisted only to the local preview storage key');
  await act(async () => renderer.unmount());
  renderer = null;
  await act(async () => { renderer = create(React.createElement(Preview)); });
  assert.match(text(), /Guide newcomer/, 'reloaded preview restores the requested guide state');
  assert.match(text(), /Active · ends/, 'active placement survives reload');
  assert.match(text(), /Human review flag · Guide starlight/, 'local review flag remains after reload');

  const stored = JSON.parse(storage.get('io:034:featured-preview:v1'));
  const newcomer = stored.guides.find(guide => guide.guideId === 'guide-newcomer');
  newcomer.previouslyQueued = false;
  newcomer.queuedAt = null;
  stored.placements = [
    { guideId: 'guide-aurora', slot: 1, startedAt: Date.now() - 1000, endsAt: Date.now() + 6 * 86_400_000, termDays: 7, runStartedAt: Date.now() - 1000 },
    ...[2, 3, 4].map(slot => ({ guideId: `occupied-${slot}`, slot, startedAt: Date.now() - 1000, endsAt: Date.now() + 6 * 86_400_000, termDays: 7, runStartedAt: Date.now() - 1000 })),
  ];
  storage.set('io:034:featured-preview:v1', JSON.stringify(stored));
  await act(async () => { renderer.unmount(); });
  await act(async () => { renderer = create(React.createElement(Preview)); });
  const newcomerRequest = renderer.root.findAllByType('button').find(button => button.children.join('') === 'Request featured slot' && !button.props.disabled);
  await act(async () => { newcomerRequest.props.onClick(); });
  assert.match(text(), /Guide newcomerQueued · waiting for an eligible slot/, 'full four-slot preview queues a valid request');
  const waitingState = JSON.parse(storage.get('io:034:featured-preview:v1'));
  assert.equal(waitingState.guides.find(guide => guide.guideId === 'guide-newcomer').previouslyQueued, true, 'new queued state is persisted');
  await act(async () => { renderer.unmount(); });
  await act(async () => { renderer = create(React.createElement(Preview)); });
  assert.match(text(), /Guide newcomerQueued · waiting for an eligible slot/, 'queued status and ordering survive reload');
  console.log('PASS IO-034 featured directory, guide request, shared rule application, active/queued persistence and reload, and local-only human review queue integration.');
} finally {
  if (renderer) await act(async () => renderer.unmount());
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow;
  rmSync(directory, { recursive: true, force: true });
  try { rmdirSync(runtimeRoot); } catch {}
}
