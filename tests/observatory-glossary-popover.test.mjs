import assert from 'node:assert/strict';
import React from '../observatory/node_modules/react/index.js';
import { renderToStaticMarkup } from '../observatory/node_modules/react-dom/server.node.js';
import { G, GlossaryPopoverContent, glossaryPopoverPosition } from '../observatory/src/components/reading.tsx';

const h = React.createElement;
const markup = renderToStaticMarkup(h(G, { term: 'Cardinal, fixed, mutable' }));
assert.match(markup, /aria-haspopup="dialog"/, 'help control announces its interactive explanation dialog');
assert.match(markup, /aria-expanded="false"/, 'popover begins collapsed');
assert.match(markup, /Cardinal, fixed, mutable/);
const controlsMarkup = renderToStaticMarkup(h(GlossaryPopoverContent, { term: 'Cardinal, fixed, mutable', entry: { short: 'Short definition.', deeper: 'More depth.' }, onClose() {} }));
assert.match(controlsMarkup, /<summary[^>]*>Go deeper<\/summary>/, 'Go deeper uses the native, keyboard-focusable and touch-activatable disclosure control');
assert.match(controlsMarkup, /<button[^>]*>Close<\/button>/, 'Close is a native keyboard- and touch-activatable button');
assert.match(controlsMarkup, /More depth\./, 'expanded disclosure contains the deeper explanation');

for (const width of [320, 390, 640, 1280]) {
  for (const left of [0, width - 20, Math.floor(width / 2)]) {
    const box = glossaryPopoverPosition({ left, right: left + 16, top: 80, bottom: 96, width: 16 }, { width, height: 800 }, { width: 240, height: 220 });
    assert(box.left >= 12, `popover stays inside left margin at ${width}px`);
    assert(box.left + box.width <= width - 12, `popover stays inside right margin at ${width}px`);
    assert(box.top >= 12, `popover stays inside top margin at ${width}px`);
    assert(box.top + box.maxHeight <= 800 - 12, `popover scrolling region stays inside bottom margin at ${width}px`);
  }
}
const nearBottom = glossaryPopoverPosition({ left: 300, right: 316, top: 770, bottom: 786, width: 16 }, { width: 320, height: 800 }, { width: 240, height: 200 });
assert(nearBottom.top < 770, 'popover flips above its trigger when there is more room there');
const narrow = glossaryPopoverPosition({ left: 0, right: 12, top: 30, bottom: 46, width: 12 }, { width: 240, height: 180 }, { width: 240, height: 220 });
assert.equal(narrow.width, 216, 'popover width adapts to a narrow viewport');
assert(narrow.top >= 12 && narrow.top + narrow.maxHeight <= 168, 'narrow viewport gets a scrollable, viewport-bounded popover');

console.log('PASS shared glossary popover semantics and viewport collision placement at narrow, centered, and edge anchors.');
