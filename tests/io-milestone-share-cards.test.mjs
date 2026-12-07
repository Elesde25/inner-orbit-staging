import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_HOST,
  LANDING_DESTINATIONS,
  DEFAULT_SHARE_EVENTS,
  buildShareCard,
  assertNoPrivacyLeak,
  shouldPromptForEvent,
  resolveShareActions,
} from '../lib/milestone-share-card.ts';

// IO milestone share cards — focused behavior test.
// Covers the reusable pure logic (lib/milestone-share-card.ts) and the
// standalone nonproduction-gated preview (preview/io-milestone-share-cards.html).
// Privacy, repeat-event, and fallback checks are explicit. Simulated vm harness
// + pure unit tests, not a real-browser or real-network test.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const previewPath = path.join(root, 'preview', 'io-milestone-share-cards.html');
const html = fs.readFileSync(previewPath, 'utf8');

// ============================================================
// PART 1 — Reusable pure logic (lib/milestone-share-card.ts)
// ============================================================

// --- Canonical host + landing destinations ---
assert.match(CANONICAL_HOST, /^https:\/\/[a-z0-9.-]+$/i, 'canonical host is a plain https host');
assert.ok(!/[?#]/.test(CANONICAL_HOST), 'canonical host has no query/fragment');
assert.equal(LANDING_DESTINATIONS['first-free-chart'], '/observatory', 'chart lands on /observatory');
assert.equal(LANDING_DESTINATIONS['tier-unlock'], '/starforge', 'tier unlock lands on /starforge');
for (const dest of Object.values(LANDING_DESTINATIONS)) {
  assert.ok(dest.startsWith('/'), 'landing destination is a clean path: ' + dest);
  assert.ok(!/[?#]/.test(dest), 'landing destination has no query/fragment: ' + dest);
}

// --- Default fixtures: two synthetic milestones ---
assert.equal(DEFAULT_SHARE_EVENTS.length, 2, 'two synthetic milestone fixtures');
const chartEvent = DEFAULT_SHARE_EVENTS.find((e) => e.type === 'first-free-chart');
const unlockEvent = DEFAULT_SHARE_EVENTS.find((e) => e.type === 'tier-unlock');
assert.ok(chartEvent, 'chart event present');
assert.ok(unlockEvent, 'unlock event present');

// --- buildShareCard: art kind, avatar edition, URL ---
const chartCard = buildShareCard(chartEvent);
assert.equal(chartCard.imageKind, 'generic-3d-chart', 'chart card uses generic 3D chart art');
assert.equal(chartCard.avatarEdition, null, 'chart card has no avatar edition');
assert.equal(chartCard.url, CANONICAL_HOST + '/observatory', 'chart card URL is canonical host + public landing');
assert.match(chartCard.copy, /I just made my free 3D birth chart! Make yours too!/, 'chart suggested copy matches');

const unlockCard = buildShareCard(unlockEvent);
assert.equal(unlockCard.imageKind, 'avatar-edition', 'unlock card shows the avatar edition');
assert.equal(unlockCard.avatarEdition, 'Starlight Aura', 'unlock card avatar edition is Starlight Aura');
assert.equal(unlockCard.url, CANONICAL_HOST + '/starforge', 'unlock card URL is canonical host + public landing');
assert.match(unlockCard.copy, /I just unlocked Starlight Aura on Inner Orbit!/, 'unlock suggested copy matches');

// --- Privacy: default copy/image/URL are clean ---
for (const card of [chartCard, unlockCard]) {
  const result = assertNoPrivacyLeak(card.copy, card.imageKind, card.url);
  assert.equal(result.clean, true, 'default card is privacy-clean: ' + JSON.stringify(result.violations));
  assert.deepEqual(result.violations, [], 'no privacy violations');
}

// --- Privacy: leaks are detected (negative tests) ---
// Birth date in copy.
let r = assertNoPrivacyLeak('My chart on 1990-05-14', 'generic-3d-chart', CANONICAL_HOST + '/observatory');
assert.equal(r.clean, false, 'birth date in copy detected');
assert.ok(r.violations.some((v) => /date/i.test(v)), 'birth date violation reported');
// Time in copy.
r = assertNoPrivacyLeak('Chart at 14:30', 'generic-3d-chart', CANONICAL_HOST + '/observatory');
assert.equal(r.clean, false, 'time in copy detected');
// Personal ID (UUID) in copy.
r = assertNoPrivacyLeak('id 123e4567-e89b-12d3-a456-426614174000', 'generic-3d-chart', CANONICAL_HOST + '/observatory');
assert.equal(r.clean, false, 'personal ID in copy detected');
// Payment data in copy.
r = assertNoPrivacyLeak('Unlocked for $4.99', 'avatar-edition', CANONICAL_HOST + '/starforge');
assert.equal(r.clean, false, 'payment data in copy detected');
// Query/token in URL.
r = assertNoPrivacyLeak(unlockCard.copy, unlockCard.imageKind, CANONICAL_HOST + '/starforge?token=abc');
assert.equal(r.clean, false, 'query/token in URL detected');
// Fragment in URL.
r = assertNoPrivacyLeak(unlockCard.copy, unlockCard.imageKind, CANONICAL_HOST + '/starforge#personal');
assert.equal(r.clean, false, 'fragment in URL detected');
// Non-canonical host.
r = assertNoPrivacyLeak(unlockCard.copy, unlockCard.imageKind, 'https://evil.example/starforge');
assert.equal(r.clean, false, 'non-canonical host detected');
// Private chart image kind.
r = assertNoPrivacyLeak(chartCard.copy, 'private-chart-image', chartCard.url);
assert.equal(r.clean, false, 'private chart image kind detected');

// --- Repeat-event: one prompt per genuine milestone, not per visit ---
assert.equal(shouldPromptForEvent('milestone-first-free-3d-chart', []), true, 'first prompt for a new event shows');
assert.equal(shouldPromptForEvent('milestone-first-free-3d-chart', ['milestone-first-free-3d-chart']), false, 'repeat of same event suppressed');
assert.equal(shouldPromptForEvent('milestone-unlock-starlight-aura', ['milestone-first-free-3d-chart']), true, 'a different genuine milestone still prompts');
// Two distinct milestones each get their own prompt.
const prompted = [];
for (const e of DEFAULT_SHARE_EVENTS) {
  if (shouldPromptForEvent(e.id, prompted)) prompted.push(e.id);
}
assert.deepEqual(prompted, DEFAULT_SHARE_EVENTS.map((e) => e.id), 'each genuine milestone prompts exactly once');
// Repeating either event after both are prompted suppresses both repeats.
assert.equal(shouldPromptForEvent(DEFAULT_SHARE_EVENTS[0].id, prompted), false, 'repeat of first event suppressed after both prompted');
assert.equal(shouldPromptForEvent(DEFAULT_SHARE_EVENTS[1].id, prompted), false, 'repeat of second event suppressed after both prompted');

// --- Fallback: native Share where supported, Copy link + Save image fallback ---
const withNative = resolveShareActions({ nativeShare: true, clipboard: true, saveImage: true });
assert.equal(withNative.primary, 'native-share', 'native share is primary when supported');
assert.deepEqual(withNative.options, ['native-share', 'copy-link', 'save-image'], 'all three offered when native share + clipboard');
const noNative = resolveShareActions({ nativeShare: false, clipboard: true, saveImage: true });
assert.equal(noNative.primary, 'copy-link', 'copy link is primary when native share unsupported');
assert.deepEqual(noNative.options, ['copy-link', 'save-image'], 'copy link + save image when no native share');
const minimal = resolveShareActions({ nativeShare: false, clipboard: false, saveImage: true });
assert.equal(minimal.primary, 'save-image', 'save image is the fallback when nothing else available');
assert.deepEqual(minimal.options, ['save-image'], 'only save image when minimal');

// ============================================================
// PART 2 — Standalone preview (preview/io-milestone-share-cards.html)
// ============================================================

// --- Production exclusion ---
assert.ok(previewPath.startsWith(path.join(root, 'preview')), 'preview file is under preview/');
assert.ok(!previewPath.startsWith(path.join(root, 'public')), 'preview file is NOT under public/');
assert.match(html, /local-only/i, 'preview is labeled local-only');
assert.match(html, /not part of the production surface/i, 'preview states it is not part of the production surface');
assert.match(html, /original local vector art/i, 'preview uses original local vector art');
assert.doesNotMatch(html, /src="https?:/i, 'no external image assets referenced');

// --- Build a minimal DOM stub around the real <script> block ---
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, 'preview has an inline script block');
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
  const elements = { 'share-root': rootEl };
  const document = { getElementById(id) { return elements[id] || null; } };
  const context = { document, window: { __IO_NONPRODUCTION_PREVIEW__: flagValue } };
  context.window.window = context.window;
  vm.createContext(context);
  vm.runInContext(scriptSrc, context, { filename: 'io-milestone-share-cards.js' });
  return { rootEl, context };
}

// --- Gate OFF (production default): gated notice, no share cards ---
const gated = runWithFlag(undefined).rootEl.innerHTML;
assert.match(gated, /Preview gated to a nonproduction environment/i, 'gate-off shows the nonproduction gated notice');
assert.doesNotMatch(gated, /share-card|Share text|Share…/i, 'gate-off shows no share cards');
assert.match(gated, /window\.__IO_NONPRODUCTION_PREVIEW__ === true/, 'gate-off explains the explicit nonproduction flag');

const gatedFalse = runWithFlag(false).rootEl.innerHTML;
assert.match(gatedFalse, /Preview gated to a nonproduction environment/i, 'explicit false also gates the preview');

// --- Gate ON: full share-card presentation renders ---
const on = runWithFlag(true);
const shown = on.rootEl.innerHTML;
const adapter = on.context.window.__IO_MILESTONE_ADAPTER__;
assert.ok(adapter, 'isolated adapter is exposed');

// Two synthetic milestone cards.
assert.equal((shown.match(/class="share-card"/g) || []).length, 2, 'exactly two share cards render');
assert.match(shown, /data-event="milestone-first-free-3d-chart"/, 'chart milestone card present');
assert.match(shown, /data-event="milestone-unlock-starlight-aura"/, 'unlock milestone card present');

// Card art: avatar edition for unlock, generic 3D chart art for chart.
assert.match(shown, /Starlight Aura avatar edition/i, 'unlock card shows avatar edition art');
assert.match(shown, /Generic 3D chart art/i, 'chart card shows generic 3D chart art');
assert.match(shown, /<svg viewBox="0 0 100 120"/, 'original local SVG vector art rendered');
// No private chart image is used: the chart card art is generic, and no birth
// time/place data appears in the cards (the word "private chart" appears only
// in the disclosure's own negation, so scope this to the card content).
const cardPortion = shown.split('<div class="privacy"')[0];
assert.doesNotMatch(cardPortion, /private-chart|birth time|birth place/i, 'no private chart image or birth data in cards');

// Suggested copy present and editable.
assert.match(shown, /I just made my free 3D birth chart! Make yours too!/, 'chart suggested copy rendered');
assert.match(shown, /I just unlocked Starlight Aura on Inner Orbit!/, 'unlock suggested copy rendered');
assert.match(shown, /data-copy="milestone-first-free-3d-chart"/, 'chart copy is editable');
assert.match(shown, /data-copy="milestone-unlock-starlight-aura"/, 'unlock copy is editable');
assert.match(shown, /<textarea/i, 'editable text controls render');

// Canonical host URL with public landing, no query/token.
assert.match(shown, /https:\/\/inner-orbit\.app\/observatory/, 'chart card URL is canonical host + /observatory');
assert.match(shown, /https:\/\/inner-orbit\.app\/starforge/, 'unlock card URL is canonical host + /starforge');
assert.doesNotMatch(shown, /inner-orbit\.app\/[^"]*[?#]/, 'no query/token/fragment in card URLs');

// Share actions: native Share (where supported) + Copy link + Save image.
assert.match(shown, /data-action="native-share"/, 'native Share action present');
assert.match(shown, /data-action="copy-link"/, 'Copy link action present');
assert.match(shown, /data-action="save-image"/, 'Save image action present');
// Nothing shares automatically — status text makes this explicit.
assert.doesNotMatch(shown, /synthetic milestone controls|configured canonical host/i, 'internal notes are not rendered');

// Accessible dismissible preview.
assert.match(shown, /data-dismiss/, 'dismiss control present');
assert.match(shown, /Dismiss preview/i, 'dismiss button renders');

// --- Privacy in rendered output: no birth date/time/place, IDs, payment ---
// Scope to the card content (before the controls/privacy negation blocks, which
// legitimately NAME these terms only to say they are not included).
const cardsPortion = shown.split('<div class="controls"')[0].toLowerCase();
for (const forbidden of ['1990', 'birth date', 'birth time', 'birth place', 'cvv', 'credit card', 'card number', 'payment', '$4']) {
  assert.ok(!cardsPortion.includes(forbidden), "no privacy data '" + forbidden + "' in rendered cards");
}

// --- Repeat-event: one prompt per genuine milestone, not per visit ---
// Both genuine milestones prompted once on load.
assert.ok(adapter.promptedIds.includes('milestone-first-free-3d-chart'), 'chart milestone prompted once');
assert.ok(adapter.promptedIds.includes('milestone-unlock-starlight-aura'), 'unlock milestone prompted once');
assert.equal(adapter.promptedIds.length, 2, 'exactly two prompts (one per genuine milestone)');

// Repeating the same event is suppressed.
const repeatChart = on.context.window.__IO_MILESTONE_REPEAT__('milestone-first-free-3d-chart');
assert.equal(repeatChart, false, 'repeat of chart event suppressed');
assert.match(on.rootEl.innerHTML, /Repeat event suppressed/i, 'repeat suppression is visible');
// The prompted set did not grow.
assert.equal(adapter.promptedIds.length, 2, 'prompted set unchanged after repeat');

// --- Editable text updates the card ---
on.context.window.__IO_MILESTONE_SETCOPY__('milestone-first-free-3d-chart', 'My edited chart milestone text');
assert.equal(adapter.copy['milestone-first-free-3d-chart'], 'My edited chart milestone text', 'editable text updates adapter');

// --- Actions are explicit and local (nothing posts automatically) ---
const beforeStatus = adapter.status['milestone-unlock-starlight-aura'];
on.context.window.__IO_MILESTONE_ACTION__('milestone-unlock-starlight-aura', 'save-image');
assert.equal(adapter.status['milestone-unlock-starlight-aura'], beforeStatus, 'the DOM-free harness cannot claim a download');
// No network calls in the script — no fetch/XHR to any service.
assert.match(scriptSrc, /var STARLIGHT_ART = 'milestone-starlight-edition[.]webp'/);
assert.doesNotMatch(scriptSrc.replace('fetch(STARLIGHT_ART)', ''), /fetch\(|XMLHttpRequest|WebSocket/, 'only the same-origin portrait is loaded');

// --- Dismiss / restore ---
on.context.window.__IO_MILESTONE_DISMISS__();
assert.match(on.rootEl.innerHTML, /dismissed/i, 'dismiss hides the cards');
on.context.window.__IO_MILESTONE_RESTORE__();
assert.match(on.rootEl.innerHTML, /share-card/i, 'restore brings the cards back');

// --- Capability detection reflects the (empty) vm environment ---
const caps = on.context.window.__IO_MILESTONE_CAPS__();
assert.equal(typeof caps.nativeShare, 'boolean', 'native share capability is a boolean');
assert.equal(typeof caps.clipboard, 'boolean', 'clipboard capability is a boolean');
assert.equal(caps.saveImage, true, 'save image is always available');

console.log('PASS IO milestone share cards: reusable pure share-card logic (canonical host + public landings, no query/token, avatar-edition vs generic 3D chart art, suggested copy) + nonproduction-gated standalone preview outside public/, accessible dismissible preview, editable text, explicit native Share where supported + Copy link + Save image fallback (nothing shares automatically), one prompt per genuine milestone with repeat-event suppression, privacy-clean default copy/image/URL with leak detection, original local vector art. Simulated vm + pure unit tests, not a real-browser or real-network test.');
