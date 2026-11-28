# IO-036 — Expert Astrology Expansion

Updated November 27, 2026. Status: in progress; milestone remains unchecked.

## Existing boundary

The active Observatory is the imported app in `observatory/`, served at `/observatory/` and embedded from the Soul Hub. Its chart engine supports Placidus with an Equal House fallback and discloses time and latitude limitations. The older `public/natal.js` chart is not the active Observatory route. Advanced methods need independent reference checks before professional-use claims.

## Chart export checkpoint

The active chart now offers **Download chart data**. A user click creates a local JSON file with a versioned schema, export time, source birth inputs, and the currently displayed calculated chart. The file includes name, birth moment, place, planet positions, houses, aspects, and method notes. The filename uses only the UTC birth date, not the person's name. The page states that the download contains birth details and stays on the user's device. No upload or account write occurs.

The JSON is a transparent data snapshot, not a standardized chart interchange format. Demo charts can also be downloaded and retain their demo source context. A separate local collection now lets users explicitly save up to 12 birth inputs, reopen them through a fresh chart calculation, and remove one after confirmation. Duplicate saves are rejected. Collection records stay in this browser; malformed records are ignored in the UI without deleting their stored bytes. The saved display place is retained for cities outside the bundled gazetteer. “Forget current birth inputs” clears the last-input record but warns when separately saved charts remain. File import now accepts exports containing source birth inputs. It checks schema and file size, recalculates the chart, compares UTC and all ten planetary longitudes, then shows a review step before opening. It never automatically saves an imported chart. Earlier exports without source inputs remain readable JSON snapshots but cannot be reimported safely. Cross-device sync, redaction choices, and professional verification remain open.

## Verification

`npm run chart:build` compiled the active Observatory and updated `public/observatory/index.html`. `npm run build` and `git diff --check` passed. `node tests/observatory-export-browser.mjs` used headless Chrome to open a demonstration chart, download JSON at 1280 and 390 CSS pixels, and compare both files. It verified the versioned schema, demo flag, birth-detail fields, ephemeris label, 10 planets, 15 aspects, date-only filename, and no mobile horizontal overflow. The browser test also saved a demo chart, reopened it, checked the “Forget current birth inputs” notice, and removed the saved record at mobile width. `node tests/observatory-collections.mjs` checked duplicate prevention, the 12-chart limit, stored place labels, and preservation of unrelated or malformed browser data. `node tests/observatory-chart-transfer.mjs` rejected malformed, oversized, unsupported, and calculation-mismatched files. The mobile browser flow rejected a tampered file, reviewed a valid export, and opened it without adding a saved collection entry. A separate non-demo chart was exported, saved across a full page reload, and imported. The test simulated a dynamically resolved city ID; the import preview and saved collection retained its place label. It then searched the actual bundled GeoNames index for Timbuktu, selected the city through the Observatory form, cast a chart, and verified the exported city ID and place label. This checks an offline city absent from the Observatory's short built-in list. The browser test uses an isolated temporary download directory and removes its files.

## Next checkpoint

Validate with a physical device. Add redaction options and decide whether older snapshot-only exports need a separate read-only viewer. Expanded house controls, synastry and composite charts, progressions, returns, profections, astrocartography, minor bodies, fixed stars, harmonics, dignities, aspect/orb controls, and independent professional review remain open. Keep IO-036 unchecked.
