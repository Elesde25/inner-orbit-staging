# IO-011 — Animated Transits Explorer

Status: Implemented locally. Calculation, interaction, and local embed checks passed. IO-011 stays unchecked until owner acceptance.

## Requirements delivered

- Fixed natal planets display in gold; ephemeris-driven moving planets display in violet on a two-layer wheel.
- All ten moving bodies use Astronomy Engine geocentric tropical positions. Daily motion determines direction and retrograde status.
- UTC date and time fields, a 365-day timeline, previous/next day, and date stepping update positions and contacts.
- Play/pause and selectable one-, seven-, or thirty-day steps work. Reduced-motion preference disables automatic playback.
- Configurable aspect tolerance checks conjunction, opposition, square, trine, sextile, and quincunx contacts.
- Selecting a moving planet updates its sign, exact degree, motion, natal contacts, orb, and reflective interpretation.
- Expert detail expands all ten positions, natal houses, and sorted transit contacts.
- Controls have labels and touch-sized targets. At 390×844, the panel had no horizontal page overflow; the expert table scrolls within its own region.
- The expert tab appears only in Explore in Depth. Calculation and interpretation limits are disclosed in the interface.

## Evidence

- `node --import tsx tests/transits-reference.test.mjs` — passed. All ten transit longitudes at 1997-08-14 12:24 UTC matched the independent Swiss Ephemeris 2.10.03 Moshier fixture within 1 arcminute. Transit aspects and orbs calculated from those reference longitudes also matched within 1 arcminute.
- `npx tsc --noEmit -p observatory/tsconfig.json` — passed.
- `npm run chart:build` — passed and generated the standalone Observatory.
- `npm run build` — passed. Existing large-client-chunk and route-classification warnings remain.
- `node tests/natal.test.cjs` — passed, including independent natal fixture checks.
- `node tests/natal-tools.test.cjs` — passed for the existing classic transit helper.
- `git diff --check` — passed.
- Local browser opened the compiled Observatory through `/observatory/`; the sample chart, Explore in Depth, and TRANSITS tabs rendered. Next Day advanced date, longitude, aspects, and orbs.
- Earlier local UI review verified playback, speed steps, date changes, selected-body details, and a 390×844 viewport without horizontal overflow.

## Owner review

Review the transit readings and controls, including the date range and default 3° orb. Confirm acceptance or request corrections. No real birth data was used. No push or deployment occurred.
