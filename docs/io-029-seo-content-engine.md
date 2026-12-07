# IO-029 — SEO and Content Marketing Engine

Date: November 26, 2026

## Content plan

Research produced topic hypotheses, not search-volume claims. Search results and official education pages repeatedly address practical questions such as “birth chart without a birth time,” “Sun, Moon, and rising signs,” “natal chart versus transits,” and “how to read a birth chart.” The existing sourced `/comparison` page is paired with a neutral guide to comparing astrology apps. Confirm demand later with Search Console queries; no keyword-volume tool or paid service was used.

The local Journal now contains seven individually addressable editorial drafts:

- Learning: birth-chart reading, birth charts without a birth time, Sun/Moon/rising signs, and natal charts versus transits.
- Comparisons: astrology-app evaluation and wu-wei with Stoicism.
- Product notes: source, companion, and personal reflection layers.

These drafts answer distinct reader tasks, disclose uncertainty, and link to relevant Observatory, Library, Alchemy, and comparison features. They use original prose and short accessible diagrams. No location-specific, sign-by-sign, or lightly rewritten page batches were created.

## Source and claim controls

- Astrology-method claims link to CHANI and Astrodienst source pages. The comparative philosophy draft retains its primary translations and scholarly sources. Competitor evaluation links to each product’s official source and to the evidence-linked `/comparison` matrix.
- Interpretive material is labeled as tradition-specific symbolism. It does not promise prediction, diagnosis, or life outcomes.
- The comparison guide is an evaluation method, not an endorsement or ranking. Current prices and app-store terms stay on the dated comparison page.
- Every article must pass factual link checks, a qualified subject review where needed, a human editorial review, privacy and accessibility review, byline confirmation, and release approval before publication.

## Publication and crawl gates

All seven articles remain `draft`. Journal pages are `noindex` until each record has `status: 'published'`, a publication date, a human author record, and a current review date. The article schema appears only under those same conditions. The sitemap includes only eligible published articles; it currently lists the homepage and no Journal draft URLs. This prevents draft dates and unverified bylines from appearing as publication evidence.

Time-sensitive records can set `reviewIntervalDays`; an expired review date removes the article from the sitemap and restores `noindex` until reviewed. Add `modifiedAt` only after a material content update. Do not change dates for cosmetic edits.

## Search topic and performance loop

1. Start with a specific reader question connected to an actual Inner Orbit feature or editorial source.
2. Check Search Console query and page reports after domain verification. Record impressions, clicks, click-through rate, average position, country, and indexed status monthly or after a major update. Do not invent a baseline when there is no data.
3. Improve a page only when query intent, source evidence, and reader value support the change. Record the question, change, reviewer, and date.
4. Recheck prices, product functions, and other time-sensitive statements before release and at the declared review interval. Remove claims that cannot be verified.
5. Keep drafts focused. Do not create near-duplicate pages to target small keyword variations.

### Search performance log template

| Review date | Search Console period | Verified property | Search clicks | Impressions | CTR | Average position | Indexed Journal pages | Top query/page observations | Change and reason |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Not available | Not available | Public domain not configured | — | — | — | — | 0 draft articles | Search Console verification and public release are pending. | None |

Cloudflare Web Analytics remains an optional free privacy-oriented product already wired behind an environment token. Search Console is free. Both require the owner-controlled public site and account configuration. No paid SEO platform is required.

## Search guidance checked

- Google recommends useful, unique, current, people-first content and natural query language. It does not set a target article word count: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [helpful-content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).
- Google says internal links help discovery; a sitemap helps discovery but does not guarantee crawling or indexing: [link guidance](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [sitemap overview](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview).
- Search Console measures clicks, impressions, click-through rate, and average position by query, page, and country. Google suggests checking about monthly or after site changes, not daily: [Search Console guide](https://developers.google.com/search/docs/monitor-debug/search-console-start).
- Article structured data can help Google understand eligible pages; it does not guarantee a rich result. The implementation requires an actual author and accurate dates: [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article).

## Verification

- `npm run build` — passed. Existing large-client-chunk and route-classification notices remain.
- `npm run test:journal-content` — passed seven unique drafts, categories, source URLs, diagrams, internal links, and fail-closed publication gates.
- `npm run test:journal` — passed registration, secure session, journal persistence, logout revocation, account isolation, deletion, cross-origin, and input checks. Updated the logout test fixture to send the account ID required by the current endpoint.
- Playwright verified seven Journal cards, representative article routes, four diagrams, draft `noindex`, no draft Article schema, no draft sitemap entries, and no 390-pixel horizontal overflow. `/comparison`, `/alchemy`, `/library`, `/journal`, `/sitemap.xml`, and `/robots.txt` returned HTTP 200.
- Desktop and mobile browser screenshots are stored in `verification/io-029-content-2026-11-26/`. Journal footer and utility controls now stay outside long article reading flow.
- `git diff --check`, `git diff --cached --check`, and JavaScript syntax checks for the static preview scripts passed.
- Public domain, Search Console property, Analytics token, human bylines, qualified review, and owner release decision remain open. No push or deployment occurred.

## Review state

IO-029 remains unchecked. The local content and review engine are ready for editorial review. The acceptance criterion requiring measurable relevant visitor acquisition cannot be demonstrated until the owner configures and approves a public host and Search Console property. See [the approval list](APPROVALS_NEEDED.md).
