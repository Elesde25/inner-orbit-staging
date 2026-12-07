# Inner Orbit

Cinematic, responsive astrology, numerology and personal-growth frontend prototype.

## Source repository

Private handoff: [review branch](https://github.com/Elesde25/inner-orbit-integrated-source/tree/codex/library-integration-qa), branch `codex/library-integration-qa`. Scheduled development can leave newer commits local until approved for upload. Branch `main` holds the earlier integration baseline. The existing public `inner-orbit-site` repository is unchanged.

## Run

The current application is a Vinext/Cloudflare Worker with native `/library`, `/alchemy`, and `/tarot` routes and account-owned D1 APIs. The preserved main experience in `public/` uses hash routes. Serving only static files does not provide the Library account or journal APIs.

The Tarot Chamber opens from Discover, the Soul Hub, Explore, the destination directory, and the shared footer. It includes six decks, six spreads, the card atlas, and a guide. The official Inner Orbit Tarot is the default and uses the wordless zodiac back. Deck preferences, saved readings, and reflections are browser-local. The default sharing caption and link contain no reading data. The standalone Tarot preview and the integrated site use different browser origins and have separate saved readings.

For the complete site in an external browser, run `npm run build` and `npm start -- --port 4199`, then open `http://127.0.0.1:4199`. Opening `public/index.html` with `file://` cannot serve the Library, Journal, Alchemy or account-backed routes.

To run the legacy static preview, start the native app with `npm start -- --port 4199` in one terminal. Start `python3 -m http.server 4198 --bind 127.0.0.1 --directory public` in a second terminal. Keep both processes running: the static homepage sends Library links to port `4199` and embeds Alchemy from that app. Opening `public/index.html` with `file://` also sends Library links to port `4199`. Other hosts use same-origin routes.

Latest routing check, November 26, 2026: static port `4198` now routes `#alchemy` and `#realm-alchemy` to the current seven-stage Alchemy page on port `4199`, including when the homepage starts from `file://`. Browser verification confirmed `/#alchemy` redirects to `/alchemy`. Library and Alchemy direct paths still require the full app on port `4199`; changes remain local with no push or deployment.

External routing check, November 25, 2026: both native pages and their new ambient audio render locally on port `4199` after restarting the Worker following a build. GitHub Pages root, `/library`, and `/alchemy` return 404; the former Netlify preview returns 401 for root and both routes. A shared hosted experience needs an approved Worker deployment and public route configuration. No deployment occurred; see [`docs/APPROVALS_NEEDED.md`](docs/APPROVALS_NEEDED.md).

If Library or Alchemy appears unstyled or stays on its loading screen, restart the Worker after rebuilding. A stale Worker can serve current HTML while returning 404 for its CSS and JavaScript assets. Restarting preserves local D1 data.

```bash
npm ci
npm run dev
npm run build
npm start
```

Use a local D1 database with the migrations in `drizzle/` for development. Do not apply these to production without a reviewed migration plan. See `docs/library-integration-2026-11-23.md` for the verified local environment and its limits.

## Development checklist

Use [`DEVELOPMENT_CHECKLIST.md`](DEVELOPMENT_CHECKLIST.md) for the current IO-001–IO-037 status snapshot. It marks only verified complete work; the full original requirements remain in [`docs/Inner-Orbit-Master-Development-Tracker.pdf`](docs/Inner-Orbit-Master-Development-Tracker.pdf).

Owner reviews and approvals are listed in [`docs/APPROVALS_NEEDED.md`](docs/APPROVALS_NEEDED.md). Pending approvals do not stop work on other IO items.

IO-005 spatial navigation requirements are implemented locally. The PDF acceptance journey passed in a fresh local browser: select the Observatory, travel, arrive, preview, enter, and return to the Soul Hub. Desktop keyboard controls, return from 115% zoom to 100%, tablet and mobile layouts, and mobile touch emulation also passed. Explicit user acceptance remains open; see [`docs/io-005-spatial-navigation.md`](docs/io-005-spatial-navigation.md).

IO-002 keeps the selected celestial form consistent across the Soul Hub, Journey, Blueprint and Starforge without resetting local progress or replacing the brand illustration. Public profile controls use generic labels and retain existing stored values. Local browser, synthetic account-settings, and API checks pass. Tier-benefit approval, physical-device review and owner acceptance remain open; see [`docs/io-002-persistent-celestial-avatar.md`](docs/io-002-persistent-celestial-avatar.md).

IO-003 has shared audio controls on Library and Alchemy, continuous local playback between them, and original route-specific environmental layers that crossfade. Owner review and commercial-use terms remain open; see [`docs/io-003-unified-celestial-audio-engine.md`](docs/io-003-unified-celestial-audio-engine.md).

IO-004 now includes an original 48-second main loop, separate Library and Alchemy loops, and original selection, glimmer, focus, travel, arrival, milestone, chart-focus, and Starforge effects. Rebuild scripts, measured formats, and provenance are documented in [`public/assets/audio/SOUND-KIT.md`](public/assets/audio/SOUND-KIT.md). Human listening and rights review remain open; see [`docs/io-004-original-celestial-sound-asset-kit.md`](docs/io-004-original-celestial-sound-asset-kit.md).

IO-006 has eight distinct destination scenes and realm-specific geometric motifs. Local browser review confirmed every route renders its matching artwork and motif. Each travel and arrival effect includes a generated realm-specific tone signature, and source review confirmed mute and saved-volume wiring. Blind recognition, physical-device listening, and explicit acceptance remain open; see [`docs/io-006-distinct-realms.md`](docs/io-006-distinct-realms.md).

IO-007 arrival previews passed a local browser audit across all eight destinations. Each has a unique title and poetic copy, a plain-language explanation, three activity previews, Enter and Return controls, and a skippable arrival path. Owner review remains open; see [`docs/io-007-arrival-thresholds.md`](docs/io-007-arrival-thresholds.md).

IO-009 chart calculations matched the independent Swiss Ephemeris fixture in both Observatory engines. Historical timezone behavior, house cusps, aspect geometry, desktop chart/readings and mobile full-screen access passed local checks. Owner acceptance and physical-device review remain open; see [`docs/io-009-observatory-accuracy-usability.md`](docs/io-009-observatory-accuracy-usability.md).

IO-010 adds a selected-planet violet spiral focus backdrop and synchronized original whoosh/chime cue. Desktop selection, aspect exploration and 2D parity passed locally. Mobile 2D wheel fit passes at 390×844 without horizontal overflow. Saver mode, forced WebGL fallback, parent-host cue playback, keyboard planet selection and Chrome accessibility-tree checks passed locally; physical low-GPU, Orca speech and audio-listening checks remain open. See [`docs/io-010-living-three-dimensional-chart.md`](docs/io-010-living-three-dimensional-chart.md).

IO-011 adds a two-layer transit wheel, UTC timeline and playback, configurable aspect tolerance, reflective readings, and expert position/contact detail. The ten planetary positions and fixture-derived aspect orbs match Swiss Ephemeris within 1 arcminute at the checked reference instant. Local `/observatory/` embed and date-step checks pass; owner acceptance and wider date-range review remain open. See [`docs/io-011-animated-transits-explorer.md`](docs/io-011-animated-transits-explorer.md).

IO-012 calculates seven core numerology values from user inputs, explains the arithmetic and conventions, and offers symbolic interpretations with optional actual-chart comparisons. Focused calculation, persistence, and chart-context checks pass; owner acceptance remains open. See [`docs/io-012-numerology-chamber.md`](docs/io-012-numerology-chamber.md).

IO-013 brings calculated chart placements, supplied numerology, saved reflections, and chosen aspirations together in an evidence-labeled Blueprint synthesis. It keeps sample fixtures and symbolic interpretations distinct, preserves Show Me Why / How, and refreshes when aspirations change. Focused checks and isolated local browser review pass; owner acceptance remains open. See [`docs/io-013-blueprint-synthesis.md`](docs/io-013-blueprint-synthesis.md).

IO-014 provides seven distinct, selectable growth constellations with five real-world activities each. Reported completions illuminate stars and reflect into the Soul Hub alongside the selected avatar. All seven path details and an isolated completion-to-Hub flow passed local browser review; focused geometry checks pass. Owner acceptance remains open. See [`docs/io-014-your-journey-visual-rebuild.md`](docs/io-014-your-journey-visual-rebuild.md).

IO-015 adds shared mathematically constructed golden-spiral and Vesica Piscis motifs across Journey, Connections, Starforge and the audio-reactive threshold. The Library already contains interactive Platonic-solid and Fibonacci-growth demonstrations; seven distinct constellation geometries remain in Journey. Focused formula and integration checks pass; owner visual review remains open. See [`docs/io-015-sacred-geometry-system.md`](docs/io-015-sacred-geometry-system.md).

IO-016 now has distinct Avatar Forge and Galaxy Forge studios, live previews, three designed cosmetic tiers, local persistence, and shared avatar identity across the Soul Hub, Journey, and Blueprint. Browser and configuration checks pass. Appearance approval, tier-rule approval, account sync, and physical-device review remain open; see [`docs/io-016-starforge-complete-overhaul.md`](docs/io-016-starforge-complete-overhaul.md).

IO-017 adds The Sanctum as an interactive, source-linked introduction to diverse spiritual and philosophical traditions. Three distinct wings, keyboard tabs, optional source observation, browser-local saved reflection, care guidance, and direct Library/Alchemy links are implemented. Build and browser checks pass; cultural framing and scope need owner review. See [`docs/io-017-the-sanctum.md`](docs/io-017-the-sanctum.md).

IO-018 adds an interactive Seven Centers destination using the existing Soul Hub avatar and cosmetic choice. Seven keyboard-selectable markers, source-grounded historical context, optional reflection and quiet pause, explicit non-diagnostic limits, and responsive navigation are in place. Build and browser checks pass; owner review of the modern map and wording remains open. See [`docs/io-018-seven-centers.md`](docs/io-018-seven-centers.md).

IO-025 has a gated publishing workflow, contributor register, manuscript-witness map, and first-pass source ledger for all ten Gnostic companion sections. Scholarly source links now appear in chapter readers and guides. Discovery and resurrection summaries distinguish debated evidence and text-specific claims. Qualified review, authorship records, rights, territory, and release approval remain open. See [`docs/io-025-original-publishing.md`](docs/io-025-original-publishing.md), [`docs/io-025-gnostic-witness-audit.md`](docs/io-025-gnostic-witness-audit.md), and [`docs/io-025-gnostic-claim-ledger.md`](docs/io-025-gnostic-claim-ledger.md).

IO-008 desktop, mobile, and ultrawide browser review confirms the Soul Seat avatar appears between destination rows, controls avoid the Library card and mobile story panel, and panels, destination art, and cosmic pathway remain clear. Widths 320, 360, and 390 have no horizontal overflow. Owner acceptance remains open; see [`docs/io-008-soul-hub-visual-corrections.md`](docs/io-008-soul-hub-visual-corrections.md) and screenshots in `verification/io-008-visual-2026-11-25/`.

## Destinations

Cinematic arrival, Home Galaxy / Celestial Soul Hub, three-step birth onboarding, Personal Blueprint, Resonance Engine, Show Me Why / How, Your Journey, Expert View, Connected Universes, Spirit Guides, Stardust Rewards and Our Supporters.

## Scope

The original main experience retains demonstration content. The uploaded Observatory, account Soul Journal, Inner Alchemy and native Celestial Library extend that original prototype; their actual storage and calculation boundaries are documented below. Library and journal accounts use server-side APIs and D1. Guest Library records stay in browser-local storage. No claim of complete platform-wide account synchronization, real payments, live social networking or production readiness is made.

## Design and accessibility

Purple, lavender and champagne gold; editorial Cormorant Garamond and DM Sans typography; custom cinematic artwork. The original main experience uses self-hosted fonts and assets. The Library additionally requests Google Fonts and uses fallback fonts when unavailable. Responsive layouts for narrow phones, tablet, desktop and ultrawide. Semantic controls, keyboard-accessible tabs, focus management on routing, visible focus, labeled forms, native dialog, progress element, status messaging, progressive-enhancement View Transitions, and reduced-motion support. Ambient starlight, a slow central orbit and gentle camera depth can be paused. Operating-system reduced-motion preferences disable spatial arrival and ambient animation.

## Home Galaxy foundation

The entry asks only for a visit-local display name; it is not authentication. A bounded, skippable 3.3-second inward transition connects the figure’s heart light to the visitor’s galaxy. Replay is available in the hub. The same first-party celestial avatar anchors entry, hub, and visitor preview. Six spatial objects open destination previews before entering the deeper prototype. Galaxy/list views, zoom/recenter, a private reflection prompt, and progress-linked Stardust are functional. Visitor preview hides the reflection prompt and local progress; it is a frontend demonstration, not a sharing mechanism.

`public/world.js` owns the world presentation and interactions. `public/world.css` owns the environment, motion, and responsive composition. The existing deeper features remain in `app.js` and `styles.css`.

## Historical main-experience validation

The following checks were reported for an earlier main-experience pass; they were not all rerun during Library integration. Current verification is recorded in the dated report below.

Syntax checks for both scripts. Browser checks at 320, 390, 768, 1365, and 2160 CSS pixel viewports, including destination previews, list mode, visitor mode, motion pause, named immediate entry, focus routing, and links back to Home Galaxy. Phone and ultrawide checks show no horizontal document overflow. All assets are local; the two environment WebP images total approximately 440 KB.

## Extension points

`public/app.js` separates view functions, route definitions, state, sample placements, growth paths, chart data and interaction bindings. `public/styles.css` contains visual tokens and responsive layouts. Add future routes to `destinations` and `views`. Add real calculation or service integrations only after replacing the sample-data contract and preserving privacy-first defaults.

## Generated asset

`public/assets/celestial.webp` was made using the built-in image generation tool with the two supplied design references, then optimized as WebP. Prompt: a premium cinematic self-discovery website background, no text or UI, luminous human figure woven from lavender stardust and gold constellations on the right, a gold heart light and fine orbital rings, deep purple cosmos and mountain horizon, dark negative space on the left, sophisticated game key art and volumetric lighting. Fonts are Cormorant Garamond and DM Sans, originally distributed through Google Fonts.

### Home Galaxy environment

`public/assets/home-galaxy.webp` was created with the built-in image generation tool and optimized as WebP. Final prompt: a spacious violet and champagne-gold spiral galaxy seen at a gentle oblique angle, intimate central gold star, flowing stardust rivers forming a personal celestial sanctuary, ink-plum space, amethyst nebula clouds, pinprick stars and subtle dimensional depth; premium cinematic game art; darker upper-left and lower corners for real interface controls; no people, architecture, lettering, UI, or foreground planets.

## Uploaded Observatory and account Soul Journal

The original static experience is preserved under `public/`. `#observatory` and `#expert` embed the uploaded React/Three.js chart; `#soul-journal` opens the shared journal. Prior chart tools remain under `#observatory-classic`. Actual chart inputs are browser-local, while explicitly saved journal questions, answers and context use account-owned D1 records.

Chart source: `observatory/`. Install its locked dependencies with `npm ci --prefix observatory`, then `npm run chart:build`. This updates the committed standalone chart under `public/observatory/`. Run the standard Sites build for the Worker and all static assets. Both sources must be committed together.

D1 schema/migrations: `db/schema.ts`, `drizzle/`. Account endpoints: `app/api/orbit/[...path]/route.ts`. Passwords use unique salts and PBKDF2-SHA256; sessions use random, server-hashed tokens in HttpOnly/SameSite cookies. Authentication attempts are throttled. Journal reads/deletes are scoped to the authenticated account. No passwords or session tokens are stored in localStorage.

`npm run test:journal` tests the actual API handler against SQLite through a D1-compatible adapter. It covers registration, login, saving, sign-out revocation, returning sessions, account separation, deletion authorization, validation and cross-origin rejection. Test accounts are ephemeral and never added to production. The uploaded calculation engine is unchanged.

Limitations: email verification and password recovery are not implemented; the UI discloses this. Journal accounts do not synchronize all existing browser-local universe progress or chart inputs. WebGL is optional: automatic interactive 2D fallback preserves chart and reading access. Hardware-backed 3D and physical iPad Safari require device QA.

## Spirit Guide Marketplace preview

The static `#guides` destination now shows a clearly labeled prelaunch practitioner-marketplace preview. It keeps the prewritten private reflection demo separate and collects no provider or customer data. No practitioner profiles, bookings, payments, reviews, or applications are live. See [`docs/io-034-spirit-guide-marketplace.md`](docs/io-034-spirit-guide-marketplace.md) and [`docs/APPROVALS_NEEDED.md`](docs/APPROVALS_NEEDED.md).

## Inner Alchemy integration

The supplied seven-stage section lives in `components/alchemy/` and `app/alchemy/`. The `#alchemy` and `#realm-alchemy` entries redirect to the native `/alchemy` route instead of opening the older four-stage preview. `/api/journey` uses the existing D1 binding with the appended `0001_young_siren.sql` migration. Anonymous journeys are scoped to a private HttpOnly browser cookie; knowing a journey UUID does not grant access. These saves are browser-linked and distinct from Soul Journal accounts. Signed-in users can separately opt in to copy the local journey record into account sync; the account-sync bridge signals restored keys so the mounted journey can hydrate. The original local key is retained, and prior site progress is untouched.

The newest owner archive updates Alchemy stage navigation and the cosmic star field. Its click-led stage navigation uses the archive's matching layout rules within the integrated stylesheet. See [`docs/alchemy-current-version-restoration.md`](docs/alchemy-current-version-restoration.md) for archive hash, retained safeguards, and verification status.

Verification: intake and personalization, Calcination hold/release, save and refresh persistence, mobile layout, return navigation, chart panel clearance. `node tests/alchemy-api.mjs` covers server restore/erase, owner isolation, stale writes and validation. Chart changes are restricted to label-motion stabilization, transparent label textures, and measured panel clearance; calculation and interpretation code is unchanged. WebGL fallback is inspectable here; GPU animation and physical Safari still need device verification.

November 24, 2026: account opt-in sync restored a synthetic Alchemy journey, active stage, and reflection in a separate Chrome storage context on a fresh local Worker/D1 preview. A restore event connects account storage hydration to the mounted journey hook. The test account and journey were deleted; local D1 counts confirmed zero accounts, account snapshots, and Alchemy journeys. This is simulated context verification only; physical devices, account email verification/recovery, production migration/provider configuration and security review remain open. See `docs/library-account-safety-2026-11-23.md` for evidence.


## Native Celestial Library — navigation verification, November 23, 2026

Existing source at `22a823639fecfe3a95612963afec407d7c71379b` already integrated the recovered Library as React components at `/library`. Homepage and Soul Hub entry links are native; no Library iframe is used. `components/celestial-library/LibraryHost.tsx` connects the Library adapter to the shared account service and local recovery cache. `/api/library` uses revision-checked account-owned snapshots. Soul Journal remains separate, with explicit note-to-reflection copying.

This pass fixes Library URL/history state: notebook open/close, note-specific journal backlinks, validated chapter/passage links, UTF-16 passage offsets, reader remounts on explicit anchor jumps, and cancellation of pending room transitions during Back/Forward. Artwork, content and storage formats are unchanged.

```bash
node tests/library-navigation.mjs
node tests/library-model.mjs
node tests/library-api.mjs
```

See `docs/library-integration-2026-11-23.md` for test evidence, local preview commands and remaining gates. This pass was not pushed or deployed.


## Library account-switch safety — first scheduled cycle, November 23, 2026

Fixed a reproducible stale-request bug in `LibraryHost`: a late account A load could replace account B's state and persist it under B's local cache key. Loads, background checks, error reporting and write locks now respect the current account generation. Mounted readers keep their original adapter; an invalidated adapter rejects access rather than saving old data through another account's adapter. Failed saves retain dirty local recovery and can be retried.

Run the complete bounded suite with `npm run test:library`. It includes the real host and store hooks under controlled, deferred network responses, with a stub reading surface. The new regression reproduced the old-account overwrite before the fix. `react-test-renderer` is a development-only dependency pinned to the installed React version; it emits its upstream deprecation notice. No runtime test code or mock API is shipped.

Details and limitations: `docs/library-account-safety-2026-11-23.md`. This local cycle does not establish live cross-device, physical-browser or complete account-system security acceptance.

## Library logout and storage failure — November 23, 2026

Sign-out now waits for any active account save and stops while edits remain unsynced. A browser storage quota failure no longer prevents account sync; the status explains when the browser recovery copy could not be saved. Guest changes remain available for export during the current session.

`npm run test:library` covers deferred-save sign-out and simulated storage quota failure, plus prior account race, failed-save retry, API, model and navigation cases. See `docs/library-account-safety-2026-11-23.md`. Changes remain local and unpublished.

## Library stale logout guard — November 23, 2026

Logout now requires the expected account ID and validates it against the current session cookie before deleting that session. Stale account requests return an error without clearing or revoking the replacement session. API and host regressions cover mismatched identities and valid logout. See `docs/library-account-safety-2026-11-23.md`.

## Library offline startup — November 23, 2026

If the session cannot be checked, the Library leaves account recovery untouched and tells the user to reconnect and retry. A host regression verifies no account snapshot request runs until the owner is confirmed, and retry restores the preserved local edit. Live browser and multi-device behavior remain unverified.

## Library two-tab reconnect check — November 23, 2026

Host regression simulates a second tab committing while the current tab has a local edit. Refocus triggers conflict merge and saves the combined snapshot at the next revision. This is controlled host coverage; live two-tab browser acceptance remains open.

## Local browser account-sync acceptance — November 23, 2026

Two in-app tabs on the local Worker preview shared a disposable test account. A Ledger note saved in one tab appeared in the other after account refresh. Sign-out in one tab returned the other to Guest preview after reload. Temporary account and D1 records were removed; guest data was preserved. Live cross-device acceptance remains open.

## Local account deletion API — November 24, 2026

Added `POST /api/orbit/delete-account` with password re-entry, typed confirmation, rate limiting and transactional removal of account-owned sessions, Journal entries, Library snapshot and account row. The response lists only account-owned data; cookie-owned Alchemy journeys remain outside deletion scope. The Library account menu offers JSON export and an explicit deletion form. Isolated tests cover wrong password, rollback, session invalidation, other-account isolation and preservation of separately owned Alchemy data. See `docs/library-account-safety-2026-11-23.md`. Local only; no push or deployment.

Local browser QA on an isolated D1 confirmed deletion stays disabled until account export, password re-entry and typed `DELETE`. Final deletion was not submitted. Synthetic test account and temporary database were removed after verification.

Deletion copy now explains D1 recovery-history and Worker Logs retention limits. Production plan and dashboard settings remain unverified. See the retention audit and restore checklist gap in `docs/library-account-safety-2026-11-23.md`.

## IO-031 account data sync — November 23, 2026

Added account-owned profile/privacy settings and opt-in sync for local progress, chart inputs, appearance/audio settings and Alchemy records. The account export includes this snapshot, and account deletion removes it. `npm run test:library` and `npm run build` pass. At that checkpoint, conflict UX and live cross-device acceptance remained unfinished. See the later conflict-safety section and `docs/library-account-safety-2026-11-23.md`. Local only; not pushed or deployed.

## IO-031 sync conflict safety — November 24, 2026

Concurrent device edits now merge by record. Same-record conflicts preserve both copies for download; remote privacy opt-out takes priority. Tests cover merge, isolation and opt-out. Live two-device acceptance, email verification/recovery, and production migration remain open. See `docs/library-account-safety-2026-11-23.md`.

Saved profile names now appear in the Soul Hub, and saved avatar choices update the shared identity surfaces. The local browser avatar stays separate unless the user saves an account avatar. Live multi-device acceptance remains open.

Latest acceptance checkpoint: isolated preview on port `4190` was stopped because the browser could not load its page. No test account or user data was created. Resume IO-031 live sync acceptance in a working isolated browser.

## Local IO-031 account acceptance — November 24, 2026

An isolated Worker preview used a fresh temporary D1 database at `http://localhost:4191/library`. A synthetic `.invalid` account registered successfully; the profile name saved, and Journey progress/reflections sync was enabled. Worker logs confirmed account-data `GET` and `PUT` requests returned 200. The Library UI reported the account save. No existing browser profile, production database, push or deployment was used. The preview process was stopped after acceptance.

Signed into the same temporary account from a separate in-app browser context. Profile name and enabled Journey progress/reflections setting restored from account storage. The linked Soul Hub still opened in visitor-preview state and did not show the saved profile name in its visible heading. Treat profile display in the Hub as unverified. This check does not establish separate-device or production acceptance. IO-031 remains Needs verification until account/profile surfaces, cross-device sync and production security gates pass.

Fixed the Soul Hub greeting to treat a saved account profile as personal context. Cross-tab profile updates now refresh the cached identity used by the Hub. Rebuilt and reopened the isolated preview; after account sign-in, the Hub displayed “Welcome home, IO31 Local QA.” The profile and progress/reflections preference also restored in a separate in-app browser context. This verifies local cross-context retrieval, not physical-device or production acceptance. IO-031 remains Needs verification.

Extended local acceptance across two separate browser contexts against the isolated temporary D1. A synthetic progress milestone and explicitly marked test-only reflection restored in the second context; the Soul Hub showed one completed activity. Library reading progress restored as “Continue: Tao Te Ching” and “Resume · Chapter 1.” The Androgynous profile avatar and enabled Avatar/audio sync category also restored. Updated privacy copy to explain browser-local defaults and opt-in account sync. These are simulated browser contexts, not physical-device or production acceptance. IO-031 remains Needs verification.

Initial birth-chart acceptance failed because the typed Denver result was not committed from the suggestions; the date was not the blocker. Selecting Colorado Springs and pressing Enter enabled chart casting.

Fixed birth-chart account sync across the Observatory iframe boundary. The chart now posts validated birth inputs to its same-origin parent; the parent stores them through the account-sync hook, which uploads them only when the birth-chart category is enabled.

Local acceptance passed with a synthetic `.invalid` account in a temporary Worker/D1. After enabling birth-chart sync in the first context, a separate Chrome context restored the 2000-01-01, 12:00 Colorado Springs chart and rendered its computed blueprint. Both sessions signed out, “Forget birth inputs” cleared local chart data, and the temporary D1 was removed. `npm run chart:build`, `npm run test:library`, `npm run build`, JavaScript syntax checks and `git diff --check` passed. This is simulated cross-context coverage, not physical-device or production acceptance. Email verification/recovery, production migration, provider configuration and security sign-off remain open. No push or deployment.


## IO-032 public celestial profile — November 24, 2026

Added private-by-default, opt-in public profile sharing. Users can select display name and/or celestial avatar; public links use random unguessable paths and reveal no account ID, email, birth inputs or charts. Profiles support immediate unpublishing, `noindex,nofollow`, and account export/deletion. Tests cover private defaults, owner isolation, selected fields, avatar-only mode, link revocation and deletion. `npm run test:library` and `npm run build` passed; isolated local browser preview verified publish and revocation. See `docs/library-integration-2026-11-23.md`.

IO-032 remains in progress. Connections, discovery, moderation/blocking, relationship astrology and shared chart views remain unimplemented. Do not treat share links as a moderated social network. Local only; not pushed or deployed.

## IO-032 moderation groundwork — November 24, 2026

Added private profile-report intake API foundation with signed-in reporter check, published-target validation, fixed reason categories, five-report daily limit and reporter anonymization on account deletion. API tests cover authentication, self-report rejection, invalid reasons, rate limiting and report retention after target-account deletion. This is not a finished moderation feature: there is no report form, review queue, decision workflow or account blocking yet. Keep profile sharing local until moderation and blocking acceptance is complete. See `docs/library-integration-2026-11-23.md`.

## IO-032 moderation and blocking — November 25, 2026

Added a fixed-reason report form, account blocking with unblock controls, a moderator-only report/appeal desk, profile unpublishing and owner appeals. Removal stays active until approved appeal restoration; restored profiles expose only owner-selected fields. `npm run test:library`, `npm run build` and `git diff --check` passed. `/moderation` stays locked until the owner configures designated account IDs in `IO_MODERATOR_ACCOUNT_IDS`. See `docs/io-032-moderation-blocking.md`. Local only; no push or deployment.

## IO-032 consent-based connections — November 25, 2026

Added account-authenticated connection requests with recipient accept/decline, requester cancellation, mutual revocation, a daily request limit, duplicate-pair protection, and automatic revocation on block. Connection lists expose only the other person's currently selected public profile fields. `npm run test:library`, `npm run build`, `git diff --check` and `git diff --cached --check` passed. Discovery, relationship astrology, verified synastry/composites, shared charts and milestones remain open. See `docs/io-032-connections.md`. Local only; no push or deployment.

## IO-032 opt-in discovery — November 25, 2026

Added private-by-default profile discovery. Owners opt in only after publishing a profile with selected public fields. Signed-in browsing and name search exclude the viewer, blocked pairs, and connected or pending pairs; results expose selected names and avatars only. Rate limits and query bounds have API coverage. `npm run test:library` and `npm run build` passed. Restarted the isolated local preview after build so `/library` and `/alchemy` client bundles resolve; both pages and a Library room render. Relationship astrology, verified synastry/composites, shared charts and milestones remain open. Moderator account IDs still need owner approval. See `docs/io-032-connections.md` and `docs/APPROVALS_NEEDED.md`. Local only; no push or deployment.

## IO-032 mutual chart-comparison consent — November 25, 2026

Added separate, default-off chart-comparison consent for each side of an accepted connection. Either person can withdraw consent; pending, unrelated, blocked and revoked connections cannot change it. Connection lists show both consent states. This control does not share birth inputs or chart placements; relationship calculation remains the next checkpoint. Migration `0011_wet_greymalkin.sql` and API tests cover the flow. `npm run test:library` and `npm run build` passed with existing build notices. IO-032 remains unchecked. Moderator IDs still need owner approval. See `docs/io-032-connections.md`. Local only; no push or deployment.

## IO-032 relationship calculation core — November 25, 2026

Added privacy-minimal synastry and composite calculations over validated planetary longitudes only. Synastry reuses existing major-aspect math; composite positions use shortest-arc midpoints with an explicit deterministic exact-antipode rule. Synthetic fixtures cover angle wraparound, orb limits and midpoint cases. `npm run test:library` includes these tests. The calculation model is not connected to saved account charts; no charts are shared. Mutual-consent delivery, independent methodology review, shared visualization and milestones remain open. IO-032 stays unchecked. Local only; no push or deployment.

## IO-032 consent-gated placement exchange — November 25, 2026

Added storage and authenticated API for exchanging only ten planetary longitudes per person after an accepted connection and current mutual consent. The API rejects birth inputs and additional fields; withdrawal, disconnection and blocking delete stored placements. `npm run test:library` covers these gates. The exchange API is not connected to chart UI; no real user chart data was submitted or exchanged. Shared visualization, independent methodology review and milestones remain open. IO-032 stays unchecked. Local only; no push or deployment. See `docs/io-032-connections.md`.

## IO-032 explicit Observatory chart sharing — November 25, 2026

Added an Observatory control that lists only accepted connections with mutual chart consent. A non-demo chart shares only ten planetary longitudes, and only after the owner presses “Share this chart.” No birth inputs, name, houses or angles are sent. `npm run chart:build`, Observatory TypeScript, `npm run test:library` and `npm run build` pass. Shared comparison UI, independent methodology review and milestones remain open. No real account chart data was submitted or exchanged. IO-032 stays unchecked. Local only; no push or deployment. See `docs/io-032-connections.md`.

## IO-032 local relationship comparison — November 25, 2026

Added an explicit “View comparison” action for accepted connections with mutual chart consent. It retrieves only counterpart placements, then shows up to eight closest major synastry aspects within 6° and ten composite planetary longitudes. Demo charts cannot share; no birth inputs or contextual details enter calculations. Observatory type check, build, complete Library tests, site build and local `/observatory/`, `/library` and `/alchemy` asset checks pass. Independent astrology-method review and shared milestones remain open. No real account data used; IO-032 remains unchecked. Local only; no push or deployment. See `docs/io-032-connections.md`.

## IO-033 entitlement ledger — November 25, 2026

Added account-owned entitlement and Stardust ledgers, a private entitlement resolver, and internal idempotent grant/revocation/earn/redeem helpers. Guests receive Soulseed and zero Stardust; signed-in users see only their own server-side grants, balance, and 50 most recent earn/redemption records through no-store API reads. Access & Ownership shows account activity separately from demo Stardust. Client writes are unavailable, source references stay private, and Stardust redemptions cannot overspend or replay. Concurrent duplicate grants, revocations, and Stardust earns apply once; a cross-account replay race preserves one grant owner. A populated-database migration test confirms migration 0015 preserves accounts and existing purchase entitlements. Trusted integrations must verify events and apply approved policies before calling ledger helpers. Account deletion removes both ledgers atomically. `npm run test:library` and `npm run build` pass. Billing integrations, approved benefit/reward rules, and feature enforcement remain unimplemented; IO-033 stays unchecked. See `docs/io-033-commerce-entitlements.md` and `docs/APPROVALS_NEEDED.md`. Local only; no push or deployment.

## Shared navigation — December 5, 2026

The Connections masthead follows visitors across the main site, native pages, the standalone Observatory, and the combined local previews. On smaller screens, Explore contains the primary destinations. Tarot, Library, Alchemy, and the Journal keep their own controls below the masthead. An embedded Observatory uses its host page’s masthead.

Connections uses the latest local Soulseed feather, Astral Bloom lotus, and Starlight Aura artwork on the three fictional profile cards. Explore links directly to the Garden of Wonder and the Inner Ledger. In the combined preview, Connections opens the Commons, Starforge opens the collectible avatar picker, and Journey opens milestone share cards. These destinations use the existing local preview handlers.

The shared markup lives in `public/index.html`. Native pages and the combined preview reuse it. Run `node scripts/sync-observatory.mjs` after changing its links to refresh the standalone chart.

## Site-wide destination navigation — November 23, 2026

Added persistent bottom navigation to the static Inner Orbit experience and native App Router pages. The visible bar links to Soul Hub, Destinations, Blueprint, Journey and Celestial Library; More opens Connections, Inner Alchemy, Spirit Guides, Stardust & Access, Supporters and privacy information. The fixed bar replaces the prior page-end-only footer, which had been hidden on the static Hub and was easy to miss after long Library pages. Added Library to homepage quick links and the Hub dock; the Explore menu links directly to `/library`. Fixed the directory self-link; its CTA now opens the Celestial Library. Local Worker preview on port `4197` visually confirmed the persistent bar on Soul Hub and Celestial Library, and confirmed More opens secondary destinations. `npm run build` and `git diff --check` passed. The Library account/sync status now sits above the bar. Build retains existing large-chunk and route-classification warnings. Local only; no push or deployment.

## IO-033 account entitlement display — November 25, 2026

Access & Ownership now displays the server-resolved account tier and current grants beside the private Stardust balance. It validates API fields, renders grant labels as text, and keeps product preview controls separate from saved account state. `npm run test:library` covers guest fallback and signed-in grant resolution. An isolated Wrangler preview returned HTTP 200 for Library, Alchemy, both account APIs, and `universe.js?v=37`; guest responses were correct. DOM simulation verified guest and synthetic signed-in output plus rejection of malformed grant markup. Visual panel verification remains pending because no browser surface was available. IO-033 remains in progress pending owner-approved benefits, trusted billing/reward/sponsor events, and feature gates. No push or deployment.

Latest IO-033 check: restarted local previews on ports `4198` and `4199`. The Library page, Alchemy page, entitlement API and Stardust API return HTTP 200. `npm run test:library`, JavaScript syntax validation, and staged/unstaged whitespace checks pass. Browser UI verification remains pending because no browser surface is available. See [`docs/io-033-commerce-entitlements.md`](docs/io-033-commerce-entitlements.md).

## Public Library and Alchemy access — November 25, 2026

The local Worker on port `4199` returns HTTP 200 and renders both Library and Alchemy interfaces. The former public Netlify Library URL redirects to Netlify team protection, so visitors cannot reach either route there. A shared-host deployment and public route update remain in [`docs/APPROVALS_NEEDED.md`](docs/APPROVALS_NEEDED.md). No push or deployment occurred.


## IO-019 — Threads of Unity

Added an interactive local comparison of Vedānta, Lurianic Kabbalah, Rastafari, and Neoplatonism, with cited passages, clear theological disagreements, a geometry map labeled as analogy, and an optional browser-local reflection. A sourced, qualified note distinguishes documented Hindu-Rastafari contact arguments from resemblance alone. Build, syntax, whitespace, route, comparison-switching, and reflection persistence checks passed. Owner review remains open; see [IO-019 evidence](docs/io-019-threads-of-unity.md). This work remains local and unpublished.

## Alchemy current-version alignment — November 26, 2026

Rechecked the newly supplied `inner-alchemy-content-development.zip`; its SHA-256 matches the established current reference. Lesson content, vessel scenes, Great Work rites, and visible experience components match. Kept local account hydration, save/erase failure handling, Cloudflare/D1 storage, host routing, and the shared site footer; the ZIP's standalone Postgres route does not fit this host. The integrated `/alchemy` route returns HTTP 200. See [`docs/alchemy-current-version-restoration.md`](docs/alchemy-current-version-restoration.md). No push or deployment.

The owner re-shared the same current archive. Rebuilt the app and restarted its stale local Worker. Browser verification confirms both `/alchemy` and the static `/#alchemy` entry show the current seven-stage version. Preview: `http://127.0.0.1:4199/alchemy`. No source overwrite, data migration, push, or deployment.

## IO-020 — Celestial Library Architecture — November 25, 2026

Local verification confirms the Atrium, four distinct Library rooms, 14 readable works, and 262 readings. Global search for “golden ratio” returns one geometry work and two related readings. The Wisdom Archive includes an educational Gnostic and Nag Hammadi entry. Room descriptions, images, subject filters, direct URLs, return navigation, footer, and shared optional sound controls are present. `npm run test:library` and `npm run build` pass. The stale local Worker needed restart after build; the restarted Library now renders. Owner review, screen-reader/device acceptance, and publication-rights review remain open. IO-020 remains unchecked. See [`docs/io-020-celestial-library-architecture.md`](docs/io-020-celestial-library-architecture.md). No push or deployment.

## IO-021 — Living Tome Reading Engine — November 25, 2026

Local browser review confirmed a two-page reader, chapter navigation, selectable text, search results, reading progress, and multicolor highlight controls. The 3D cover renderer now stops scheduling frames when idle and pauses in hidden tabs. Focused Library checks, production build, and whitespace checks pass. Owner review, device/screen-reader acceptance, and saved-highlight end-to-end review remain open; IO-021 stays unchecked. See [`docs/io-021-living-tome-reading-engine.md`](docs/io-021-living-tome-reading-engine.md). No push or deployment.

## IO-022 — Living Pages and Animated Illustrations — November 25, 2026

Connected the Gita battlefield Living Page to Chapter 1 of the current source edition. A reusable 3D pop-up stage rises from a book page; annotations explain the scene, and a generated chime plays only on request. Existing interactive diagrams and reader-controlled animations remain. The reader now layers above the fixed site footer so controls remain reachable. Reduced-motion settings are respected, and source text is unchanged. Library checks, build, and local browser review pass. Owner/device review remains open; IO-022 stays unchecked. See [`docs/io-022-living-pages-animated-illustrations.md`](docs/io-022-living-pages-animated-illustrations.md). No push or deployment.

## IO-023 — Library Catalog and Publishing Rights — November 25, 2026

Recorded a 20-title candidate catalog, edition-level rights and source notes, U.S.-specific public-domain basis, and a link-only policy for copyrighted modern texts. Confirmed structured passage search for the current 14 readable works and 262 readings. Changed the catalog badge from unqualified “Public domain” to “Rights review.” Local Library checks, production build, and whitespace checks pass. Worldwide rights clearance, transcription collation, KJV Crown-rights handling, original-content ownership, and owner/editorial acceptance remain open; IO-023 stays unchecked. See [`docs/io-023-library-catalog-and-rights.md`](docs/io-023-library-catalog-and-rights.md). No push or deployment.

## IO-024 — Essence Reading Companion — November 26, 2026

Completed companion coverage for all 262 readings across 14 books. Added central meaning, historical context, multiple labeled interpretations, chapter summaries, passage-focus notes, and a persistent spoiler preference. Every guide opens its chapter at a stable source-passage anchor. `npm run test:library` and `npm run build` pass. Owner acceptance and visual panel review remain open; IO-024 stays unchecked. See [`docs/io-024-reading-companion.md`](docs/io-024-reading-companion.md). No push or deployment.

## IO-025 — Original Inner Orbit Publishing — November 26, 2026

Drafted a gated publishing workflow covering source and rights records, human authorship and AI-assistance records, qualified language and subject review, immersive assets, and release approval. Registered seven Library titles that identify as original works or commentary; authorship and rights evidence remain unverified. No external or paid publication is cleared. See [`docs/io-025-original-publishing.md`](docs/io-025-original-publishing.md). Local only; no push or deployment.

IO-025 follow-up: created a seven-title contributor register and source-gap audit. Independently mapped the Gnostic companion’s ten works to manuscript witnesses, separated the Berlin Gospel of Mary from Nag Hammadi, and corrected catalog source attribution. A Brill inventory inconsistency remains flagged for scholarly resolution. Claim-level review, authorship, rights, qualified review, and release evidence remain open. See [`docs/io-025-contributor-register.csv`](docs/io-025-contributor-register.csv), [`docs/io-025-source-register.md`](docs/io-025-source-register.md), and [`docs/io-025-gnostic-witness-audit.md`](docs/io-025-gnostic-witness-audit.md).

## IO-028 — Competitor Comparison Feature Matrix — November 26, 2026

Added a sourced `/comparison` page with 25 feature categories across Inner Orbit and five competitors. It separates Full, Partial, Unavailable, and Not verified, labels Inner Orbit as a local prototype, and avoids quality rankings. Added official product sources, a U.S. price snapshot, disclosure, responsive matrix, and footer navigation. Build, local browser review, route, static footer routing, syntax, and whitespace checks pass. Owner review of public claims and pricing remains open; IO-028 stays unchecked. See [`docs/io-028-competitor-comparison.md`](docs/io-028-competitor-comparison.md). Local only; no push or deployment.

## IO-026 — The Millennial Tao — November 26, 2026

Completed a three-chapter original companion draft for Tao Te Ching 1, 8, 11, and 25. It distinguishes source passages from commentary, qualifies its reading of wu-wei, links to scholarly context, and gives each chapter an Essence, guided practice, contemporary examples, and an interactive illustration. Library checks and build pass. Human byline, qualified review, rights, owner acceptance, and release terms remain open; IO-026 stays unchecked. See [`docs/io-026-the-millennial-tao.md`](docs/io-026-the-millennial-tao.md). No push or deployment.

## IO-027 — Celestial Journal — November 26, 2026

Added a categorized `/journal` destination and seven original editorial drafts with metadata, byline/date/source disclosures, related-feature links, accessible diagrams, a sitemap, robots rules, optional Search Console verification, and disabled-by-default Cloudflare Web Analytics. Drafts stay noindex and outside the sitemap until publication records pass review. Public domain verification, human bylines and review, analytics setup, and owner release approval remain open; IO-027 stays unchecked. See [`docs/io-027-celestial-journal.md`](docs/io-027-celestial-journal.md) and [`docs/io-029-seo-content-engine.md`](docs/io-029-seo-content-engine.md). No push or deployment.

## IO-029 — SEO and Content Marketing Engine — November 26, 2026

Expanded the existing chart-reading guide and added three practical astrology guides plus a neutral app-comparison guide. The Journal now has seven editorial drafts. New accessible diagrams explain chart-reading steps, birth-time limits, transit comparison, and app evaluation. Added official sources, feature links, review intervals, publication/indexing gates, and a Search Console log template. Drafts remain noindex until they have a confirmed human byline, publication date, and current review. Build and local browser checks pass. Public host, Search Console ownership, human review, and actual traffic data remain unavailable; IO-029 stays unchecked. See [`docs/io-029-seo-content-engine.md`](docs/io-029-seo-content-engine.md). No push or deployment.

## IO-030 — Inner Orbit Philosophy — November 26, 2026

Added `/philosophy` with the inward mission of self-acceptance and inner peace, the outward mission of empathy and compassion, the inner-spark and collective-constellation metaphors, and direct links to three existing growth destinations. A short mission line and direct Philosophy link now appear site-wide. Added content guidelines that frame symbolic tools as reflection, preserve boundaries and personal agency, and avoid deterministic, diagnostic, or guaranteed psychological claims. Build and desktop/static-route browser review pass; mobile browser review and editorial owner acceptance remain open, so IO-030 stays unchecked. See [`docs/io-030-inner-orbit-philosophy.md`](docs/io-030-inner-orbit-philosophy.md). No push or deployment.

## IO-031 — Accounts and Persistence — November 26, 2026

Account registration/login, sessions, private Journal and Library records, opt-in category sync, profile/avatar and birth-input restoration, progress and audio preferences, export, and account deletion are implemented locally. Separate browser-context acceptance is documented for profile, chart, milestones, Library reading progress, avatar/audio preferences, and Alchemy. `npm run test:library`, `node tests/alchemy-api.mjs`, account-sync syntax, and diff checks pass this cycle. Physical devices, production settings/migrations, independent security review, email verification/recovery, retention verification, and owner acceptance remain open; IO-031 stays unchecked. See [`docs/io-031-account-persistence.md`](docs/io-031-account-persistence.md) and [`docs/library-account-safety-2026-11-23.md`](docs/library-account-safety-2026-11-23.md). No push or deployment.
