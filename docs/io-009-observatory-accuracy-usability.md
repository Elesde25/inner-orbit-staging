# IO-009 — Observatory Accuracy & Usability

Status: Local calculation and usability review passed. IO-009 remains unchecked until owner acceptance and physical-device review.

## Calculation verification

The integrated React Observatory uses Astronomy Engine 2.1.19, geocentric tropical longitudes, Placidus cusps and an Equal-house fallback above 66.5° latitude. The classic chart uses the same ephemeris version with Whole Sign or Equal houses.

Using synthetic Denver birth details (1997-08-14, 06:24, 39.7392° N, 104.9903° W), both calculation paths matched the independent Swiss Ephemeris 2.10.03 Moshier fixture for ten planetary longitudes within 1 arcminute, and Ascendant/Midheaven within 0.1 arcminute. Sun–Saturn trine orb matched the fixture-derived value within 1 arcminute. The integrated chart resolved local time to 1997-08-14 12:24 UTC.

Modern New York DST gap/fold cases and the historical 1974-01-06 US DST start passed in the classic engine. The integrated Observatory reported the skipped historical 02:30 time and repeated 2024-11-03 01:30 time. It uses the browser’s IANA timezone data. Historical records can vary by database version and location coverage, so the interface discloses uncertainty for ambiguous times.

Whole Sign and Equal cusp assertions passed for all twelve cusps. The integrated Placidus wheel has twelve cusps, with its first cusp at the Ascendant and tenth cusp at the Midheaven. High latitudes use Equal houses and display a limitation notice.

## Usability review

- Desktop 1524×1466: chart wheel and reading appeared side by side.
- Mobile 390×844: “View Chart” opened an accessible full-screen dialog. The complete wheel, planet controls, house/aspect controls, reading preview and close control were available.
- Mobile 390×844: the 2D chart stage now uses an opaque background, preventing the 3D scene from showing through and reducing contrast. A 332×332 wheel fit within the viewport without horizontal overflow.
- Discover and Explore in Depth remained available. The sample birth chart reflected entered date, time and city; the remember-input option stayed off during review.
- The calculation details disclose engine, zodiac, house limits, unknown-time behavior and symbolic interpretation. No stale Placidus disclosure was found in the integrated Observatory.

## Checks

- `node tests/natal.test.cjs` — passed, including historical/modern timezone cases, both cusp systems, aspect geometry and Swiss Ephemeris fixture comparison.
- `node tests/chart-model.test.cjs` — passed.
- One-off comparison of `observatory/src/lib/astro.ts` against the same fixture — passed for ten planets, Ascendant and Midheaven; timezone and cusp-axis assertions passed.
- One-off integrated Observatory DST checks — passed for 1974 skipped time and 2024 repeated time.
- Mobile browser review — passed at 390×844; full-screen chart opened and rendered.
- `git diff --check` — passed.
- Latest rebuilt local routes `/library`, `/alchemy`, and `/observatory/` returned HTTP 200. Browser checks showed Library rooms and readings, and Alchemy stages and reflection controls.
- The former public Netlify Library URL redirects to Netlify team protection. Public access therefore remains blocked until deployment approval and routing; see `docs/APPROVALS_NEEDED.md`.

No production data was used. The synthetic chart was not saved. No production edits, push or deployment occurred.

## Remaining review

Owner: confirm the chart’s calculation disclosures, reading repetition, desktop comparison layout and mobile full-screen chart. Physical-device review remains open. Do not mark IO-009 complete until owner acceptance is recorded.

## December 6 civil-time verification

The integrated chart now tests the actual offsets around the entered civil date, including half-hour DST changes and historical offsets with seconds. A repeated time uses the earlier occurrence. A skipped time moves forward by the clock change. The chart header discloses both adjustments. Unknown birth time still uses local noon and marks angles and houses as unreliable. Invalid clock inputs such as `25:00` are rejected.

The new regression covers Lord Howe, New York, and historical Paris. All 13 Observatory suites passed, including the Chrome export and typeahead flow. The Swiss Ephemeris/Moshier ten-body fixture had a maximum longitude difference of 0.469 arcminute in the separate chart account and ephemeris suite. The same suite checked USNO seasonal crossings and NASA's April 2024 solar eclipse. This closes the scoped roadmap implementation. IO-009 and IO-036 still have their existing owner, physical-device, and specialist acceptance gates.

- [NSW Government: Lord Howe's half-hour daylight-saving changes](https://dcj.nsw.gov.au/about-us/daylight-saving.html)
- [Swiss Ephemeris documentation](https://www.astro.com/swisseph/swisseph.htm)
