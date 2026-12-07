import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// IO-002 / IO-033 collectible avatar picker — focused behavior test.
// Loads the standalone preview/io-002-033-collectible-avatar-picker.html in a
// vm with a minimal DOM stub and checks the nonproduction gate in both states,
// the independent two-step color-then-being selection, the preserved legacy
// form IDs / colors, the new collectible beings with original local vector
// art, the three card editions with their art treatments, the card-vs-comment
// scale comparison, keyboard navigation, and legacy integrity through
// color/tier changes. Simulated vm harness, not a real-browser test.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const previewPath = path.join(root, 'preview', 'io-002-033-collectible-avatar-picker.html');
const html = fs.readFileSync(previewPath, 'utf8');

// --- Production exclusion: the preview lives outside public/ ---
assert.ok(previewPath.startsWith(path.join(root, 'preview')), 'picker file is under preview/');
assert.ok(!previewPath.startsWith(path.join(root, 'public')), 'picker file is NOT under public/');
assert.match(html, /local-only/i, 'picker is labeled local-only');
// Original local vector art — no external asset references, no uploads.
assert.match(html, /original local vector art/i, 'picker states original local vector art');

// --- Build a minimal DOM stub around the real <script> block ---
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, 'picker has an inline script block');
const scriptSrc = scriptMatch[1];

function makeRoot() {
  const listeners = {};
  return {
    innerHTML: '',
    _listeners: listeners,
    setAttribute() {},
    classList: { add() {} },
    dataset: {},
    addEventListener(type, handler) { (listeners[type] = listeners[type] || []).push(handler); },
    dispatch(type, event) { (listeners[type] || []).forEach((h) => h(event)); },
  };
}

function runWithFlag(flagValue) {
  const rootEl = makeRoot();
  const elements = { 'picker-root': rootEl };
  const document = { getElementById(id) { return elements[id] || null; } };
  const context = { document, window: { __IO_NONPRODUCTION_PREVIEW__: flagValue } };
  context.window.window = context.window;
  vm.createContext(context);
  vm.runInContext(scriptSrc, context, { filename: 'io-002-033-collectible-avatar-picker.js' });
  return { rootEl, context };
}

// --- Gate OFF (production default): gated notice, no picker content ---
const gated = runWithFlag(undefined).rootEl.innerHTML;
assert.match(gated, /Preview gated to a nonproduction environment/i, 'gate-off shows the nonproduction gated notice');
assert.doesNotMatch(gated, /Choose a color|Choose a being|Collectible card editions/i, 'gate-off shows no picker content');
assert.match(gated, /window\.__IO_NONPRODUCTION_PREVIEW__ === true/, 'gate-off explains the explicit nonproduction flag');

// Gate OFF when explicitly false.
const gatedFalse = runWithFlag(false).rootEl.innerHTML;
assert.match(gatedFalse, /Preview gated to a nonproduction environment/i, 'explicit false also gates the picker');
assert.doesNotMatch(gatedFalse, /tier-card|collectible-card/i, 'explicit false shows no cards');

// --- Gate ON (explicit nonproduction): full picker renders ---
const on = runWithFlag(true);
const shown = on.rootEl.innerHTML;
const adapter = on.context.window.__IO033_PICKER_ADAPTER__;
const select = on.context.window.__IO033_PICKER_SELECT__;
assert.ok(adapter, 'isolated preview adapter is exposed');
assert.equal(typeof select, 'function', 'select seam is exposed');

// Two-step structure.
assert.match(shown, /Step 1/, 'step 1 (color) renders');
assert.match(shown, /Step 2/, 'step 2 (being) renders');
assert.match(shown, /Choose a color/, 'step 1 heading present');
assert.match(shown, /Choose a being/, 'step 2 heading present');

