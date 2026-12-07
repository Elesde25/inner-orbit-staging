# IO-013 — Blueprint Synthesis

Status: Implemented locally. Focused checks and browser review pass. Owner acceptance remains open.

## Requirements delivered

- Joined actual calculated chart placements, supplied numerology values, saved theme reflections, and selected aspirations in one evidence-labeled Blueprint summary.
- Kept calculated values, sample chart fixtures, and curated symbolic interpretations visibly distinct. Missing inputs produce explicit notices instead of invented personal results.
- Preserved Show Me Why and Show Me How paths. The summary explains chart facts, number arithmetic, the selected thematic parallel, and where a user response or aspiration changes the reading.
- Refreshed the synthesis immediately when an aspiration changes. User reflections remain editable and never remove a path or define the user.
- Kept browser-only Blueprint state local; no account data or sharing was used for verification.

## Evidence

- `node tests/blueprint-synthesis.test.cjs` — calculated versus sample chart, matched and unmatched numerology, response, aspiration, and punctuation cases pass.
- `node tests/numerology-chart-context.test.cjs`, `node tests/numerology-reading.test.cjs`, `node tests/numerology-cycles.test.cjs`, and `node tests/natal.test.cjs` — passed.
- `node --check public/universe.js` and `git diff --check` — passed.
- Browser review on isolated local port `4202` confirmed a calculated Capricorn Sun in house 10 with supplied name numerology, plus the updated reflection and aspiration copy. A reload also confirmed the sample chart is labeled as illustrative. The test data used an isolated origin and did not touch the user’s regular browser origin.

## Owner review

Review the separation of calculated facts and symbolic connections, the combined reading, Show Me Why / How, and the effect of reflections and aspirations. Confirm acceptance or list corrections. No push or deployment occurred.
