# IO-028 — Competitor Comparison Feature Matrix

Date: November 26, 2026

## Delivery

Built `/comparison`, an Inner Orbit feature matrix with 25 categories across Inner Orbit, Co–Star, CHANI, TimePassages, Astro.com, and Numerology.com. The table distinguishes Full, Partial, Unavailable, and Not verified. “Not verified” means reviewed official sources did not confirm a claim; it does not imply the product lacks that feature.

The page includes a keyboard-scrollable matrix, sticky feature labels, responsive layout, a current-local-prototype label, current-scope limits, a U.S. price snapshot, official source links, and an Inner Orbit authorship/no-endorsement disclosure. It makes no product-quality or accuracy ranking. Planned Inner Orbit work does not count as released.

## Evidence basis

- Inner Orbit statuses checked against current native routes, `public/universe.js`, library catalog, and the seven-stage Alchemy route.
- Co–Star features and $9 advanced reading price: [official FAQ](https://www.costarastrology.com/faq/) and [advanced readings](https://www.costarastrology.com/advanced-readings). U.S. App Store checked for optional items: [listing](https://apps.apple.com/us/app/co-star-personalized-astrology/id1264782561?platform=ipad).
- CHANI features: [official app page](https://www.chani.com/app), [Android feature article](https://www.chani.com/blogs/your-chani-android-app-is-here), and [U.S. App Store listing](https://apps.apple.com/us/app/chani-your-astrology-guide/id1532791252).
- TimePassages features and saved profile/subscription behavior: [official software page](https://timepassages.astrograph.com/astrology-software) and [subscription help](https://support.astrograph.com/support/solutions/articles/66000519200-what-features-come-with-my-annual-subscription-). U.S. App Store checked for prices: [listing](https://apps.apple.com/us/app/timepassages-astrology/id488946918).
- Astro.com features and pricing: [free charts](https://www.astro.com/free/free_chart_j.htm?lang=e&nhor=432572), [free horoscopes](https://www.astro.com/horoscopesFree?lang=e&pa=nmo), and [ASTRODIENST+](https://www.astro.com/prod/pr_astroplus_e.htm).
- Numerology.com features: [official site](https://www.numerology.com/), [chart guide](https://www.numerology.com/articles/your-numerology-chart/), and [reading types](https://www.numerology.com/articles/numerology-readings/).
- Price snapshot reflects U.S. App Store listings or official vendor pages reviewed November 26, 2026. Prices vary by region, platform, and offer.

## Verification

- `npm run build` — passed; existing large-chunk and route-classification notices remain.
- `node --check public/library-integration.js` — passed.
- `git diff --check` — passed.
- Local browser rendered `/comparison`, all 25 rows, source links, price notes, and the global footer without duplicate footer markup.
- Local routes `/comparison`, `/alchemy`, `/library`, `/journal`, and `/` returned HTTP 200.
- Static preview footer routes `/comparison` to the native app on port 4199.

## Review still needed

IO-028 remains unchecked pending owner review of the fairness and public suitability of the feature claims and price snapshot. Recheck live prices and feature pages before publishing. No push or deployment occurred.
