# IO-036 — Expert Astrology Expansion

Updated November 27, 2026. Status: in progress; milestone remains unchecked.

## Existing boundary

The active Observatory is the imported app in `observatory/`, served at `/observatory/` and embedded from the Soul Hub. Its chart engine supports Placidus with an Equal House fallback and discloses time and latitude limitations. The older `public/natal.js` chart is not the active Observatory route. Advanced methods need independent reference checks before professional-use claims.

## Chart export checkpoint

The active chart now offers **Download chart data**. A user click creates a local JSON file with a versioned schema, export time, and the currently displayed calculated chart. The file includes name, birth moment, place, planet positions, houses, aspects, and method notes. The filename uses only the UTC birth date, not the person's name. The page states that the download contains birth details and stays on the user's device. No upload or account write occurs.

The JSON is a transparent data snapshot, not a standardized chart interchange format. Import, multiple saved charts, redaction choices, and professional verification remain open. Demo charts can also be downloaded and retain their demo source context in the exported chart data.

## Verification

`npm run chart:build` compiled the active Observatory and updated `public/observatory/index.html`. `npm run build` and `git diff --check` passed. `node tests/observatory-export-browser.mjs` used headless Chrome to open a demonstration chart, download JSON at 1280 and 390 CSS pixels, and compare both files. It verified the versioned schema, demo flag, birth-detail fields, ephemeris label, 10 planets, 15 aspects, date-only filename, and no mobile horizontal overflow. The test uses an isolated temporary download directory and removes its files.

## Next checkpoint

Add chart collections and a safe import path, including duplicate handling, deletion, and privacy review. Expanded house controls, synastry and composite charts, progressions, returns, profections, astrocartography, minor bodies, fixed stars, harmonics, dignities, aspect/orb controls, and independent professional review remain open. Keep IO-036 unchecked.
