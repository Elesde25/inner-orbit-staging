# Alchemy Current Version Restoration

Date: 2026-11-25; archive rechecked November 25, 2026

## Source comparison

Compared `inner-alchemy-content-development.zip` with the local Alchemy route. The seven-stage lessons, Great Work rites, vessel scene, transmutation data, and supporting components match the supplied archive. The local version had header and stylesheet overrides that hid the Inner Orbit wordmark and Begin action and changed the section label to “SOUL HUB.”

## Changes

- Restored the archive’s Alchemy wordmark, “INNER ALCHEMY” label, and visible Begin action.
- Removed the host-specific header overrides that compressed the header and hid its controls.
- Kept the local font asset paths and vessel fallback rule needed by this repository.
- Kept Cloudflare Worker and D1 persistence. The archive’s Postgres API route and standalone root page do not fit this app’s hosting setup.
- Kept account-hydration, save-error, and erase-failure handling already present in the local Great Work flow.

## Verification

- `npm run build` — passed. Existing chunk-size and route-classification notices remain.
- `git diff --check` — passed.
- Restarted the local Worker after the build; `/alchemy` returned HTTP 200.
- Local browser showed the restored Inner Orbit wordmark, “INNER ALCHEMY” label, visible Begin action, seven stages, and Great Work intake.
- No production data changed. No push or deployment occurred.

## Current archive recheck

The user-supplied `inner-alchemy-content-development.zip` is the current Alchemy reference. Rechecked archive SHA-256: `421f3c564c4a76bffa9224233a7de02b26cd4a2c2b2a31a24424651834409a34`. The visible experience and lesson components match the local route, including `AlchemyExperience`, `HeroVessel`, `StageScene`, `Learn`, `Rites`, `CosmicAtmosphere`, and alchemy data. Three support files contain intentional local safeguards absent from the archive: account hydration and save/erase failure handling in `useJourney`, clearer save status in `GreatWork`, and configurable brand-link target in `glyphs`. Local CSS keeps this repository’s font paths and vessel-failure fallback. The route keeps the host layout and Cloudflare/D1 API. No wholesale archive replacement is needed.

After the Library build, the old Worker returned a broken app shell for `/library`. Restarting it against the built output restored both native routes. A local browser review of `/alchemy` showed the INNER ORBIT wordmark, INNER ALCHEMY label, Begin action, all seven stages, Great Work intake, and site footer. No source replacement was needed for this archive; existing account and hosting safeguards were preserved.

## File preview regression — November 26, 2026

The static preview kept its older four-stage `#alchemy` fallback when opened as `file://`; only HTTP previews mounted the current native route. Updated the file preview to load `http://127.0.0.1:4199/alchemy`, matching the existing local preview setup. The native Alchemy route remains the archive-matched seven-stage experience. Bumped the script version so browsers reload the corrected route selection. Existing browser-linked saves, account hydration safeguards, and host-specific assets remain intact.

Verification: local `/alchemy` returned the current seven-stage page, including the Inner Orbit brand, Begin action, Great Work intake, and shared footer. The port `4198` preview at `/#alchemy` loaded that same page inside its iframe and exposed all seven stages. Direct `file://` inspection was blocked by browser policy; the equivalent localhost preview confirms the route behavior. No build, data migration, push, or deployment occurred.

## Owner-confirmed reference — November 26, 2026

The newly supplied archive matches the reference hash above exactly. Rechecked all Alchemy experience components against the archive: lesson content and visuals match. Kept three local safeguards that are absent from the archive: account-data hydration and failed-save/erase handling in `useJourney.ts`, explicit save status in `GreatWork.tsx`, and configurable brand-link target in `glyphs.tsx`. These safeguards preserve account-linked progress and report save failures; replacing them would risk losing or misreporting saved work. The integrated `/alchemy` route remains on the seven-stage reference experience. Local route returned HTTP 200. No source overwrite, migration, push, or deployment was needed.

## Stale destination regression — November 26, 2026

The static destination directory still sent `#alchemy` and `#realm-alchemy` to the older four-stage preview in `public/app.js` and `public/universe.js`. Updated `public/library-integration.js` so both entries redirect to the native `/alchemy` route, then bumped its script version to 42. The preview also labels Alchemy as the Alchemical Laboratory. This keeps the current seven-stage archive-matched page, shared site footer, and local account-save safeguards together at every entry point.

Verification: `npm run build`, `node --check public/library-integration.js`, and diff checks passed. Browser opened the static preview at `/#alchemy`, which redirected to `/alchemy`; the page showed seven stages, Great Work intake, and the shared footer. No data migration, push, or deployment occurred.

## Owner re-shared current reference — November 26, 2026

The newly attached archive matches SHA-256 `421f3c564c4a76bffa9224233a7de02b26cd4a2c2b2a31a24424651834409a34`. The integrated lessons, vessel scenes, rites, and experience components match. The archive needs no source overwrite; local account-save safeguards and host-specific routes remain necessary.

Rebuilt the app and restarted the stale local Worker. The native preview at `http://127.0.0.1:4199/alchemy` returns HTTP 200 and renders all seven stages, Great Work intake, brand header, shared footer, and sound controls. The static entry `http://127.0.0.1:4198/#alchemy` redirects to that current route. The four-stage code remains only as an unreachable fallback after the route override. No data migration, push, or deployment occurred.

## Newest owner build — November 26, 2026

The newly supplied archive has SHA-256 `18061c5c961ce69ae9fe6b9c6227e32e4a110353f2b10cc262725b35aa2f4962`; it supersedes the earlier reference above. Replaced `Learn.tsx` with its click-led seven-stage experience and replaced `CosmicAtmosphere.tsx` with its denser star field. The new markup is click-led. Replaced its prior pinned-stage layout rules with the archive's matching click-led stage styles inside the integrated stylesheet, while retaining host fonts and the vessel fallback. Kept local journey sync/error handling, Great Work save-status handling, configurable brand target, D1 API, host route, footer, and navigation. Other matching content remains as-is.

Verification: `npm run build`, `npm run test:library`, `node tests/alchemy-api.mjs`, and staged/unstaged `git diff --check` passed. The rebuilt local Worker returns HTTP 200 for `/alchemy`; server-rendered HTML includes the Inner Orbit brand, Inner Alchemy label, Begin action, seven-stage content, and shared footer. Browser interaction verified stage selection before the final CSS alignment and exposed the layout mismatch. The corrected build passed; post-alignment visual review was unavailable after the browser connection dropped. Preview: `http://127.0.0.1:4199/alchemy`. Changes remain local; no user data, push, or deployment changed.