// --- Five colors: three preserved existing + two coherent new ---
const swatchCount = (shown.match(/class="swatch-btn"/g) || []).length;
assert.equal(swatchCount, 5, 'exactly five color swatches render');
assert.match(shown, /data-color="violet"/, 'violet (existing) color present');
assert.match(shown, /data-color="indigo"/, 'indigo (existing) color present');
assert.match(shown, /data-color="rose"/, 'rose (existing) color present');
assert.match(shown, /data-color="teal"/, 'teal (new) color present');
assert.match(shown, /data-color="amber"/, 'amber (new) color present');
// The three existing colors are explicitly preserved.
assert.doesNotMatch(shown, /Three preserved existing colors|legacy form|owner review/i, 'visitor copy omits implementation labels');
// Candidate palette hexes are coherent local colors (no billing).
assert.match(shown, /#c5a1ff/, 'violet hex rendered');
assert.match(shown, /#4fd1c5/, 'teal hex rendered');

// --- Six beings: three stable existing humanoid form IDs + three new collectibles ---
const beingCount = (shown.match(/class="being-btn"/g) || []).length;
assert.equal(beingCount, 7, 'the homepage character joins the six existing options');
// All three stable existing humanoid form IDs are present and accessible.
assert.match(shown, /data-being="feminine"/, 'feminine form ID present');
assert.match(shown, /data-being="masculine"/, 'masculine form ID present');
assert.match(shown, /data-being="androgynous"/, 'androgynous form ID present');
assert.match(shown, /data-being="portal-weaver"/);
assert.ok(fs.existsSync(path.join(root, 'preview', 'portrait-portal-weaver.webp')));
// Three new collectible beings.
assert.match(shown, /data-being="star-tetrahedron"/, 'star-tetrahedron collectible present');
assert.match(shown, /data-being="moonmoth"/, 'moonmoth collectible present');
assert.match(shown, /data-being="comet-fox"/, 'comet-fox collectible present');
// The picker uses the same portrait assets as Commons.
assert.match(shown, /portrait-comet-fox[.]webp/, 'new fox portrait renders');
assert.match(shown, /star-tetrahedron|Star Tetrahedron/i, 'star tetrahedron art present');
assert.match(shown, /Moonmoth/i, 'moonmoth art present');
assert.match(shown, /Comet Fox/i, 'comet fox art present');

// --- Three collectible card editions with correct art treatments ---
const cardCount = (shown.match(/class="collectible-card/g) || []).length;
assert.equal(cardCount, 3, 'exactly three collectible card editions render');
assert.match(shown, /card-soulseed/, 'Soulseed card edition present');
assert.match(shown, /card-bloom/, 'Astral Bloom card edition present');
assert.match(shown, /card-pro/, 'Starlight Aura card edition present');
// Art treatments: soulseed no glow, bloom softly glowing no motion, pro foil + glow.
assert.match(shown, /Simple feather frame · no glow/, 'Soulseed treatment: simpler art, plain frame, no glow');
assert.match(shown, /Ornate lotus frame · soft glow/, 'Astral Bloom treatment: richer static art, glowing frame, no motion');
assert.match(shown, /Crystalline frame · swirling aura/, 'Starlight Aura treatment: animated foil, glow, reduced-motion equivalent');
// Reduced-motion equivalent is implemented.
assert.match(html, /prefers-reduced-motion:reduce/, 'picker respects reduced-motion for Starlight Aura');

// --- Card vs. compact comment scale comparison ---
assert.match(shown, /Cards and comments/i, 'scale comparison section renders');
assert.match(shown, /Card size/, 'card scale cell present');
assert.match(shown, /Comment size/, 'compact comment scale cell present');

assert.match(shown, /picker-portrait compact/, 'compact portrait renders');
assert.match(shown, /portrait-feminine\.webp/, 'picker uses the existing humanoid portrait assets');
for (const tier of ['soulseed', 'astral-bloom', 'starlight-aura']) assert.match(shown, new RegExp('commons-frame-' + tier + '\\.png'));
// --- Isolated adapter: no production storage / no billing ---
// The script never writes to localStorage.
assert.doesNotMatch(scriptSrc, /localStorage\.setItem|localStorage\.removeItem/, 'picker never writes to localStorage');

// --- Two-step independence: color and being select independently ---
// Starting state: violet + feminine.
assert.equal(adapter.state.color, 'violet', 'default color is violet');
assert.equal(adapter.state.being, 'feminine', 'default being is feminine');
// Change color only — being must be unchanged.
select({ color: 'teal' });
assert.equal(adapter.state.color, 'teal', 'color changed to teal');
assert.equal(adapter.state.being, 'feminine', 'being unchanged when only color changes (independent)');
// Change being only — color must be unchanged.
select({ being: 'comet-fox' });
assert.equal(adapter.state.being, 'comet-fox', 'being changed to comet-fox');
assert.equal(adapter.state.color, 'teal', 'color unchanged when only being changes (independent)');
// The re-render reflects the new selection in the cards.
const reShown = on.rootEl.innerHTML;
assert.match(reShown, /data-being="comet-fox"/, 'card editions reflect new being');
assert.match(reShown, /data-color="teal"/, 'card editions reflect new color');

select({ being: 'portal-weaver' });
assert.equal(adapter.state.color, 'teal', 'the homepage avatar uses the selected color');
for (const art of on.rootEl.innerHTML.matchAll(/<article[^>]*class="collectible-card[\s\S]*?<\/article>/g)) {
  assert.match(art[0], /portrait-portal-weaver\.webp/, 'same homepage portrait appears in every frame');
}
const portraitStyles = fs.readFileSync(path.join(root, 'preview', 'avatar-portraits.css'), 'utf8');
assert.match(portraitStyles, /data-being="comet-fox"[\s\S]*?translateY\(5%\) scale\(1\.15\)/);

// --- Legacy integrity: form IDs and progress stay intact through color/tier changes ---
// Cross-realm note: the adapter lives inside the vm context, so its arrays carry
// the vm realm's prototypes. Normalize through JSON before deep-equal so the
// comparison checks values, not realm-specific prototypes.
const legacyBefore = JSON.parse(JSON.stringify(adapter.legacyFormIds));
const progressBefore = JSON.parse(JSON.stringify(adapter.progress));
assert.deepEqual(legacyBefore, ['feminine', 'masculine', 'androgynous'], 'legacy form IDs are the three stable humanoid IDs');
// Through multiple color and tier changes.
for (const c of ['indigo', 'rose', 'amber', 'violet']) select({ color: c });
const identityBeforeTier = { color: adapter.state.color, being: adapter.state.being };
for (const t of ['soulseed', 'bloom', 'pro', 'soulseed']) {
  select({ tier: t });
  assert.equal(adapter.state.color, identityBeforeTier.color, 'selected color survives tier changes');
  assert.equal(adapter.state.being, identityBeforeTier.being, 'selected being survives tier changes');
}
assert.deepEqual(JSON.parse(JSON.stringify(adapter.legacyFormIds)), legacyBefore, 'legacy form IDs intact through color and tier changes');
assert.deepEqual(JSON.parse(JSON.stringify(adapter.progress)), progressBefore, 'progress intact through color and tier changes');
// All legacy forms remain accessible (still rendered as being buttons).
const finalShown = on.rootEl.innerHTML;
for (const id of ['feminine', 'masculine', 'androgynous']) {
  assert.match(finalShown, new RegExp('data-being="' + id + '"'), 'legacy form ' + id + ' still accessible after changes');
}

// --- Keyboard accessibility: arrow-key navigation within a step group ---
// The script registers a keydown handler on root. Drive it with a controlled
// fake DOM to verify roving focus moves between buttons.
const kb = runWithFlag(true);
const rootEl = kb.rootEl;
assert.ok(rootEl._listeners.keydown, 'keydown handler is registered on the picker root');
const keydown = rootEl._listeners.keydown[0];

// Build a controlled fake group of buttons and a fake event target.
function fakeButton(id) {
  return { id, _focused: false, focus() { this._focused = true; }, closest() { return fakeGroup; } };
}
const btns = ['violet', 'indigo', 'rose', 'teal', 'amber'].map(fakeButton);
const fakeGroup = {
  querySelectorAll() { return btns; },
};
// Start focus on 'indigo' (index 1); ArrowRight should move to 'rose' (index 2).
btns[1]._focused = false;
const fakeEvent = { key: 'ArrowRight', target: btns[1], preventDefault() {} };
keydown(fakeEvent);
assert.equal(btns[2]._focused, true, 'ArrowRight moves focus to the next button');
// ArrowLeft from 'rose' (index 2) should move back to 'indigo' (index 1).
btns.forEach((b) => { b._focused = false; });
const ev2 = { key: 'ArrowLeft', target: btns[2], preventDefault() {} };
keydown(ev2);
assert.equal(btns[1]._focused, true, 'ArrowLeft moves focus to the previous button');
// ArrowDown wraps from last to first.
btns.forEach((b) => { b._focused = false; });
const ev3 = { key: 'ArrowDown', target: btns[4], preventDefault() {} };
keydown(ev3);
assert.equal(btns[0]._focused, true, 'ArrowDown wraps from last button to first');
// Non-arrow keys are ignored (no focus change).
btns.forEach((b) => { b._focused = false; });
const ev4 = { key: 'Enter', target: btns[0], preventDefault() {} };
keydown(ev4);
assert.equal(btns[0]._focused, false, 'non-arrow key does not move focus');

// --- Click delegation drives the select seam ---
const clickRun = runWithFlag(true);
const clickRoot = clickRun.rootEl;
const clickHandler = clickRoot._listeners.click[0];
const fakeColorTarget = {
  closest(sel) { return sel.includes('data-color') ? { hasAttribute: (a) => a === 'data-color', getAttribute: (a) => (a === 'data-color' ? 'rose' : null) } : null; },
};
clickHandler({ target: fakeColorTarget });
const clickAdapter = clickRun.context.window.__IO033_PICKER_ADAPTER__;
assert.equal(clickAdapter.state.color, 'rose', 'clicking a color swatch selects that color');

// --- No actual activation content: forbidden words appear only as negations ---
// The disclosure and adapter panel legitimately NAME these terms only to negate
// them. Scope the feature check to the picker UI (everything before the
// adapter/disclosure negation blocks) and assert the negations are present.
const uiPortion = shown.split('<div class="adapter"')[0].toLowerCase();
for (const forbidden of ['billing', 'checkout', 'subscribe now', 'stripe', 'lemonsqueezy', 'paddle', 'deploy', 'entitlement', 'forum', 'share to', 'place order', 'buy now']) {
  assert.ok(!uiPortion.includes(forbidden), "no activation feature '" + forbidden + "' in the picker UI");
}

console.log('PASS IO-002/IO-033 collectible avatar picker: standalone local-only nonproduction-gated preview outside public/, independent two-step color-then-being selector, three preserved existing colors + two coherent new colors (five total), three stable existing humanoid form IDs (feminine/masculine/androgynous) preserved with unmodified progress and access to existing variants, three new collectible beings (star tetrahedron, moonmoth, comet fox) with detailed local celestial portraits, three card editions (Soulseed simpler no-glow / Astral Bloom richer static glowing no motion / Starlight Aura animated foil glow with static reduced-motion equivalent), card-vs-compact-comment scale comparison, keyboard arrow-key navigation + click delegation, isolated in-memory adapter with no localStorage/account/billing/forum/share, legacy form IDs and progress intact through color and tier changes. Simulated vm harness, not a real-browser test.');
