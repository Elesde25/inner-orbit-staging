# IO-010 — Living Three-Dimensional Natal Chart

Status: Partial implementation verified locally. IO-010 remains unchecked pending full interactive review and owner acceptance.

## Implemented and inspected

- Three.js renders a layered chart with planetary spheres, a zodiac wheel, aspects, labels, camera controls and a classic 2D view using the same calculated `ChartData`.
- Planet positions and aspect paths derive from calculated longitudes. Selection scales the planet, dims unrelated chart elements, highlights its true aspects and keeps the planet's data coordinates unchanged.
- Added a circular violet spiral focus backdrop centered behind the selected planet. Its 0.9-second reveal does not move or alter chart data.
- Added a 2.06-second chart-focus effect, combining the original airy travel cue and arrival chime. The chime starts 0.16 seconds after the whoosh and uses the existing effects mute and volume settings.
- Existing responsive and adaptive-quality paths provide a 2D view and reduce rendering detail on constrained devices.

## Verification

- `python3 scripts/make-chart-focus-cue.py` — generated the combined cue at 24 kHz mono, with a -9.49 dBFS peak and -23.98 dBFS RMS.
- `npm run chart:build` — passed. Vite reported the existing `/birth-city.js` classic-script bundling notice.
- `node tests/natal.test.cjs` — passed, including the independent Swiss Ephemeris fixture.
- `node tests/chart-model.test.cjs` — passed.
- `git diff --check` — passed.
- Local desktop browser: opened the Maya demonstration chart, selected Sun from the accessible planet list, and confirmed the reading panel followed the selection.
- Local desktop browser: selected Sun–Moon Quincunx in the aspect explorer, switched to 2D and back, and confirmed the aspect remained selected in both views.
- Local browser at 390×844: the Maya demonstration chart rendered the full 333×333 2D wheel, with document width held to 390px and no horizontal overflow. The opaque chart stage remained legible, and the 3D return control stayed available.
- The mobile display settings expose the existing “Performance · Auto” option for weaker devices. No physical low-GPU device was available for measurement.
- In an isolated `localhost:4199` browser origin at 390×844, switching Performance from Auto to Saver reduced the canvas buffer from 510×1104 to 390×844 while the chart and reading remained available. Restored Auto before closing the test tab; the user’s `127.0.0.1` browser storage was untouched.
- In a temporary headless Chrome profile with WebGL disabled, opened the Maya demo. The chart and reading rendered in fallback mode, both controls reported “WebGL unavailable,” and the 3D toggle was disabled. No user browser settings or storage changed.
- Source review confirms constructor failure selects 2D mode and disables the 3D toggle; the isolated forced-failure browser check confirmed this behavior.
- On the same-origin parent site at port `4199`, selected Effects Only and chose Sun in the embedded Maya chart. The parent's audio host reported `Playing: Chart focus`; no production account or audio preference was touched.
- Chrome's accessibility tree exposed the chart reading panel, named “Sun in Gemini” heading, Reading depth tabs, and “Switch to 2D chart” button. No screen-reader speech output was checked.
- In a temporary Chrome tab, keyboard focus on Sun plus ArrowRight selected Moon and updated the named reading panel. The chart’s planet list exposes all ten named choices and the ← → keyboard hint. Orca speech output remains unverified.

## Remaining work and owner review

- Owner: check performance on a physical low-GPU device; Saver mode and forced WebGL-unavailable fallback passed isolated browser checks.
- Owner: confirm Orca speech for selectable chart elements and explanatory panel; browser accessibility names and keyboard selection passed.
- Owner: listen to the chart-focus cue on a physical device and confirm mix and preference behavior.
- Review and accept the complete interactive chart before checking off IO-010.

Next local checklist item: IO-011 — Animated Transits Explorer. IO-010 local implementation and available browser checks are documented; owner device checks and acceptance remain in `docs/APPROVALS_NEEDED.md`.

No production data was used. Changes remain local; no push or deployment occurred.
